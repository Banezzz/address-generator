import { beforeEach, describe, expect, it, vi } from 'vitest'
import { handleRequest } from '../src/index.js'
import { generateAddress } from '../src/services/address.js'
import {
  SHARD_COUNT,
  isValidCachedHit,
  pickCachedHit,
  readCachedHits,
  resetAddressCacheForTests,
  resolveAddressShard,
  writeCachedHit
} from '../src/services/address/addressCache.js'
import { classifyGenerateFailure } from '../src/services/address/errors.js'
import { HttpError, resetHttpPoliciesForTests } from '../src/services/httpClient.js'
import { resetRateLimitForTests } from '../src/server/rateLimit.js'
import { parseSeenCookie } from '../src/server/seenCookie.js'
import { buildProfile } from '../src/services/profile.js'
import { extractStreetSignature, hashSeenValue } from '../src/services/seenHash.js'

const CA_NOMINATIM = {
  lat: '37.7749',
  lon: '-122.4194',
  display_name: '1 Market St, San Francisco, California, United States',
  address: {
    country_code: 'us',
    country: 'United States',
    state: 'California',
    city: 'San Francisco',
    road: 'Market St',
    house_number: '1',
    postcode: '94105'
  }
}

function nominatimFetch (payload = CA_NOMINATIM) {
  return vi.fn().mockImplementation(() => Promise.resolve(
    new Response(JSON.stringify(payload), { status: 200 })
  ))
}

