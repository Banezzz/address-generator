import { DatabaseSync } from 'node:sqlite'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { handleRequest } from '../src/index.js'
import { resetRateLimitForTests } from '../src/server/rateLimit.js'
import { resetAddressCacheForTests } from '../src/services/address/addressCache.js'
import { resetHttpPoliciesForTests } from '../src/services/httpClient.js'
import { pruneExpiredCacheEntries, pruneExpiredRateLimitEntries, readStorageJson, writeStorageJson } from '../src/services/storage.js'

function createSqliteD1Mock ({ precreateSchema = true } = {}) {
  const sqlite = new DatabaseSync(':memory:')
  if (precreateSchema) {
    sqlite.exec(`CREATE TABLE IF NOT EXISTS cache_entries (
      cache_key TEXT PRIMARY KEY,
      payload TEXT NOT NULL,
      expires_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL
    ) WITHOUT ROWID`)
  }

  return {
    sqlite,
    prepare (sql) {
      const normalizedSql = sql.replace(/\?(\d+)/g, '?')
      const makeStatement = (boundArgs = []) => ({
        bind (...args) {
          return makeStatement(args)
        },
        async first () {
          const stmt = sqlite.prepare(normalizedSql)
          const row = stmt.get(...boundArgs)
          return row || null
        },
        async run () {
          const stmt = sqlite.prepare(normalizedSql)
          const info = stmt.run(...boundArgs)
          return {
            success: true,
            meta: { changes: Number(info.changes || 0) }
          }
        }
      })
      return makeStatement()
    }
  }
}

describe('Cloudflare D1 storage adapter', () => {
  beforeEach(() => {
    resetAddressCacheForTests()
    resetHttpPoliciesForTests()
    resetRateLimitForTests()
  })

  it('auto-creates cache_entries when missing, persists JSON, honors TTL, and prunes expired rl: rows', async () => {
    const db = createSqliteD1Mock({ precreateSchema: false })
    const env = { ADDRESS_DB: db }
    const now = 1_800_000_000_000

    expect(await readStorageJson(env, 'hits:v3:US:CA', { now })).toBeNull()
    expect(await writeStorageJson(env, 'hits:v3:US:CA', [{ ok: true }], { ttlSeconds: 300, now })).toBe(true)
    expect(await readStorageJson(env, 'hits:v3:US:CA', { now: now + 100_000 })).toEqual([{ ok: true }])
    expect(await readStorageJson(env, 'hits:v3:US:CA', { now: now + 301_000 })).toBeNull()

    await writeStorageJson(env, 'rl:gen:198.51.100.1', { iso1: [now] }, { ttlSeconds: 60, now })
    await writeStorageJson(env, 'rl:gen:198.51.100.2', { iso1: [now] }, { ttlSeconds: 180, now })

    const deleted = await pruneExpiredRateLimitEntries(env, { now: now + 61_000 })
    expect(deleted).toBe(1)
    expect(await readStorageJson(env, 'rl:gen:198.51.100.1', { now: now + 61_000 })).toBeNull()
    expect(await readStorageJson(env, 'rl:gen:198.51.100.2', { now: now + 61_000 })).toEqual({ iso1: [now] })
    // Unexpired address cache rows remain intact
    expect(await readStorageJson(env, 'hits:v3:US:CA', { now: now + 61_000 })).toEqual([{ ok: true }])

    // Expired address cache rows AND remaining expired rl: rows are pruned once past TTL
    const deletedAllExpired = await pruneExpiredCacheEntries(env, { now: now + 301_000 })
    expect(deletedAllExpired).toBe(2)
    const remainingCount = db.sqlite.prepare('SELECT COUNT(*) AS cnt FROM cache_entries').get().cnt
    expect(remainingCount).toBe(0)
  })

  it('serves cached addresses and enforces cross-isolate rate limits via ADDRESS_DB with zero KV binding', async () => {
    const db = createSqliteD1Mock()
    const env = { ADDRESS_DB: db }
    const fetchFn = vi.fn(() => Promise.resolve(new Response(JSON.stringify({
      lat: '51.5165',
      lon: '-0.1362',
      display_name: '14 Soho Square, Soho, London, W1D 3QG, United Kingdom',
      address: {
        country_code: 'gb',
        country: 'United Kingdom',
        city: 'London',
        suburb: 'Soho',
        state: 'England',
        road: 'Soho Square',
        house_number: '14',
        postcode: 'W1D 3QG'
      }
    }), { status: 200 })))

    const first = await handleRequest(
      new Request('https://example.com/api/generate?region=UK&subregion=LONDON&cid=d1user01'),
      { env, fetchFn }
    )
    expect(first.status).toBe(200)
    const firstBody = await first.json()
    expect(firstBody.fromCache).toBe(false)
    expect(fetchFn).toHaveBeenCalledTimes(1)

    // Clear in-memory cache to simulate a brand-new Worker isolate reading solely from D1
    resetAddressCacheForTests()

    const second = await handleRequest(
      new Request('https://example.com/api/generate?region=UK&subregion=LONDON&cid=d1user01'),
      { env, fetchFn }
    )
    expect(second.status).toBe(200)
    const secondBody = await second.json()
    expect(secondBody.fromCache).toBe(true)
    expect(secondBody.address.fullAddress).toBe(firstBody.address.fullAddress)
    expect(fetchFn).toHaveBeenCalledTimes(1)

    // Seed 12 hits from another isolate in D1 and verify the 13th local hit triggers 429
    await writeStorageJson(env, 'rl:gen:203.0.113.77', {
      otherIsolate: Array.from({ length: 12 }, () => Date.now())
    }, { ttlSeconds: 60 })

    for (let i = 0; i < 12; i += 1) {
      const ok = await handleRequest(new Request('https://example.com/api/generate?region=UK&subregion=LONDON&cid=d1user01', {
        headers: { 'cf-connecting-ip': '203.0.113.77' }
      }), { env, fetchFn })
      expect(ok.status).toBe(200)
    }

    const blocked = await handleRequest(new Request('https://example.com/api/generate?region=UK&subregion=LONDON&cid=d1user01', {
      headers: { 'cf-connecting-ip': '203.0.113.77' }
    }), { env, fetchFn })
    expect(blocked.status).toBe(429)
  })
})
