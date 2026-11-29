import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createHttpClient, getPolicyPendingCount, resetHttpPoliciesForTests } from '../src/services/httpClient.js'

describe('httpClient', () => {
  beforeEach(() => {
    resetHttpPoliciesForTests()
  })

  it('enforces real request timeouts', async () => {
    const fetchFn = vi.fn((_url, init) => {
      return new Promise((resolve, reject) => {
        init.signal.addEventListener('abort', () => reject(new Error('aborted')))
      })
    })
    const client = createHttpClient({ fetchFn })

    await expect(client.request('https://example.com/slow', {
      service: 'slow-service',
      timeoutMs: 10
    })).rejects.toMatchObject({
      code: 'timeout',
      status: 504
    })
  })

  it('retries retryable upstream statuses and returns parsed JSON', async () => {
    const fetchFn = vi.fn()
      .mockResolvedValueOnce(new Response('rate limited', { status: 429 }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ ok: true }), {
        status: 200,
        headers: {
          'content-type': 'application/json'
        }
      }))
    const client = createHttpClient({
      fetchFn,
      wait: async () => {}
    })

    const data = await client.requestJson('https://example.com/retry', {
      service: 'retry-service',
      retries: 1,
      retryOnStatuses: [429]
    })

    expect(data).toEqual({ ok: true })
    expect(fetchFn).toHaveBeenCalledTimes(2)
  })

  it('spaces concurrent policy requests by minIntervalMs without cross-request queues', async () => {
    const fakeNow = 1000
    const waits = []
    const fetchFn = vi.fn().mockImplementation(() => Promise.resolve(new Response('{}', { status: 200 })))
    const client = createHttpClient({
      fetchFn,
      now: () => fakeNow,
      wait: async ms => {
        waits.push(ms)
      }
    })
    const policy = {
      key: 'nominatim',
      maxConcurrent: 1,
      minIntervalMs: 1100,
      maxQueueSize: 10,
      maxWaitMs: 9000
    }

    await Promise.all([
      client.requestJson('https://example.com/1', { service: 'nominatim', policy }),
      client.requestJson('https://example.com/2', { service: 'nominatim', policy }),
      client.requestJson('https://example.com/3', { service: 'nominatim', policy })
    ])

    expect(waits).toEqual([1100, 2200])
    expect(fetchFn).toHaveBeenCalledTimes(3)
    expect(getPolicyPendingCount('nominatim')).toBe(0)
  })

  it('throws queue_overflow when pending count or wait limit is exceeded', async () => {
    const waits = []
    const client = createHttpClient({
      fetchFn: vi.fn().mockImplementation(() => Promise.resolve(new Response('{}', { status: 200 }))),
      now: () => 5000,
      wait: ms => new Promise(resolve => {
        waits.push({ ms, resolve })
      })
    })
    const policy = {
      key: 'nominatim',
      maxConcurrent: 1,
      minIntervalMs: 1100,
      maxQueueSize: 2,
      maxWaitMs: 1500
    }

    const first = client.requestJson('https://example.com/1', { service: 'nominatim', policy })
    const second = client.requestJson('https://example.com/2', { service: 'nominatim', policy })

    await expect(
      client.requestJson('https://example.com/3', { service: 'nominatim', policy })
    ).rejects.toMatchObject({
      code: 'queue_overflow',
      status: 503
    })

    for (const entry of waits) {
      entry.resolve()
    }
    await Promise.all([first, second])
    expect(getPolicyPendingCount('nominatim')).toBe(0)
  })

  it('does not attach raw upstream response bodies to HttpError details', async () => {
    const fetchFn = vi.fn().mockResolvedValue(new Response(JSON.stringify({
      detail: 'secret internal detail',
      token: 'leaked_upstream_secret'
    }), { status: 422 }))
    const client = createHttpClient({ fetchFn })

    await expect(client.requestJson('https://example.com/fail', {
      service: 'mail.tm',
      retries: 0
    })).rejects.toSatisfy(error => {
      expect(error.details).toEqual({ upstreamStatus: 422 })
      expect(error.details.body).toBeUndefined()
      return true
    })
  })
})
