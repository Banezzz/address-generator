import { getRegionConfig } from '../../config/regions.js'
import { hasNonLatinScript } from '../../regions/helpers.js'
import { defaultRandom } from '../formatters.js'
import { reverseGeocode } from '../geocodeClient.js'
import { createHttpClient } from '../httpClient.js'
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
  filterExcludedHits,
  normalizeAddressKey,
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
const warmingSlots = new Set()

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
  const cachedHits = await readCachedHits(env, regionId, subregionId)
  const availableHits = filterExcludedHits(cachedHits, excludeAddresses, excludedAddressHashes)

  if (shouldServeCachedResult(availableHits, forceRefresh)) {
    const hit = pickCachedHit(availableHits, randomFn, excludedStreetHashes)
    if (hit?.address) {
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
        cachedHits,
        forceRefresh
      })

      return {
        ...hit.address,
        fromCache: true
      }
    }
  }

  const knownAddresses = buildKnownAddressSet(cachedHits, excludeAddresses)
  const knownHashes = buildKnownHashSet(cachedHits, excludeAddresses, excludedAddressHashes)

  try {
    const generated = await searchAddress({
      regionId,
      regionConfig,
      subregionId,
      requestId,
      randomFn,
      logger,
      httpClient,
      timeoutMs,
      startedAt,
      knownAddresses,
      knownHashes,
      avoidDuplicates: knownAddresses.size > 0 || knownHashes.size > 0
    })

    await writeCachedHit(env, regionId, subregionId, generated)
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
  cachedHits,
  forceRefresh
}) {
  if (typeof ctx?.waitUntil !== 'function' || !shouldWarmCacheInBackground(cachedHits, forceRefresh, randomFn)) {
    return
  }

  const slotKey = `${regionId}:${subregionId || 'any'}`
  if (warmingSlots.has(slotKey)) {
    return
  }

  const knownAddresses = buildKnownAddressSet(cachedHits, [])
  const knownHashes = buildKnownHashSet(cachedHits, [], [])

  warmingSlots.add(slotKey)
  const warmPromise = searchAddress({
    regionId,
    regionConfig,
    subregionId,
    requestId,
    randomFn,
    logger,
    httpClient,
    timeoutMs: Math.min(timeoutMs, 10000),
    startedAt: Date.now(),
    knownAddresses,
    knownHashes,
    avoidDuplicates: knownAddresses.size > 0 || knownHashes.size > 0
  })
    .then(async warmed => {
      if (warmed) {
        await writeCachedHit(env, regionId, subregionId, warmed)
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
  randomFn,
  logger,
  httpClient,
  timeoutMs,
  startedAt,
  knownAddresses,
  knownHashes = new Set(),
  avoidDuplicates = false
}) {
  const seedOffset = Math.floor(randomFn() * 997)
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
