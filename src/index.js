import { handleApiRequest } from './server/apiRouter.js'
import { handlePageRequest } from './server/pageHandler.js'
import { cssResponse, javascriptResponse } from './server/response.js'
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
    return javascriptResponse(assets.js.body, { immutable: url.pathname === assets.js.path })
  }

  if (url.pathname === assets.css.path || url.pathname === '/assets/app.css') {
    return cssResponse(assets.css.body, { immutable: url.pathname === assets.css.path })
  }

  if (url.pathname.startsWith('/api/')) {
    return handleApiRequest(context)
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
  method(message, {
    requestId,
    ...details
  })
}
