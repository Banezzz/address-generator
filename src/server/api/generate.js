import { hasRegion } from '../../regions/index.js'
import { FORCE_REFRESH_RATE_LIMIT, buildGeneratedResult, readGenerateOptions } from '../../services/generateResult.js'
import { resolveAddressShard } from '../../services/address/addressCache.js'
import { GenerateError } from '../../services/address/errors.js'
import { readClientIp } from '../clientIp.js'
import { jsonResponse } from '../response.js'
import { consumeGenerateRateLimit } from '../rateLimit.js'
import { buildSeenSetCookie, parseSeenCookie, resolveRequestClientContext } from '../seenCookie.js'

export async function handleGenerate (context) {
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
    throw new GenerateError('unknown_region', `Unknown region: ${requestedRegion}`, { status: 400 })
  }

  const clientIp = readClientIp(context.request)
  let refreshRemaining = Infinity
  if (forceRefresh) {
    const refreshRate = await consumeGenerateRateLimit(context.env, clientIp, FORCE_REFRESH_RATE_LIMIT)
    if (!refreshRate.allowed) {
      throw new GenerateError('rate_limit', 'Too many cache-refresh requests. Try again in a minute.', {
        status: 429,
        details: {
          retryAfterSeconds: refreshRate.retryAfterSeconds
        }
      })
    }
    refreshRemaining = refreshRate.remaining
  }

  const rate = await consumeGenerateRateLimit(context.env, clientIp)
  if (!rate.allowed) {
    throw new GenerateError('rate_limit', 'Too many generate requests. Try again in a minute.', {
      status: 429,
      details: {
        retryAfterSeconds: rate.retryAfterSeconds
      }
    })
  }

  const regionId = requestedRegion || 'US'
  const seenState = parseSeenCookie(context.request)
  const { clientId, useClientShard } = resolveRequestClientContext(context.request, seenState, requestedClientId)
  const shardId = useClientShard ? resolveAddressShard(clientId) : 0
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

  return jsonResponse({
    requestId: context.requestId,
    ok: true,
    fromCache: result.fromCache,
    regionId: result.regionId,
    subregionId: result.subregionId,
    regionLabel: result.regionConfig.label,
    regionNativeLabel: result.regionConfig.nativeLabel,
    regionShortLabel: result.regionConfig.shortLabel || result.regionConfig.label,
    regionFlag: result.regionConfig.flag || '',
    adminLabel: result.regionConfig.adminLabel,
    adminLabelNative: result.regionConfig.adminLabelNative,
    postalLabel: result.regionConfig.postalLabel,
    postalLabelNative: result.regionConfig.postalLabelNative,
    address: result.address,
    profile: result.profile,
    emailEntry: result.emailEntry
  }, 200, {
    'x-ratelimit-remaining': String(Math.min(rate.remaining, refreshRemaining)),
    'set-cookie': buildSeenSetCookie(context.request, seenState, result, clientId)
  })
}
