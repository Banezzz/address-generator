import { beforeEach, describe, expect, it, vi } from 'vitest'
import { handleRequest } from '../src/index.js'
import { resetAddressCacheForTests } from '../src/services/address/addressCache.js'
import { resetHttpPoliciesForTests } from '../src/services/httpClient.js'
import { resetRateLimitForTests } from '../src/server/rateLimit.js'

describe('handleRequest', () => {
  beforeEach(() => {
    resetAddressCacheForTests()
    resetHttpPoliciesForTests()
    resetRateLimitForTests()
  })

  it('returns structured auth errors for inbox APIs', async () => {
    const response = await handleRequest(new Request('https://example.com/api/inbox/messages', {
      headers: {
        'Sec-Fetch-Site': 'same-origin'
      }
    }))
    const body = await response.json()

    expect(response.status).toBe(401)
    expect(body.error.code).toBe('unauthorized')
    expect(body.error.message).toContain('Authorization')
    expect(typeof body.requestId).toBe('string')
  })

  it('keeps inbox tokens out of the URL and forwards them via headers', async () => {
    const fetchFn = vi.fn().mockResolvedValue(new Response(JSON.stringify({
      'hydra:member': []
    }), { status: 200 }))
    const response = await handleRequest(new Request('https://example.com/api/inbox/messages', {
      headers: {
        Authorization: 'Bearer inbox-token',
        'Sec-Fetch-Site': 'same-origin'
      }
    }), { fetchFn })
    const body = await response.json()

    expect(response.status).toBe(200)
    expect(fetchFn).toHaveBeenCalledWith('https://api.mail.tm/messages', expect.objectContaining({
      headers: expect.objectContaining({
        Authorization: 'Bearer inbox-token'
      })
    }))
    expect(fetchFn.mock.calls[0][0]).not.toContain('token=')
    expect(body.messages).toEqual([])
  })

  it('serves HTML with a strict CSP and external assets', async () => {
    const fetchFn = vi.fn().mockResolvedValue(new Response(JSON.stringify({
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
    }), { status: 200 }))

    const response = await handleRequest(new Request('https://example.com/?region=US&subregion=CA'), { fetchFn })
    const html = await response.text()
    const csp = response.headers.get('content-security-policy') || ''

    expect(response.status).toBe(200)
    expect(html).toMatch(/\/assets\/app\.[a-z0-9]+\.js/)
    expect(html).toMatch(/\/assets\/app\.[a-z0-9]+\.css/)
    expect(csp).not.toContain("'unsafe-inline'")
    expect(csp).toContain('https://static.cloudflareinsights.com')
    expect(csp).toContain('https://cloudflareinsights.com')
  })

  it('returns JSON from /api/generate with a mocked Nominatim response', async () => {
    const fetchFn = vi.fn().mockResolvedValue(new Response(JSON.stringify({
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
    }), { status: 200 }))

    const response = await handleRequest(
      new Request('https://example.com/api/generate?region=US&subregion=CA'),
      { fetchFn }
    )
    const body = await response.json()

    expect(response.status).toBe(200)
    expect(body.ok).toBe(true)
    expect(body.regionId).toBe('US')
    expect(body.subregionId).toBe('CA')
    expect(body.address.fullAddress).toContain('Market St')
    expect(body.profile.phone).toMatch(/^\+1/)
    expect(body.profile.birthDate).toMatch(/^\d{4}-\d{2}-\d{2}$/)
    expect(body.emailEntry.address).toMatch(/@(gmail\.com|outlook\.com|icloud\.com|proton\.me|yahoo\.com)$/)
    expect(fetchFn).toHaveBeenCalled()
  })

  it('rejects unknown regions instead of falling back to the United States', async () => {
    const pageResponse = await handleRequest(new Request('https://example.com/?region=ZZ'))
    const pageHtml = await pageResponse.text()
    expect(pageResponse.status).toBe(400)
    expect(pageHtml).toContain('未知地区')

    const apiResponse = await handleRequest(new Request('https://example.com/api/generate?region=ZZ'))
    const body = await apiResponse.json()
    expect(apiResponse.status).toBe(400)
    expect(body.error.code).toBe('unknown_region')
  })

  it('serves hashed asset paths and keeps unhashed aliases', async () => {
    const hashedJs = await handleRequest(new Request('https://example.com/assets/app.js'))
    const htmlResponse = await handleRequest(new Request('https://example.com/?region=ZZ'))
    const html = await htmlResponse.text()
    const hashedPath = html.match(/\/assets\/app\.[a-z0-9]+\.css/)?.[0]

    expect(hashedJs.status).toBe(200)
    expect(hashedJs.headers.get('content-type')).toContain('javascript')
    expect(hashedPath).toBeTruthy()

    const hashedCss = await handleRequest(new Request(`https://example.com${hashedPath}`))
    expect(hashedCss.status).toBe(200)
    expect(hashedCss.headers.get('cache-control')).toContain('immutable')
  })

  it('blocks cross-origin POST /api/inbox/create and rate-limits excessive inbox creations', async () => {
    const crossOriginResponse = await handleRequest(new Request('https://example.com/api/inbox/create', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Origin: 'https://evil.example.net'
      },
      body: JSON.stringify({ hint: 'test' })
    }))
    const crossOriginBody = await crossOriginResponse.json()
    expect(crossOriginResponse.status).toBe(403)
    expect(crossOriginBody.error.code).toBe('forbidden')

    const crossSiteFetch = await handleRequest(new Request('https://example.com/api/inbox/create', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Sec-Fetch-Site': 'cross-site'
      },
      body: JSON.stringify({ hint: 'test' })
    }))
    expect(crossSiteFetch.status).toBe(403)

    const fetchFn = vi.fn(url => {
      if (url === 'https://api.mail.tm/domains') {
        return Promise.resolve(new Response(JSON.stringify({
          'hydra:member': [{ domain: 'active.mail.tm', isActive: true, isPrivate: false }]
        }), { status: 200 }))
      }
      if (url === 'https://api.mail.tm/accounts') {
        return Promise.resolve(new Response(JSON.stringify({ id: 'acc_1' }), { status: 201 }))
      }
      if (url === 'https://api.mail.tm/token') {
        return Promise.resolve(new Response(JSON.stringify({ token: 'tok_1' }), { status: 200 }))
      }
      return Promise.resolve(new Response('{}', { status: 200 }))
    })

    for (let i = 0; i < 6; i += 1) {
      const okRes = await handleRequest(new Request('https://example.com/api/inbox/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Origin: 'https://example.com',
          'cf-connecting-ip': '198.51.100.25'
        },
        body: JSON.stringify({ hint: 'claire' })
      }), { fetchFn })
      expect(okRes.status).toBe(200)
    }

    const limitedRes = await handleRequest(new Request('https://example.com/api/inbox/create', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Origin: 'https://example.com',
        'cf-connecting-ip': '198.51.100.25'
      },
      body: JSON.stringify({ hint: 'claire' })
    }), { fetchFn })
    const limitedBody = await limitedRes.json()
    expect(limitedRes.status).toBe(429)
    expect(limitedBody.error.code).toBe('rate_limit')
  }, 15000)

  it('returns 404 on unknown paths, 405 on unsupported methods, and bodyless 200 on HEAD / without geocoding', async () => {
    const fetchFn = vi.fn()

    const robotsRes = await handleRequest(new Request('https://example.com/robots.txt'), { fetchFn })
    expect(robotsRes.status).toBe(404)
    expect(robotsRes.headers.get('set-cookie')).toBeNull()

    const faviconRes = await handleRequest(new Request('https://example.com/favicon.ico'), { fetchFn })
    expect(faviconRes.status).toBe(404)

    const postRoot = await handleRequest(new Request('https://example.com/', { method: 'POST' }), { fetchFn })
    expect(postRoot.status).toBe(405)
    expect(postRoot.headers.get('allow')).toBe('GET, HEAD')
    expect(postRoot.headers.get('set-cookie')).toBeNull()

    const headRoot = await handleRequest(new Request('https://example.com/', { method: 'HEAD' }), { fetchFn })
    expect(headRoot.status).toBe(200)
    expect(await headRoot.text()).toBe('')
    expect(headRoot.headers.get('set-cookie')).toBeNull()
    expect(headRoot.headers.get('content-security-policy')).toContain("frame-ancestors 'none'")
    expect(fetchFn).not.toHaveBeenCalled()
  })

  it('strips raw upstream bodies and internal error messages from API error JSON', async () => {
    const upstreamFailFetch = vi.fn().mockResolvedValue(
      new Response('<html>internal stack trace secret-key-123</html>', { status: 502 })
    )
    const upstreamRes = await handleRequest(new Request('https://example.com/api/inbox/messages', {
      headers: {
        Authorization: 'Bearer inbox-token',
        'Sec-Fetch-Site': 'same-origin'
      }
    }), { fetchFn: upstreamFailFetch })
    const upstreamBody = await upstreamRes.json()
    expect(upstreamRes.status).toBe(502)
    expect(JSON.stringify(upstreamBody)).not.toContain('secret-key-123')
    expect(upstreamBody.error.details?.body).toBeUndefined()
  })

  it('enforces same-origin headers across all inbox endpoints and rejects invalid messageId traversal', async () => {
    const fetchFn = vi.fn()

    const missingOriginCreate = await handleRequest(new Request('https://example.com/api/inbox/create', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ hint: 'test' })
    }), { fetchFn })
    expect(missingOriginCreate.status).toBe(403)

    const missingOriginList = await handleRequest(new Request('https://example.com/api/inbox/messages', {
      headers: { Authorization: 'Bearer tok_1' }
    }), { fetchFn })
    expect(missingOriginList.status).toBe(403)

    const crossOriginMsg = await handleRequest(new Request('https://example.com/api/inbox/message?id=msg_1', {
      headers: {
        Authorization: 'Bearer tok_1',
        Origin: 'https://attacker.example.org'
      }
    }), { fetchFn })
    expect(crossOriginMsg.status).toBe(403)

    const traversalRes = await handleRequest(new Request('https://example.com/api/inbox/message?id=../accounts', {
      headers: {
        Authorization: 'Bearer tok_1',
        'Sec-Fetch-Site': 'same-origin'
      }
    }), { fetchFn })
    const traversalBody = await traversalRes.json()
    expect(traversalRes.status).toBe(400)
    expect(traversalBody.error.code).toBe('bad_request')
    expect(fetchFn).not.toHaveBeenCalled()
  })

  it('rate-limits ?refresh=1 cache-bypass requests with a dedicated 3/min bucket', async () => {
    let houseNum = 10
    const fetchFn = vi.fn(() => {
      houseNum += 1
      return Promise.resolve(new Response(JSON.stringify({
        lat: String(37.77 + houseNum * 0.001),
        lon: String(-122.41 - houseNum * 0.001),
        display_name: `${houseNum} Market St, San Francisco, California, United States`,
        address: {
          country_code: 'us',
          country: 'United States',
          state: 'California',
          city: 'San Francisco',
          road: 'Market St',
          house_number: String(houseNum),
          postcode: '94105'
        }
      }), { status: 200 }))
    })

    for (let i = 0; i < 3; i += 1) {
      const okRes = await handleRequest(new Request('https://example.com/api/generate?region=US&subregion=CA&refresh=1', {
        headers: { 'cf-connecting-ip': '203.0.113.99' }
      }), { fetchFn })
      expect(okRes.status).toBe(200)
    }

    const fourthRefresh = await handleRequest(new Request('https://example.com/api/generate?region=US&subregion=CA&refresh=1', {
      headers: { 'cf-connecting-ip': '203.0.113.99' }
    }), { fetchFn })
    expect(fourthRefresh.status).toBe(429)

    const normalCachedRes = await handleRequest(new Request('https://example.com/api/generate?region=US&subregion=CA', {
      headers: { 'cf-connecting-ip': '203.0.113.99' }
    }), { fetchFn })
    expect(normalCachedRes.status).toBe(200)
  }, 15000)
})
