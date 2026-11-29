import { handleApiRequest } from './server/apiRouter.js'
import { handlePageRequest } from './server/pageHandler.js'
import { cssResponse, javascriptResponse, pageMethodNotAllowed, pageNotFound } from './server/response.js'
import { runScheduledCacheWarm } from './services/cronWarmer.js'
import { getAssetManifest } from './ui/assets/manifest.js'

export default {
  async fetch (request, env, ctx) {
    return handleRequest(request, { env, ctx })
  },

  async scheduled (event, env, ctx) {
    const promise = handleScheduled(event, { env, ctx })
    if (typeof ctx?.waitUntil === 'function') {
      ctx.waitUntil(promise)
    }
    return promise
  }
}

export async function handleScheduled (event = {}, {
  env = {},
  fetchFn = fetch,
  maxGeocodeCalls,
  maxInspections,
  logger = console
} = {}) {
  return runScheduledCacheWarm({
    env,
    scheduledTime: event?.scheduledTime ?? Date.now(),
    fetchFn,
    maxGeocodeCalls,
    maxInspections,
    logger
  })
}

export async function handleRequest (request, { env = {}, ctx = {}, fetchFn = fetch } = {}) {
  const url = new URL(request.url)
  const requestId = createRequestId()
  const context = {
    request,
    env,
    ctx,
    url,
    fetchFn,
    requestId,
    log: logWithRequestId.bind(null, requestId)
  }
  const assets = getAssetManifest()

  if (url.pathname === assets.js.path || url.pathname === '/assets/app.js') {
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      return pageMethodNotAllowed(['GET', 'HEAD'])
    }
    return javascriptResponse(assets.js.body, {
      immutable: url.pathname === assets.js.path,
      headOnly: request.method === 'HEAD'
    })
  }

  if (url.pathname === assets.css.path || url.pathname === '/assets/app.css') {
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      return pageMethodNotAllowed(['GET', 'HEAD'])
    }
    return cssResponse(assets.css.body, {
      immutable: url.pathname === assets.css.path,
      headOnly: request.method === 'HEAD'
    })
  }

  if (url.pathname.startsWith('/api/')) {
    return handleApiRequest(context)
  }

  if (url.pathname !== '/') {
    return pageNotFound({ headOnly: request.method === 'HEAD' })
  }

  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return pageMethodNotAllowed(['GET', 'HEAD'])
  }

  return handlePageRequest(context)
}

function createRequestId () {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }

  return `req-${Date.now()}-${Math.random().toString(16).slice(2)}`
}

function logWithRequestId (requestId, level, message, details = {}) {
  const method = console[level] || console.log
  method(JSON.stringify({
    timestamp: new Date().toISOString(),
    level,
    message,
    requestId,
    ...serializeLogDetails(details)
  }))
}

function serializeLogDetails (details) {
  if (!details || typeof details !== 'object') {
    return {}
  }

  const out = {}
  for (const [key, value] of Object.entries(details)) {
    if (value instanceof Error) {
      out[key] = {
        name: value.name,
        message: value.message,
        ...(value.code ? { code: value.code } : {}),
        ...(value.status ? { status: value.status } : {})
      }
      continue
    }
    out[key] = value
  }
  return out
}
