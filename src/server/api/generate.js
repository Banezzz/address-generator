import { buildGeneratedResult, readGenerateOptions } from '../../services/generateResult.js'
import { resolveAddressShard } from '../../services/address/addressCache.js'
import { GenerateError } from '../../services/address/errors.js'
import { readClientIp } from '../clientIp.js'
import { jsonResponse } from '../response.js'
import { consumeGenerateRateLimit } from '../rateLimit.js'
import { buildSeenSetCookie, parseSeenCookie, resolveRequestClientContext } from '../seenCookie.js'

export async function handleGenerate (context) {
  const rate = await consumeGenerateRateLimit(context.env, readClientIp(context.request))
  if (!rate.allowed) {
    throw new GenerateError('rate_limit', 'Too many generate requests. Try again in a minute.', {
      status: 429,
      details: {
        retryAfterSeconds: rate.retryAfterSeconds
      }
    })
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
    'x-ratelimit-remaining': String(rate.remaining),
    'set-cookie': buildSeenSetCookie(context.request, seenState, result, clientId)
  })
}
