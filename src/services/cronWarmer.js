import { generateAddress } from './address.js'
import { SHARD_COUNT, WARM_POOL_TARGET, readCachedHits } from './address/addressCache.js'
import { defaultRandom } from './formatters.js'
import { pruneExpiredRateLimitEntries } from './storage.js'

const CRON_INTERVAL_MS = 10 * 60 * 1000
const CRON_ROTATION_MS = 60 * 60 * 1000
const DEFAULT_MAX_GEOCODE_CALLS = 3
const DEFAULT_MAX_INSPECTIONS = 12

export const WARM_TARGETS = [
  { regionId: 'US_TAX_FREE', subregionId: 'DE' },
  { regionId: 'US_TAX_FREE', subregionId: 'OR' },
  { regionId: 'US_TAX_FREE', subregionId: 'NH' },
  { regionId: 'US_TAX_FREE', subregionId: 'MT' },
  { regionId: 'US_TAX_FREE', subregionId: 'AK' },
  { regionId: 'US', subregionId: 'CA' },
  { regionId: 'US', subregionId: 'NY' },
  { regionId: 'US', subregionId: 'TX' },
  { regionId: 'UK', subregionId: 'LONDON' },
  { regionId: 'CA', subregionId: 'ON' },
  { regionId: 'AU', subregionId: 'NSW' },
  { regionId: 'DE', subregionId: 'BERLIN' },
  { regionId: 'HK', subregionId: 'HKI' },
  { regionId: 'SG', subregionId: 'CENTRAL' },
  { regionId: 'JP', subregionId: 'TOKYO' },
  { regionId: 'KR', subregionId: 'SEOUL' },
  { regionId: 'TW', subregionId: 'TAIPEI' },
  { regionId: 'TH', subregionId: 'BANGKOK' },
  { regionId: 'VN', subregionId: 'HCMC' },
  { regionId: 'IN', subregionId: 'MUMBAI' },
  { regionId: 'TR', subregionId: 'ISTANBUL' },
  { regionId: 'BR', subregionId: 'SAO_PAULO' },
  { regionId: 'NG', subregionId: 'LAGOS' }
]

export async function runScheduledCacheWarm ({
  env = {},
  scheduledTime = Date.now(),
  fetchFn = fetch,
  generateFn = generateAddress,
  maxGeocodeCalls = DEFAULT_MAX_GEOCODE_CALLS,
  maxInspections = DEFAULT_MAX_INSPECTIONS,
  randomFn = defaultRandom,
  logger = console
} = {}) {
  const totalSlots = WARM_TARGETS.length * SHARD_COUNT
  const safeMaxCalls = Math.max(1, Math.min(maxGeocodeCalls, totalSlots))
  const safeMaxInspections = Math.max(safeMaxCalls, Math.min(maxInspections, totalSlots))
  const timestamp = Number.isFinite(scheduledTime) ? scheduledTime : Date.now()
  const tick = Math.max(0, Math.floor(timestamp / CRON_INTERVAL_MS))
  const startLinearSlot = (tick * safeMaxCalls) % totalSlots
  await pruneExpiredRateLimitEntries(env, { now: timestamp })

  const warmed = []
  const skipped = []
  const errors = []
  let inspected = 0

  for (let offset = 0; offset < safeMaxInspections && warmed.length < safeMaxCalls; offset += 1) {
    const linearSlot = (startLinearSlot + offset) % totalSlots
    const target = WARM_TARGETS[linearSlot % WARM_TARGETS.length]
    const shardId = Math.floor(linearSlot / WARM_TARGETS.length) % SHARD_COUNT
    inspected += 1

    const existingHits = await readCachedHits(env, target.regionId, target.subregionId, shardId)
    const newestStoredAt = existingHits[0]?.storedAt || 0
    const isFreshAndFull = existingHits.length >= WARM_POOL_TARGET &&
      newestStoredAt > 0 &&
      timestamp - newestStoredAt < CRON_ROTATION_MS

    if (isFreshAndFull) {
      skipped.push({ ...target, shardId, count: existingHits.length })
      continue
    }

    try {
      const address = await generateFn({
        fetchFn,
        regionId: target.regionId,
        subregionId: target.subregionId,
        requestId: `cron-${tick}-${target.regionId}-${target.subregionId}-s${shardId}`,
        env,
        forceRefresh: true,
        shardId,
        randomFn,
        logger
      })
      warmed.push({
        regionId: target.regionId,
        subregionId: target.subregionId,
        shardId,
        fullAddress: address.fullAddress
      })
    } catch (error) {
      errors.push({
        regionId: target.regionId,
        subregionId: target.subregionId,
        shardId,
        code: error?.code || 'unknown',
        message: error?.message || 'Warm failed'
      })
      logger?.warn?.('Scheduled shard warm failed', {
        regionId: target.regionId,
        subregionId: target.subregionId,
        shardId,
        error: error?.message
      })
    }
  }

  return {
    tick,
    inspected,
    warmed,
    skipped,
    errors
  }
}
