import { getRegionConfig } from '../../config/regions.js'
import { hasNonLatinScript } from '../../regions/helpers.js'
import { defaultRandom } from '../formatters.js'
import { reverseGeocode } from '../geocodeClient.js'
import { createHttpClient, getPolicyPendingCount } from '../httpClient.js'
import { hashSeenValue } from '../seenHash.js'
import {
  ADDRESS_GENERATION_TIMEOUT_MS,
  ATTEMPTS_PER_RETRY,
  MAX_RETRIES,
  REGION_ADDRESS_TIMEOUT_MS,
  VALIDATION_STAGES
} from './constants.js'
import { normalizeGeocodeResult } from './addressNormalizer.js'
import {
  MIN_STANDALONE_SHARD_HITS,
  SHARD_COUNT,
  filterExcludedHits,
  mergeUniqueHits,
  normalizeAddressKey,
  normalizeShardId,
  pickCachedHit,
  readCachedHits,
  shouldServeCachedResult,
  shouldWarmCacheInBackground,
  writeCachedHit
} from './addressCache.js'
import { GenerateError, classifyGenerateFailure } from './errors.js'
import { getRandomLocation, getSeedScopes } from './seedSelector.js'

const MAX_DUPLICATE_SKIPS = 8
const MAX_NON_LATIN_SKIPS = 6
const MAX_CONCURRENT_WARMS = 2
const WARM_SLOT_TTL_MS = 15000
const warmingSlots = new Map()

export async function generateAddress ({
  fetchFn,
  regionId,
  subregionId,
  requestId,
  env = {},
  ctx,
  forceRefresh = false,
  excludeAddresses = [],
  excludedAddressHashes = [],
  excludedStreetHashes = [],
  shardId = 0,
  randomFn = defaultRandom,
  logger = console
}) {
  const regionConfig = getRegionConfig(regionId)
  if (!regionConfig) {
    throw new GenerateError('unknown_region', `Unknown region: ${regionId}`, { status: 400 })
  }

  const timeoutMs = REGION_ADDRESS_TIMEOUT_MS[regionId] || ADDRESS_GENERATION_TIMEOUT_MS
  const startedAt = Date.now()
  const httpClient = createHttpClient({ fetchFn, logger })
  const activeShard = normalizeShardId(shardId)
  const primaryHits = await readCachedHits(env, regionId, subregionId, activeShard)
  const primaryAvailable = filterExcludedHits(primaryHits, excludeAddresses, excludedAddressHashes)
  let availableHits = primaryAvailable
  let anchorHits = null
  let candidatePool = primaryHits

  if (activeShard !== 0 && (primaryHits.length < MIN_STANDALONE_SHARD_HITS || primaryAvailable.length === 0)) {
    anchorHits = await readCachedHits(env, regionId, subregionId, 0)
    candidatePool = mergeUniqueHits(primaryHits, anchorHits)
    availableHits = filterExcludedHits(candidatePool, excludeAddresses, excludedAddressHashes)

    if (availableHits.length === 0 && SHARD_COUNT > 2) {
      const neighborShard = activeShard < SHARD_COUNT - 1 ? activeShard + 1 : 1
      if (neighborShard !== activeShard && neighborShard !== 0) {
        const neighborHits = await readCachedHits(env, regionId, subregionId, neighborShard)
        candidatePool = mergeUniqueHits(candidatePool, neighborHits)
        availableHits = filterExcludedHits(candidatePool, excludeAddresses, excludedAddressHashes)
      }
    }
  }

  if (shouldServeCachedResult(availableHits, forceRefresh)) {
    const preferPrimary = primaryAvailable.length > 0 && (
      primaryHits.length >= 4 ||
      !anchorHits?.length ||
      randomFn() < 0.75
    )
    const selectionPool = preferPrimary ? primaryAvailable : availableHits
    const hit = pickCachedHit(selectionPool, randomFn, excludedStreetHashes)
    if (hit?.address) {
      const warmAnchorInstead = activeShard !== 0 &&
        Array.isArray(anchorHits) &&
        anchorHits.length > 0 &&
        anchorHits.length < 8 &&
        primaryHits.length >= 2

      scheduleCacheWarming({
        ctx,
        env,
        regionId,
        regionConfig,
        subregionId,
        requestId,
        randomFn,
        logger,
        httpClient,
        timeoutMs,
        shardId: warmAnchorInstead ? 0 : activeShard,
        cachedHits: warmAnchorInstead ? anchorHits : primaryHits,
        extraKnownHits: warmAnchorInstead ? primaryHits : (anchorHits || []),
        servedFromFallback: !warmAnchorInstead && activeShard !== 0 && primaryHits.length === 0,
        forceRefresh
      })

      return {
        ...hit.address,
        fromCache: true
      }
    }
  }

  const knownPool = anchorHits ? mergeUniqueHits(primaryHits, anchorHits) : primaryHits
  const knownAddresses = buildKnownAddressSet(knownPool, excludeAddresses)
  const knownHashes = buildKnownHashSet(knownPool, excludeAddresses, excludedAddressHashes)

  try {
    const generated = await searchAddress({
      regionId,
      regionConfig,
      subregionId,
      requestId,
      shardId: activeShard,
      randomFn,
      logger,
      httpClient,
      timeoutMs,
      startedAt,
      knownAddresses,
      knownHashes,
      avoidDuplicates: knownAddresses.size > 0 || knownHashes.size > 0
    })

    await writeCachedHit(env, regionId, subregionId, generated, activeShard)
    if (activeShard !== 0 && Array.isArray(anchorHits) && anchorHits.length === 0) {
      await writeCachedHit(env, regionId, subregionId, generated, 0)
    }
    return {
      ...generated,
      fromCache: false
    }
  } catch (error) {
    throw classifyGenerateFailure(error, regionConfig.label)
  }
}

