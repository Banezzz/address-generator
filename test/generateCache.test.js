import { beforeEach, describe, expect, it, vi } from 'vitest'
import { handleRequest } from '../src/index.js'
import { isValidCachedHit, resetAddressCacheForTests, writeCachedHit } from '../src/services/address/addressCache.js'
import { classifyGenerateFailure } from '../src/services/address/errors.js'
import { HttpError } from '../src/services/httpClient.js'
import { resetRateLimitForTests } from '../src/server/rateLimit.js'
import { buildProfile } from '../src/services/profile.js'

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
      generated.add(profile.fullNameLatin)
    }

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
  })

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
})
