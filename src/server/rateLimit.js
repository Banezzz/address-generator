import { hasPersistentStore, readStorageJson, writeStorageJson } from '../services/storage.js'

const WINDOW_MS = 60_000
const DEFAULT_LIMIT = 24
const DEFAULT_KV_THRESHOLD = 12
let isolateId = ''
const memoryHits = new Map()

export async function consumeGenerateRateLimit (env, ip, {
  limit = DEFAULT_LIMIT,
  kvThreshold = Math.min(DEFAULT_KV_THRESHOLD, Math.max(1, Math.floor(limit / 2))),
  bucket = 'gen',
  now = Date.now()
} = {}) {
  const safeBucket = String(bucket || 'gen').trim() || 'gen'
  const key = `rl:${safeBucket}:${ip || 'local'}`
  const memory = consumeMemory(key, now, limit)
  if (!memory.allowed) {
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds: 60
    }
  }

  if (memory.stamps.length <= kvThreshold) {
    return {
      allowed: true,
      remaining: memory.remaining,
      retryAfterSeconds: 60
    }
  }

  const kvCount = await syncKvStamps(env, key, memory.stamps, now)
  if (typeof kvCount === 'number' && kvCount > limit) {
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds: 60
    }
  }

  const effectiveCount = typeof kvCount === 'number'
    ? Math.max(memory.stamps.length, kvCount)
    : memory.stamps.length

  return {
    allowed: true,
    remaining: Math.max(0, limit - effectiveCount),
    retryAfterSeconds: 60
  }
}

export function resetRateLimitForTests () {
  memoryHits.clear()
}

function consumeMemory (key, now, limit) {
  const stamps = (memoryHits.get(key) || []).filter(stamp => now - stamp < WINDOW_MS)
  stamps.push(now)
  memoryHits.set(key, stamps)

  return {
    allowed: stamps.length <= limit,
    stamps,
    remaining: Math.max(0, limit - stamps.length),
    retryAfterSeconds: 60
  }
}

async function syncKvStamps (env, key, localStamps, now) {
  if (!hasPersistentStore(env)) {
    return null
  }

  try {
    const raw = await readStorageJson(env, key, { now })
    const byIsolate = normalizeKvBuckets(raw)
    byIsolate[getIsolateId()] = localStamps

    let total = 0
    const nextBuckets = {}
    for (const [bucketId, stamps] of Object.entries(byIsolate)) {
      if (!Array.isArray(stamps)) {
        continue
      }
      const fresh = stamps.filter(stamp => Number.isFinite(stamp) && now - stamp < WINDOW_MS)
      if (fresh.length > 0) {
        nextBuckets[bucketId] = fresh
        total += fresh.length
      }
    }

    await writeStorageJson(env, key, nextBuckets, { ttlSeconds: 60, now })
    return total
  } catch {
    return null
  }
}

function normalizeKvBuckets (raw) {
  if (Array.isArray(raw)) {
    return { legacy: raw }
  }

  if (raw && typeof raw === 'object') {
    return { ...raw }
  }

  return {}
}

function getIsolateId () {
  if (!isolateId) {
    isolateId = createIsolateId()
  }

  return isolateId
}

function createIsolateId () {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID().slice(0, 8)
  }

  return Math.random().toString(36).slice(2, 10)
}