function scheduleCacheWarming ({
  ctx,
  env,
  regionId,
  regionConfig,
  subregionId,
  requestId,
  randomFn,
  logger,
  httpClient,
  timeoutMs,
  shardId = 0,
  cachedHits,
  extraKnownHits = [],
  servedFromFallback = false,
  forceRefresh
}) {
  const activeShard = normalizeShardId(shardId)
  const shouldWarm = servedFromFallback
    ? !forceRefresh
    : shouldWarmCacheInBackground(cachedHits, forceRefresh, randomFn)

  if (typeof ctx?.waitUntil !== 'function' || !shouldWarm) {
    return
  }

  const nowMs = Date.now()
  for (const [key, startedAt] of warmingSlots.entries()) {
    if (nowMs - startedAt > WARM_SLOT_TTL_MS) {
      warmingSlots.delete(key)
    }
  }

  const slotKey = `${regionId}:${subregionId || 'any'}:s${activeShard}`
  if (
    warmingSlots.has(slotKey) ||
    warmingSlots.size >= MAX_CONCURRENT_WARMS ||
    getPolicyPendingCount('nominatim') >= 2
  ) {
    return
  }

  const knownPool = mergeUniqueHits(cachedHits, extraKnownHits)
  const knownAddresses = buildKnownAddressSet(knownPool, [])
  const knownHashes = buildKnownHashSet(knownPool, [], [])

  warmingSlots.set(slotKey, nowMs)
  const warmPromise = searchAddress({
    regionId,
    regionConfig,
    subregionId,
    requestId,
    shardId: activeShard,
    randomFn,
    logger,
    httpClient,
    timeoutMs: Math.min(timeoutMs, 10000),
    startedAt: nowMs,
    knownAddresses,
    knownHashes,
    avoidDuplicates: knownAddresses.size > 0 || knownHashes.size > 0
  })
    .then(async warmed => {
      if (warmed) {
        await writeCachedHit(env, regionId, subregionId, warmed, activeShard)
      }
    })
    .catch(() => {})
    .finally(() => {
      warmingSlots.delete(slotKey)
    })

  ctx.waitUntil(warmPromise)
}

