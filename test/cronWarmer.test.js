import { beforeEach, describe, expect, it, vi } from 'vitest'
import worker, { handleScheduled } from '../src/index.js'
import { generateAddress } from '../src/services/address.js'
import { WARM_POOL_TARGET, readCachedHits, resetAddressCacheForTests, writeCachedHit } from '../src/services/address/addressCache.js'
import { CRON_INTERVAL_MS, WARM_TARGETS, runScheduledCacheWarm } from '../src/services/cronWarmer.js'
import { resetHttpPoliciesForTests } from '../src/services/httpClient.js'

const MOCK_BY_SUBREGION = {
  DE: { code: 'us', country: 'United States', state: 'Delaware', city: 'Wilmington', road: 'Market St', postcode: '19801', lat: 39.7391, lng: -75.5398 },
  OR: { code: 'us', country: 'United States', state: 'Oregon', city: 'Portland', road: 'SW Broadway', postcode: '97205', lat: 45.5189, lng: -122.6793 },
  NH: { code: 'us', country: 'United States', state: 'New Hampshire', city: 'Manchester', road: 'Elm St', postcode: '03101', lat: 42.9956, lng: -71.4548 },
  MT: { code: 'us', country: 'United States', state: 'Montana', city: 'Billings', road: 'N Broadway', postcode: '59101', lat: 45.7833, lng: -108.5007 }
}

function buildMockNominatimResponse (subregionId, houseNumber = 101) {
  const item = MOCK_BY_SUBREGION[subregionId] || MOCK_BY_SUBREGION.DE
  const house = String(houseNumber)
  return new Response(JSON.stringify({
    lat: String(item.lat),
    lon: String(item.lng),
    display_name: `${house} ${item.road}, ${item.city}, ${item.state}, ${item.country}`,
    address: {
      country_code: item.code,
      country: item.country,
      state: item.state,
      city: item.city,
      road: item.road,
      house_number: house,
      postcode: item.postcode
    }
  }), { status: 200 })
}

describe('cronWarmer', () => {
  beforeEach(() => {
    resetAddressCacheForTests()
    resetHttpPoliciesForTests()
  })

  it('covers priority regions including the 6 newly added countries', () => {
    const regionIds = new Set(WARM_TARGETS.map(item => item.regionId))
    for (const expected of ['US_TAX_FREE', 'US', 'UK', 'CA', 'AU', 'DE', 'BR', 'NG', 'JP', 'KR', 'SG', 'HK', 'TR']) {
      expect(regionIds.has(expected), `WARM_TARGETS should include ${expected}`).toBe(true)
    }
  })

  it('skips shards already at WARM_POOL_TARGET and warms subsequent cold shards', async () => {
    for (let i = 0; i < WARM_POOL_TARGET; i += 1) {
      await writeCachedHit({}, 'US_TAX_FREE', 'DE', {
        regionId: 'US_TAX_FREE',
        subregionId: 'DE',
        fullAddress: `${10 + i} Market St, Wilmington, DE 19801, United States`,
        lat: 39.73 + i * 0.0001,
        lng: -75.53 - i * 0.0001
      }, 0)
    }

    const fetchFn = vi.fn()
      .mockResolvedValueOnce(buildMockNominatimResponse('OR', 120))
      .mockResolvedValueOnce(buildMockNominatimResponse('NH', 240))

    const summary = await runScheduledCacheWarm({
      env: {},
      scheduledTime: 0,
      fetchFn,
      maxGeocodeCalls: 2,
      maxInspections: 5,
      logger: { warn: () => {}, error: () => {} }
    })

    expect(summary.skipped).toHaveLength(1)
    expect(summary.skipped[0]).toMatchObject({ regionId: 'US_TAX_FREE', subregionId: 'DE', shardId: 0 })
    expect(summary.warmed).toHaveLength(2)
    expect(summary.warmed[0]).toMatchObject({ regionId: 'US_TAX_FREE', subregionId: 'OR', shardId: 0 })
    expect(summary.warmed[1]).toMatchObject({ regionId: 'US_TAX_FREE', subregionId: 'NH', shardId: 0 })
    expect((await readCachedHits({}, 'US_TAX_FREE', 'OR', 0)).length).toBe(1)
    expect((await readCachedHits({}, 'US_TAX_FREE', 'NH', 0)).length).toBe(1)
  })

  it('isolates per-target failures and wires worker.scheduled with waitUntil', async () => {
    const fetchFn = vi.fn(() => Promise.resolve(buildMockNominatimResponse('OR', 310)))
    const generateFn = vi.fn(async opts => {
      if (opts.subregionId === 'DE') {
        const err = new Error('Simulated Nominatim failure')
        err.code = 'nominatim'
        throw err
      }
      return generateAddress(opts)
    })

    const summary = await runScheduledCacheWarm({
      env: {},
      scheduledTime: 0,
      fetchFn,
      generateFn,
      maxGeocodeCalls: 1,
      maxInspections: 2,
      logger: { warn: () => {}, error: () => {} }
    })

    expect(summary.errors).toHaveLength(1)
    expect(summary.errors[0]).toMatchObject({ regionId: 'US_TAX_FREE', subregionId: 'DE', shardId: 0, code: 'nominatim' })
    expect(summary.warmed).toHaveLength(1)
    expect(summary.warmed[0]).toMatchObject({ regionId: 'US_TAX_FREE', subregionId: 'OR', shardId: 0 })

    const scheduledResult = await handleScheduled(
      { scheduledTime: CRON_INTERVAL_MS },
      {
        env: {},
        fetchFn: () => Promise.resolve(buildMockNominatimResponse('OR', 410)),
        maxGeocodeCalls: 1,
        maxInspections: 1,
        logger: { warn: () => {}, error: () => {} }
      }
    )
    expect(CRON_INTERVAL_MS).toBe(15 * 60 * 1000)
    expect(scheduledResult.tick).toBe(1)
    expect(scheduledResult.inspected).toBe(1)
    expect(scheduledResult.warmed).toHaveLength(1)
    expect(typeof worker.scheduled).toBe('function')
  })
})