describe('generate cache and error classification', () => {
  beforeEach(() => {
    resetAddressCacheForTests()
    resetHttpPoliciesForTests()
    resetRateLimitForTests()
  })

  it('serves a validated cached address without calling Nominatim again', async () => {
    const fetchFn = nominatimFetch()

    const first = await handleRequest(
      new Request('https://example.com/api/generate?region=US&subregion=CA'),
      { fetchFn }
    )
    const firstBody = await first.json()
    expect(first.status).toBe(200)
    expect(firstBody.fromCache).toBe(false)
    expect(fetchFn).toHaveBeenCalled()

    const second = await handleRequest(
      new Request('https://example.com/api/generate?region=US&subregion=CA'),
      { fetchFn }
    )
    const secondBody = await second.json()
    expect(second.status).toBe(200)
    expect(secondBody.fromCache).toBe(true)
    expect(secondBody.address.fullAddress).toBe(firstBody.address.fullAddress)
    expect(fetchFn).toHaveBeenCalledTimes(1)
  })

  it('bypasses excluded cached addresses and grows the cached pool', async () => {
    const altPayload = {
      lat: '37.7897',
      lon: '-122.4014',
      display_name: '500 Montgomery St, San Francisco, California, United States',
      address: {
        country_code: 'us',
        country: 'United States',
        state: 'California',
        city: 'San Francisco',
        road: 'Montgomery St',
        house_number: '500',
        postcode: '94111'
      }
    }
    const fetchFn = vi.fn()
      .mockResolvedValueOnce(new Response(JSON.stringify(CA_NOMINATIM), { status: 200 }))
      .mockResolvedValueOnce(new Response(JSON.stringify(altPayload), { status: 200 }))

    const first = await handleRequest(
      new Request('https://example.com/api/generate?region=US&subregion=CA'),
      { fetchFn }
    )
    const firstBody = await first.json()
    expect(firstBody.fromCache).toBe(false)

    const second = await handleRequest(
      new Request(`https://example.com/api/generate?region=US&subregion=CA&exclude=${encodeURIComponent(firstBody.address.fullAddress)}`),
      { fetchFn }
    )
    const secondBody = await second.json()
    expect(second.status).toBe(200)
    expect(secondBody.fromCache).toBe(false)
    expect(secondBody.address.fullAddress).not.toBe(firstBody.address.fullAddress)
    expect(secondBody.address.fullAddress).toContain('Montgomery St')

    const third = await handleRequest(
      new Request(`https://example.com/api/generate?region=US&subregion=CA&exclude=${encodeURIComponent(firstBody.address.fullAddress)}`),
      { fetchFn }
    )
    const thirdBody = await third.json()
    expect(third.status).toBe(200)
    expect(thirdBody.fromCache).toBe(true)
    expect(thirdBody.address.fullAddress).toBe(secondBody.address.fullAddress)
    expect(fetchFn).toHaveBeenCalledTimes(2)
  })

  it('schedules background cache warming via ctx.waitUntil when pool is small', async () => {
    const altPayload = {
      lat: '37.7897',
      lon: '-122.4014',
      display_name: '500 Montgomery St, San Francisco, California, United States',
      address: {
        country_code: 'us',
        country: 'United States',
        state: 'California',
        city: 'San Francisco',
        road: 'Montgomery St',
        house_number: '500',
        postcode: '94111'
      }
    }
    const fetchFn = vi.fn()
      .mockResolvedValueOnce(new Response(JSON.stringify(CA_NOMINATIM), { status: 200 }))
      .mockResolvedValueOnce(new Response(JSON.stringify(altPayload), { status: 200 }))

    await handleRequest(
      new Request('https://example.com/api/generate?region=US&subregion=CA'),
      { fetchFn }
    )

    const waitPromises = []
    const ctx = {
      waitUntil: vi.fn(promise => waitPromises.push(promise))
    }

    const second = await handleRequest(
      new Request('https://example.com/api/generate?region=US&subregion=CA'),
      { fetchFn, ctx }
    )
    const secondBody = await second.json()
    expect(second.status).toBe(200)
    expect(secondBody.fromCache).toBe(true)
    expect(ctx.waitUntil).toHaveBeenCalledTimes(1)

    await Promise.all(waitPromises)

    const third = await handleRequest(
      new Request(`https://example.com/api/generate?region=US&subregion=CA&exclude=${encodeURIComponent(CA_NOMINATIM.address.house_number + ' ' + CA_NOMINATIM.address.road + ', San Francisco, CA 94105, United States')}`),
      { fetchFn }
    )
    const thirdBody = await third.json()
    expect(thirdBody.fromCache).toBe(true)
    expect(thirdBody.address.fullAddress).toContain('Montgomery St')
    expect(fetchFn).toHaveBeenCalledTimes(2)
  })

  it('generates diverse combinatorial names and avoids the excluded name', () => {
    const generated = new Set()
    for (let index = 0; index < 20; index += 1) {
      const profile = buildProfile({ regionId: 'US_TAX_FREE', subregionId: 'DE' })
      expect(profile.phoneNational).toMatch(/^\d{10}$/)
      const exchange = profile.phoneNational.slice(3, 6)
      expect(exchange).not.toBe('555')
      expect(exchange.endsWith('11')).toBe(false)
      expect(profile.birthDate).toMatch(/^\d{4}-\d{2}-\d{2}$/)
      generated.add(profile.fullNameLatin)
    }

    const jpProfile = buildProfile({ regionId: 'JP', subregionId: 'TOKYO' })
    expect(jpProfile.phoneNational).toMatch(/^0(70|80|90)\d{8}$/)
    const krProfile = buildProfile({ regionId: 'KR', subregionId: 'SEOUL' })
    expect(krProfile.phoneNational).toMatch(/^010\d{8}$/)
    const twProfile = buildProfile({ regionId: 'TW', subregionId: 'TAIPEI' })
    expect(twProfile.phoneNational).toMatch(/^09\d{8}$/)
    const thProfile = buildProfile({ regionId: 'TH', subregionId: 'BANGKOK' })
    expect(thProfile.phoneNational).toMatch(/^0(6|8|9)\d{8}$/)
    const vnProfile = buildProfile({ regionId: 'VN', subregionId: 'HCMC' })
    expect(vnProfile.phoneNational).toMatch(/^0(3|7|8|9)\d{8}$/)

    expect(generated.size).toBeGreaterThan(8)
    const [excluded] = [...generated]
    for (let index = 0; index < 10; index += 1) {
      const next = buildProfile({ regionId: 'US_TAX_FREE', subregionId: 'DE', excludeName: excluded })
      expect(next.fullNameLatin).not.toBe(excluded)
    }
  })

  it('bypasses cached coordinates when refresh is requested', async () => {
    const fetchFn = nominatimFetch()

    await handleRequest(
      new Request('https://example.com/api/generate?region=US&subregion=CA'),
      { fetchFn }
    )
    const refreshed = await handleRequest(
      new Request('https://example.com/api/generate?region=US&subregion=CA&refresh=1'),
      { fetchFn }
    )
    const body = await refreshed.json()

    expect(refreshed.status).toBe(200)
    expect(body.fromCache).toBe(false)
    expect(fetchFn.mock.calls.length).toBeGreaterThan(1)
  }, 15000)

  it('ignores cache entries from another region', async () => {
    await writeCachedHit({}, 'US', 'CA', {
      regionId: 'HK',
      subregionId: 'HKI',
      fullAddress: '遮打道, 中環, 香港',
      lat: 22.2819,
      lng: 114.1586
    })

    const fetchFn = nominatimFetch()
    const response = await handleRequest(
      new Request('https://example.com/api/generate?region=US&subregion=CA'),
      { fetchFn }
    )
    const body = await response.json()

    expect(response.status).toBe(200)
    expect(body.fromCache).toBe(false)
    expect(body.address.fullAddress).toContain('Market St')
    expect(fetchFn).toHaveBeenCalled()
  })

  it('rejects stale or incomplete cache entries', () => {
    expect(isValidCachedHit({
      lat: 37.7,
      lng: -122.4,
      address: { regionId: 'US', subregionId: 'CA', fullAddress: '1 Market St' },
      storedAt: Date.now() - (8 * 24 * 60 * 60 * 1000)
    }, 'US', 'CA')).toBe(false)

    expect(isValidCachedHit({
      lat: 37.7,
      lng: -122.4,
      address: { regionId: 'US', subregionId: 'CA' }
    }, 'US', 'CA')).toBe(false)
  })

  it('classifies Nominatim 429 as nominatim instead of the local limiter', () => {
    const classified = classifyGenerateFailure(new HttpError('Too many requests', {
      service: 'nominatim',
      status: 429,
      code: 'upstream_error'
    }), 'United States')

    expect(classified.code).toBe('nominatim')
    expect(classified.status).toBe(429)
  })

  it('rate-limits both the generate API and the HTML page', async () => {
    const fetchFn = nominatimFetch()

    for (let index = 0; index < 24; index += 1) {
      const response = await handleRequest(
        new Request('https://example.com/api/generate?region=US&subregion=CA'),
        { fetchFn }
      )
      expect(response.status).toBe(200)
    }

    const apiBlocked = await handleRequest(
      new Request('https://example.com/api/generate?region=US&subregion=CA'),
      { fetchFn }
    )
    const apiBody = await apiBlocked.json()
    expect(apiBlocked.status).toBe(429)
    expect(apiBody.error.code).toBe('rate_limit')

    const pageBlocked = await handleRequest(
      new Request('https://example.com/?region=US&subregion=CA'),
      { fetchFn }
    )
    expect(pageBlocked.status).toBe(429)
    expect(await pageBlocked.text()).toContain('请求太频繁')
  })

  it('skips KV writes below kvThreshold and syncs isolate buckets above threshold', async () => {
    const kvStore = new Map([
      ['rl:gen:203.0.113.9', JSON.stringify({ otherIsolate: Array.from({ length: 12 }, () => Date.now()) })]
    ])
    const env = {
      ADDRESS_CACHE: {
        get: vi.fn(async (key, type) => {
          const raw = kvStore.get(key)
          if (!raw) return null
          return type === 'json' ? JSON.parse(raw) : raw
        }),
        put: vi.fn(async (key, value) => {
          kvStore.set(key, value)
        })
      }
    }
    const fetchFn = nominatimFetch()

    for (let i = 0; i < 12; i += 1) {
      const res = await handleRequest(new Request('https://example.com/api/generate?region=US&subregion=CA', {
        headers: { 'cf-connecting-ip': '203.0.113.9' }
      }), { env, fetchFn })
      expect(res.status).toBe(200)
    }

    // Only address cache reads/writes happened; zero rl:gen KV writes below threshold (12)
    const rlPutsBefore = env.ADDRESS_CACHE.put.mock.calls.filter(([key]) => key.startsWith('rl:'))
    expect(rlPutsBefore).toHaveLength(0)

    // 13th local hit crosses kvThreshold (12) and merges with 12 hits from otherIsolate => 25 > 24 => 429
    const thirteenth = await handleRequest(new Request('https://example.com/api/generate?region=US&subregion=CA', {
      headers: { 'cf-connecting-ip': '203.0.113.9' }
    }), { env, fetchFn })
    expect(thirteenth.status).toBe(429)
    const rlPutsAfter = env.ADDRESS_CACHE.put.mock.calls.filter(([key]) => key.startsWith('rl:'))
    expect(rlPutsAfter).toHaveLength(1)
  })

  it('avoids repeating addresses and name components across SSR and API ag_seen cookie requests', async () => {
    const dePayloads = [
      {
        lat: '39.7391',
        lon: '-75.5398',
        display_name: '100 Market St, Wilmington, Delaware, United States',
        address: {
          country_code: 'us',
          country: 'United States',
          state: 'Delaware',
          city: 'Wilmington',
          road: 'Market St',
          house_number: '100',
          postcode: '19801'
        }
      },
      {
        lat: '39.1582',
        lon: '-75.5244',
        display_name: '250 Loockerman St, Dover, Delaware, United States',
        address: {
          country_code: 'us',
          country: 'United States',
          state: 'Delaware',
          city: 'Dover',
          road: 'Loockerman St',
          house_number: '250',
          postcode: '19901'
        }
      },
      {
        lat: '38.7209',
        lon: '-75.0760',
        display_name: '42 Rehoboth Ave, Rehoboth Beach, Delaware, United States',
        address: {
          country_code: 'us',
          country: 'United States',
          state: 'Delaware',
          city: 'Rehoboth Beach',
          road: 'Rehoboth Ave',
          house_number: '42',
          postcode: '19971'
        }
      }
    ]
    const fetchFn = vi.fn()
      .mockResolvedValueOnce(new Response(JSON.stringify(dePayloads[0]), { status: 200 }))
      .mockResolvedValueOnce(new Response(JSON.stringify(dePayloads[1]), { status: 200 }))
      .mockResolvedValueOnce(new Response(JSON.stringify(dePayloads[2]), { status: 200 }))

    const readSsrPayload = async response => {
      const html = await response.text()
      const match = html.match(/<script id="appPayload" type="application\/json">([\s\S]*?)<\/script>/)
      return JSON.parse(match[1])
    }

    const first = await handleRequest(
      new Request('https://example.com/?region=US_TAX_FREE&subregion=DE'),
      { fetchFn }
    )
    const firstCookieHeader = first.headers.get('set-cookie') || ''
    expect(first.status).toBe(200)
    expect(firstCookieHeader).toContain('ag_seen=v1.')
    expect(firstCookieHeader).toContain('HttpOnly')
    expect(firstCookieHeader).toContain('SameSite=Lax')
    expect(firstCookieHeader).toContain('Secure')

    const firstData = await readSsrPayload(first)
    const firstCookiePair = firstCookieHeader.split(';')[0]

    const second = await handleRequest(
      new Request('https://example.com/?region=US_TAX_FREE&subregion=DE', {
        headers: { Cookie: firstCookiePair }
      }),
      { fetchFn }
    )
    const secondCookiePair = (second.headers.get('set-cookie') || '').split(';')[0]
    const secondData = await readSsrPayload(second)
    expect(second.status).toBe(200)
    expect(secondData.address.fullAddress).not.toBe(firstData.address.fullAddress)
    expect(secondData.profile.givenNameLatin).not.toBe(firstData.profile.givenNameLatin)
    expect(secondData.profile.familyNameLatin).not.toBe(firstData.profile.familyNameLatin)

    const third = await handleRequest(
      new Request('https://example.com/api/generate?region=US_TAX_FREE&subregion=DE', {
        headers: { Cookie: secondCookiePair }
      }),
      { fetchFn }
    )
    const thirdData = await third.json()
    expect(third.status).toBe(200)
    expect(thirdData.address.fullAddress).not.toBe(firstData.address.fullAddress)
    expect(thirdData.address.fullAddress).not.toBe(secondData.address.fullAddress)
    expect([firstData.profile.fullNameLatin, secondData.profile.fullNameLatin]).not.toContain(thirdData.profile.fullNameLatin)
    expect(fetchFn).toHaveBeenCalledTimes(3)
  })

  it('prefers unseen streets when picking from cached hits', () => {
    const seenHitA = {
      lat: 39.739,
      lng: -75.539,
      address: {
        regionId: 'US_TAX_FREE',
        street: '100 Market St',
        city: 'Wilmington',
        fullAddress: '100 Market St, Wilmington, DE 19801, United States'
      }
    }
    const seenHitB = {
      lat: 39.740,
      lng: -75.540,
      address: {
        regionId: 'US_TAX_FREE',
        street: '102 Market St',
        city: 'Wilmington',
        fullAddress: '102 Market St, Wilmington, DE 19801, United States'
      }
    }
    const freshStreetHit = {
      lat: 39.683,
      lng: -75.749,
      address: {
        regionId: 'US_TAX_FREE',
        street: '200 Main St',
        city: 'Newark',
        fullAddress: '200 Main St, Newark, DE 19711, United States'
      }
    }
    const excludedStreetHash = hashSeenValue(extractStreetSignature('US_TAX_FREE', seenHitA.address))
    const picked = pickCachedHit(
      [seenHitA, seenHitB, freshStreetHit],
      () => 0,
      [excludedStreetHash]
    )

    expect(picked.address.fullAddress).toBe(freshStreetHit.address.fullAddress)
  })

  it('skips non-Latin strict candidates when a subsequent English candidate is available', async () => {
    const jpNonLatin = {
      lat: '35.6595',
      lon: '139.7005',
      display_name: '神宮通り, 渋谷区, 東京都, 150-0043, 日本',
      address: {
        country_code: 'jp',
        country: '日本',
        city: '渋谷区',
        road: '神宮通り',
        postcode: '150-0043',
        'ISO3166-2-lvl4': 'JP-13'
      }
    }
    const jpEnglish = {
      lat: '35.6596',
      lon: '139.7006',
      display_name: 'Jingu-dori Street, Shibuya, Tokyo, 150-0043, Japan',
      address: {
        country_code: 'jp',
        country: 'Japan',
        city: 'Shibuya',
        road: 'Jingu-dori Street',
        postcode: '150-0043',
        'ISO3166-2-lvl4': 'JP-13'
      }
    }
    const fetchFn = vi.fn()
      .mockResolvedValueOnce(new Response(JSON.stringify(jpNonLatin), { status: 200 }))
      .mockResolvedValueOnce(new Response(JSON.stringify(jpEnglish), { status: 200 }))

    const result = await generateAddress({
      fetchFn,
      regionId: 'JP',
      subregionId: 'TOKYO',
      randomFn: () => 0.25
    })

    expect(result.street).toBe('Jingu-dori Street')
    expect(result.fullAddress).toBe('Jingu-dori Street, Shibuya, Tokyo 150-0043, Japan')
    expect(fetchFn).toHaveBeenCalledTimes(2)
  })

  it('mints and preserves a 7th-segment clientId while reading legacy 6-part cookies', async () => {
    const legacy = parseSeenCookie(new Request('https://example.com', {
      headers: {
        Cookie: 'ag_seen=v1.abc_def.st1.nm1.pt1.US~CA'
      }
    }))
    expect(legacy.addressHashes).toEqual(['abc', 'def'])
    expect(legacy.recentSubregions).toEqual(['US~CA'])
    expect(legacy.clientId).toBe('')

    const secondPayload = {
      lat: '37.7897',
      lon: '-122.4014',
      display_name: '500 Montgomery St, San Francisco, California, United States',
      address: {
        country_code: 'us',
        country: 'United States',
        state: 'California',
        city: 'San Francisco',
        road: 'Montgomery St',
        house_number: '500',
        postcode: '94111'
      }
    }
    const fetchFn = vi.fn()
      .mockResolvedValueOnce(new Response(JSON.stringify(CA_NOMINATIM), { status: 200 }))
      .mockResolvedValueOnce(new Response(JSON.stringify(secondPayload), { status: 200 }))
    const first = await handleRequest(new Request('https://example.com/api/generate?region=US&subregion=CA', {
      headers: {
        'cf-connecting-ip': '203.0.113.10'
      }
    }), { fetchFn })
    const firstCookiePair = (first.headers.get('set-cookie') || '').split(';')[0]
    const firstParts = firstCookiePair.replace('ag_seen=', '').split('.')
    expect(firstParts).toHaveLength(7)
    expect(firstParts[6]).toMatch(/^[0-9a-z]{6,16}$/)

    const second = await handleRequest(new Request('https://example.com/api/generate?region=US&subregion=CA', {
      headers: {
        'cf-connecting-ip': '203.0.113.10',
        Cookie: firstCookiePair
      }
    }), { fetchFn })
    const secondCookiePair = (second.headers.get('set-cookie') || '').split(';')[0]
    const secondParts = secondCookiePair.replace('ag_seen=', '').split('.')
    expect(secondParts).toHaveLength(7)
    expect(secondParts[6]).toBe(firstParts[6])
  })

  it('isolates concurrent users onto separate KV shards and warms cold shards from shard-0 anchor', async () => {
    const pickedClients = []
    const usedShards = new Set([0])
    for (let i = 100000; pickedClients.length < 3 && i < 110000; i += 1) {
      const cid = `usr${i.toString(36)}`
      const shard = resolveAddressShard(cid, SHARD_COUNT)
      if (!usedShards.has(shard)) {
        usedShards.add(shard)
        pickedClients.push({ cid, shard })
      }
    }
    expect(pickedClients).toHaveLength(3)
    const [clientA, clientB, clientCold] = pickedClients

    const populateShard = async (shardId, prefix, count) => {
      const addresses = new Set()
      for (let idx = 1; idx <= count; idx += 1) {
        const fullAddress = `${idx}00 ${prefix} Rd, Wilmington, DE 19801, United States`
        addresses.add(fullAddress)
        await writeCachedHit({}, 'US_TAX_FREE', 'DE', {
          regionId: 'US_TAX_FREE',
          subregionId: 'DE',
          street: `${idx}00 ${prefix} Rd`,
          city: 'Wilmington',
          admin: 'Delaware',
          postalCode: '19801',
          country: 'United States',
          fullAddress,
          lat: 39.7 + shardId * 0.01 + idx * 0.0001,
          lng: -75.5 - shardId * 0.01 - idx * 0.0001
        }, shardId)
      }
      return addresses
    }

    const anchorAddresses = await populateShard(0, 'Anchor', 2)
    const shardAAddresses = await populateShard(clientA.shard, 'Alpha', 12)
    const shardBAddresses = await populateShard(clientB.shard, 'Bravo', 12)

    const unusedFetch = vi.fn().mockRejectedValue(new Error('unexpected upstream call'))
    const resA = await handleRequest(
      new Request(`https://example.com/api/generate?region=US_TAX_FREE&subregion=DE&cid=${clientA.cid}`),
      { fetchFn: unusedFetch }
    )
    const bodyA = await resA.json()
    expect(resA.status).toBe(200)
    expect(bodyA.fromCache).toBe(true)
    expect(shardAAddresses.has(bodyA.address.fullAddress)).toBe(true)

    const resB = await handleRequest(
      new Request(`https://example.com/api/generate?region=US_TAX_FREE&subregion=DE&cid=${clientB.cid}`),
      { fetchFn: unusedFetch }
    )
    const bodyB = await resB.json()
    expect(resB.status).toBe(200)
    expect(bodyB.fromCache).toBe(true)
    expect(shardBAddresses.has(bodyB.address.fullAddress)).toBe(true)
    expect(bodyB.address.fullAddress).not.toBe(bodyA.address.fullAddress)
    expect(unusedFetch).not.toHaveBeenCalled()

    const warmFetch = nominatimFetch({
      lat: '39.1582',
      lon: '-75.5244',
      display_name: '777 King St, Wilmington, Delaware, United States',
      address: {
        country_code: 'us',
        country: 'United States',
        state: 'Delaware',
        city: 'Wilmington',
        road: 'King St',
        house_number: '777',
        postcode: '19801'
      }
    })
    const waitPromises = []
    const ctx = { waitUntil: vi.fn(p => waitPromises.push(p)) }

    const resCold = await handleRequest(
      new Request(`https://example.com/api/generate?region=US_TAX_FREE&subregion=DE&cid=${clientCold.cid}`),
      { fetchFn: warmFetch, ctx }
    )
    const bodyCold = await resCold.json()
    expect(resCold.status).toBe(200)
    expect(bodyCold.fromCache).toBe(true)
    expect(anchorAddresses.has(bodyCold.address.fullAddress)).toBe(true)
    expect(ctx.waitUntil).toHaveBeenCalledTimes(1)

    await Promise.all(waitPromises)
    expect(warmFetch).toHaveBeenCalledTimes(1)
    const warmedHits = await readCachedHits({}, 'US_TAX_FREE', 'DE', clientCold.shard)
    expect(warmedHits).toHaveLength(1)
    expect(warmedHits[0].address.fullAddress).toContain('777 King St')

    const preferOwnShard = await generateAddress({
      fetchFn: unusedFetch,
      regionId: 'US_TAX_FREE',
      subregionId: 'DE',
      shardId: clientCold.shard,
      randomFn: () => 0.1
    })
    expect(preferOwnShard.fromCache).toBe(true)
    expect(preferOwnShard.fullAddress).toContain('777 King St')
  })
})