function buildKnownAddressSet (cachedHits, excludeAddresses) {
  return new Set([
    ...cachedHits.map(hit => normalizeAddressKey(hit?.address?.fullAddress)),
    ...excludeAddresses.map(normalizeAddressKey)
  ].filter(Boolean))
}

function buildKnownHashSet (cachedHits, excludeAddresses, excludedAddressHashes) {
  return new Set([
    ...cachedHits.map(hit => hashSeenValue(hit?.address?.fullAddress)),
    ...excludeAddresses.map(hashSeenValue),
    ...(excludedAddressHashes || [])
  ].filter(Boolean))
}

async function searchAddress ({
  regionId,
  regionConfig,
  subregionId,
  requestId,
  shardId = 0,
  randomFn,
  logger,
  httpClient,
  timeoutMs,
  startedAt,
  knownAddresses,
  knownHashes = new Set(),
  avoidDuplicates = false
}) {
  const seedOffset = (Math.floor(randomFn() * 997) + shardId * 61) % 997
  let fallbackCandidate = null
  let duplicateMatches = 0
  let nonLatinSkips = 0

  for (const stage of VALIDATION_STAGES) {
    for (let retry = 0; retry < MAX_RETRIES; retry += 1) {
      const scopes = getSeedScopes(regionId, stage, retry)

      for (let attempt = 0; attempt < ATTEMPTS_PER_RETRY; attempt += 1) {
        if (Date.now() - startedAt > timeoutMs) {
          if (fallbackCandidate) {
            return fallbackCandidate
          }
          throw new GenerateError(
            'timeout',
            `Timed out while searching for a valid address for ${regionConfig.label}`,
            { status: 504 }
          )
        }

        const locations = []
        for (const scope of scopes) {
          const location = getRandomLocation({
            regionId,
            subregionId,
            scope,
            stage,
            attempt,
            retry,
            seedOffset,
            randomFn
          })
          if (location) {
            locations.push(location)
          }
        }

        for (let locationIndex = 0; locationIndex < locations.length; locationIndex += 1) {
          const location = locations[locationIndex]
          if (!location) {
            continue
          }

          try {
            const data = await reverseGeocode({
              regionConfig,
              location,
              subregionId,
              requestId,
              httpClient
            })

            const normalized = normalizeGeocodeResult({
              regionId,
              regionConfig,
              subregionId,
              data,
              location,
              stage
            })

            if (normalized) {
              const addressKey = normalizeAddressKey(normalized.fullAddress)
              const addressHash = hashSeenValue(addressKey)
              const isDuplicate = avoidDuplicates && Boolean(
                (addressKey && knownAddresses.has(addressKey)) ||
                (addressHash && knownHashes.has(addressHash))
              )
              if (!isDuplicate) {
                if (stage === 'strict' && hasNonLatinScript(normalized.fullAddress)) {
                  fallbackCandidate = fallbackCandidate || normalized
                  nonLatinSkips += 1
                  if (nonLatinSkips < MAX_NON_LATIN_SKIPS) {
                    continue
                  }
                }
                return normalized
              }

              fallbackCandidate = fallbackCandidate || normalized
              duplicateMatches += 1
              if (duplicateMatches >= MAX_DUPLICATE_SKIPS) {
                return fallbackCandidate
              }
            }
          } catch (error) {
            const isLastCandidate = stage === VALIDATION_STAGES[VALIDATION_STAGES.length - 1] &&
              retry === MAX_RETRIES - 1 &&
              attempt === ATTEMPTS_PER_RETRY - 1 &&
              locationIndex === locations.length - 1

            if (isLastCandidate) {
              if (fallbackCandidate) {
                return fallbackCandidate
              }
              logger?.error?.('Address generation exhausted all attempts', {
                requestId,
                regionId,
                subregionId,
                stage,
                retry,
                attempt,
                locationIndex,
                error
              })
              throw error
            }
          }
        }
      }
    }
  }

  if (fallbackCandidate) {
    return fallbackCandidate
  }

  throw new GenerateError(
    'sparse',
    `Unable to find a valid address for ${regionConfig.label}`,
    { status: 422 }
  )
}
