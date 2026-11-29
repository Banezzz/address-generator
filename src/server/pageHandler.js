import { hasRegion } from '../regions/index.js'
import { resolveAddressShard } from '../services/address/addressCache.js'
import { GenerateError } from '../services/address/errors.js'
import { FORCE_REFRESH_RATE_LIMIT, buildGeneratedResult, readGenerateOptions } from '../services/generateResult.js'
import { readClientIp } from './clientIp.js'
import { consumeGenerateRateLimit } from './rateLimit.js'
import { htmlResponse, pageMethodNotAllowed, pageNotFound } from './response.js'
import { buildSeenSetCookie, parseSeenCookie, resolveRequestClientContext } from './seenCookie.js'
import { renderApp, renderErrorPage } from '../ui/template.js'

export async function handlePageRequest (context) {
  const method = context.request.method
  if (context.url.pathname !== '/') {
    return pageNotFound({ headOnly: method === 'HEAD' })
  }

  if (method !== 'GET' && method !== 'HEAD') {
    return pageMethodNotAllowed(['GET', 'HEAD'])
  }

  const {
    regionId: requestedRegion,
    subregionId: requestedSubregion,
    forceRefresh,
    clientId: requestedClientId,
    excludeAddresses,
    excludeName,
    excludeNames
  } = readGenerateOptions(context.url)

  if (requestedRegion && !hasRegion(requestedRegion)) {
    return htmlResponse(method === 'HEAD'
      ? null
      : renderErrorPage({
        regionId: requestedRegion,
        subregionId: requestedSubregion,
        code: 'unknown_region'
      }), 400)
  }

  if (method === 'HEAD') {
    return htmlResponse(null, 200)
  }

  const clientIp = readClientIp(context.request)
  if (forceRefresh) {
    const refreshRate = await consumeGenerateRateLimit(context.env, clientIp, FORCE_REFRESH_RATE_LIMIT)
    if (!refreshRate.allowed) {
      return htmlResponse(renderErrorPage({
        regionId: requestedRegion || 'US',
        subregionId: requestedSubregion,
        code: 'rate_limit'
      }), 429)
    }
  }

  const rate = await consumeGenerateRateLimit(context.env, clientIp)
  if (!rate.allowed) {
    return htmlResponse(renderErrorPage({
      regionId: requestedRegion || 'US',
      subregionId: requestedSubregion,
      code: 'rate_limit'
    }), 429)
  }

  const regionId = requestedRegion || 'US'
  const seenState = parseSeenCookie(context.request)
  const { clientId, useClientShard } = resolveRequestClientContext(context.request, seenState, requestedClientId)
  const shardId = useClientShard ? resolveAddressShard(clientId) : 0

  try {
    const result = await buildGeneratedResult({
      regionId,
      subregionId: requestedSubregion,
      fetchFn: context.fetchFn,
      requestId: context.requestId,
      env: context.env,
      ctx: context.ctx,
      forceRefresh,
      excludeAddresses,
      excludeName,
      excludeNames,
      seenState,
      shardId,
      logger: console
    })

    return htmlResponse(renderApp(result), 200, {
      'set-cookie': buildSeenSetCookie(context.request, seenState, result, clientId)
    })
  } catch (error) {
    const classified = error instanceof GenerateError
      ? error
      : new GenerateError('unknown', error?.message || 'Address generation failed', { status: 500 })

    context.log?.('error', 'Address generation failed', {
      requestId: context.requestId,
      regionId,
      subregionId: requestedSubregion,
      code: classified.code,
      error
    })

    return htmlResponse(renderErrorPage({
      regionId,
      subregionId: requestedSubregion,
      code: classified.code
    }), classified.status || 500)
  }
}
