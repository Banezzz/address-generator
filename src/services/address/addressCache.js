import { defaultRandom, randomIndex } from '../formatters.js'
import { extractStreetSignature, hashSeenValue } from '../seenHash.js'

const CACHE_VERSION = 2
const CACHE_TTL_SECONDS = 7 * 24 * 60 * 60
const CACHE_TTL_MS = CACHE_TTL_SECONDS * 1000
const MAX_HITS = 72
const WARM_POOL_TARGET = 48
const ROTATION_INTERVAL_MS = 20 * 60 * 1000
const memoryCache = new Map()

export function normalizeAddressKey (value) {
  return String(value ?? '').trim().toLowerCase().replace(/\s+/g, ' ')
}

export async function readCachedHits (env, regionId, subregionId) {
  const key = cacheKey(regionId, subregionId)
  const fromKv = await readKvJson(env, key)
  const raw = Array.isArray(fromKv) ? fromKv : (memoryCache.get(key) || [])
  const valid = raw.filter(hit => isValidCachedHit(hit, regionId, subregionId))
  memoryCache.set(key, valid)
  return valid
}

export async function writeCachedHit (env, regionId, subregionId, address) {
  const key = cacheKey(regionId, subregionId)
  const hits = await readCachedHits(env, regionId, subregionId)
  const entry = {
    version: CACHE_VERSION,
    lat: address.lat,
    lng: address.lng,
    address,
    storedAt: Date.now()
  }

  if (!isValidCachedHit(entry, regionId, subregionId)) {
    return hits
  }

  const nextAddressKey = normalizeAddressKey(address.fullAddress)
  const next = [
    entry,
    ...hits.filter(hit => {
      const sameCoords = hit.lat === entry.lat && hit.lng === entry.lng
      const sameAddress = nextAddressKey && normalizeAddressKey(hit?.address?.fullAddress) === nextAddressKey
      return !sameCoords && !sameAddress
    })
  ].slice(0, MAX_HITS)

  memoryCache.set(key, next)
  await writeKvJson(env, key, next, CACHE_TTL_SECONDS)
  return next
}

export function filterExcludedHits (hits, excludedAddresses = [], excludedAddressHashes = []) {
  const hasAddressFilters = Array.isArray(excludedAddresses) && excludedAddresses.length > 0
  const hasHashFilters = Array.isArray(excludedAddressHashes) && excludedAddressHashes.length > 0
  if (!hasAddressFilters && !hasHashFilters) {
    return hits
  }

  const excludedKeys = new Set((excludedAddresses || []).map(normalizeAddressKey).filter(Boolean))
  const excludedHashes = new Set((excludedAddressHashes || []).filter(Boolean))
  if (excludedKeys.size === 0 && excludedHashes.size === 0) {
    return hits
  }

  return hits.filter(hit => {
    const key = normalizeAddressKey(hit?.address?.fullAddress)
    if (!key) {
      return false
    }
    if (excludedKeys.has(key)) {
      return false
    }
    if (excludedHashes.size > 0 && excludedHashes.has(hashSeenValue(key))) {
      return false
    }
    return true
  })
}

export function pickCachedHit (hits, randomFn = defaultRandom, excludedStreetHashes = []) {
  if (!hits.length) {
    return null
  }

  if (Array.isArray(excludedStreetHashes) && excludedStreetHashes.length > 0) {
    const seenStreets = new Set(excludedStreetHashes.filter(Boolean))
    if (seenStreets.size > 0) {
      const freshStreetHits = hits.filter(hit => {
        const sig = extractStreetSignature(hit?.address?.regionId, hit?.address)
        const sigHash = hashSeenValue(sig)
        return !sigHash || !seenStreets.has(sigHash)
      })
      if (freshStreetHits.length > 0) {
        return freshStreetHits[randomIndex(freshStreetHits.length, randomFn)]
      }
    }
  }

  return hits[randomIndex(hits.length, randomFn)]
}

export function shouldServeCachedResult (hits, forceRefresh) {
  return !forceRefresh && hits.length > 0
}

export function shouldWarmCacheInBackground (hits, forceRefresh, randomFn = defaultRandom) {
  if (forceRefresh || !hits.length) {
    return false
  }

  if (hits.length < WARM_POOL_TARGET) {
    return true
  }

  const newestStoredAt = hits[0]?.storedAt
  const expiredRotation = Boolean(newestStoredAt && Date.now() - newestStoredAt > ROTATION_INTERVAL_MS)
  return expiredRotation || randomFn() < 0.15
}

export function isValidCachedHit (hit, regionId, subregionId) {
  if (!hit || typeof hit !== 'object') {
    return false
  }

  if (hit.version && hit.version !== CACHE_VERSION) {
    return false
  }

  if (!Number.isFinite(hit.lat) || !Number.isFinite(hit.lng)) {
    return false
  }

  const address = hit.address
  if (!address || typeof address.fullAddress !== 'string' || !address.fullAddress.trim()) {
    return false
  }

  if (address.regionId && address.regionId !== regionId) {
    return false
  }

  if (subregionId && address.subregionId && address.subregionId !== subregionId) {
    return false
  }

  if (hit.storedAt && Date.now() - hit.storedAt > CACHE_TTL_MS) {
    return false
  }

  return true
}

export function resetAddressCacheForTests () {
  memoryCache.clear()
}

function cacheKey (regionId, subregionId) {
  return `hits:v${CACHE_VERSION}:${regionId}:${subregionId || 'any'}`
}

async function readKvJson (env, key) {
  if (!env?.ADDRESS_CACHE?.get) {
    return null
  }

  try {
    return await env.ADDRESS_CACHE.get(key, 'json')
  } catch {
    return null
  }
}

async function writeKvJson (env, key, value, expirationTtl) {
  if (!env?.ADDRESS_CACHE?.put) {
    return
  }

  try {
    await env.ADDRESS_CACHE.put(key, JSON.stringify(value), { expirationTtl })
  } catch {
    // Cache writes are best-effort and must not fail generation.
  }
}
