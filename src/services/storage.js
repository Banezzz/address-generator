const SCHEMA_SQL = `CREATE TABLE IF NOT EXISTS cache_entries (
  cache_key TEXT PRIMARY KEY,
  payload TEXT NOT NULL,
  expires_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
) WITHOUT ROWID`
const INDEX_SQL = 'CREATE INDEX IF NOT EXISTS idx_cache_entries_expires_at ON cache_entries(expires_at)'

const SELECT_SQL = 'SELECT payload, expires_at FROM cache_entries WHERE cache_key = ?1'
const UPSERT_SQL = `INSERT INTO cache_entries (cache_key, payload, expires_at, updated_at)
VALUES (?1, ?2, ?3, ?4)
ON CONFLICT(cache_key) DO UPDATE SET
  payload = excluded.payload,
  expires_at = excluded.expires_at,
  updated_at = excluded.updated_at`
const PRUNE_EXPIRED_SQL = 'DELETE FROM cache_entries WHERE expires_at <= ?1'

export function resolveD1Database (env) {
  const candidate = env?.ADDRESS_DB || env?.DB
  return candidate && typeof candidate.prepare === 'function' ? candidate : null
}

export function hasPersistentStore (env) {
  if (resolveD1Database(env)) {
    return true
  }

  return Boolean(env?.ADDRESS_CACHE?.get && env?.ADDRESS_CACHE?.put)
}

export async function readStorageJson (env, key, { now = Date.now() } = {}) {
  const db = resolveD1Database(env)
  if (db) {
    try {
      const row = await runWithSchemaRetry(db, () =>
        db.prepare(SELECT_SQL).bind(key).first()
      )
      if (!row || typeof row.payload !== 'string') {
        return null
      }
      const expiresAt = Number(row.expires_at)
      if (Number.isFinite(expiresAt) && expiresAt <= now) {
        return null
      }
      return JSON.parse(row.payload)
    } catch {
      return null
    }
  }

  if (env?.ADDRESS_CACHE?.get) {
    try {
      return await env.ADDRESS_CACHE.get(key, 'json')
    } catch {
      return null
    }
  }

  return null
}

export async function writeStorageJson (env, key, value, { ttlSeconds = 60, now = Date.now() } = {}) {
  const serialized = JSON.stringify(value)
  const safeTtlSeconds = Math.max(1, Math.floor(Number(ttlSeconds) || 60))
  const expiresAt = now + safeTtlSeconds * 1000

  const db = resolveD1Database(env)
  if (db) {
    try {
      await runWithSchemaRetry(db, () =>
        db.prepare(UPSERT_SQL).bind(key, serialized, expiresAt, now).run()
      )
      return true
    } catch {
      return false
    }
  }

  if (env?.ADDRESS_CACHE?.put) {
    try {
      await env.ADDRESS_CACHE.put(key, serialized, { expirationTtl: safeTtlSeconds })
      return true
    } catch {
      return false
    }
  }

  return false
}

export async function pruneExpiredCacheEntries (env, { now = Date.now() } = {}) {
  const db = resolveD1Database(env)
  if (!db) {
    return 0
  }

  try {
    const result = await runWithSchemaRetry(db, () =>
      db.prepare(PRUNE_EXPIRED_SQL).bind(now).run()
    )
    return Number(result?.meta?.changes || 0)
  } catch {
    return 0
  }
}

export async function pruneExpiredRateLimitEntries (env, options = {}) {
  return pruneExpiredCacheEntries(env, options)
}

async function runWithSchemaRetry (db, operation) {
  try {
    return await operation()
  } catch (error) {
    if (!isMissingTableError(error)) {
      throw error
    }
    await db.prepare(SCHEMA_SQL).run()
    await db.prepare(INDEX_SQL).run()
    return operation()
  }
}

function isMissingTableError (error) {
  const message = String(error?.message || error || '').toLowerCase()
  return message.includes('no such table')
}
