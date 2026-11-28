import { getRegionConfig, resolveSubregion } from '../config/regions.js'
import { hasRegion } from '../regions/index.js'
import { generateAddress } from './address.js'
import { buildEmailEntry } from './email.js'
import { GenerateError } from './address/errors.js'
import { buildProfile } from './profile.js'

export function readGenerateOptions (url) {
  const regionId = url.searchParams.get('region') || ''
  const subregionId = url.searchParams.get('subregion') || ''
  const forceRefresh = url.searchParams.has('refresh')
  const excludeName = url.searchParams.get('excludeName') || ''
  const excludeAddresses = url.searchParams
    .getAll('exclude')
    .flatMap(value => value.split('||'))
    .map(value => value.trim())
    .filter(Boolean)
    .slice(0, 12)

  return {
    regionId,
    subregionId,
    forceRefresh,
    excludeName,
    excludeAddresses
  }
}

export async function buildGeneratedResult ({
  regionId,
  subregionId,
  fetchFn,
  requestId,
  env,
  ctx,
  forceRefresh = false,
  excludeAddresses = [],
  excludeName = '',
  logger = console
}) {
  if (regionId && !hasRegion(regionId)) {
    throw new GenerateError('unknown_region', `Unknown region: ${regionId}`, { status: 400 })
  }

  const resolvedRegionId = regionId || 'US'
  const regionConfig = getRegionConfig(resolvedRegionId)
  const resolvedSubregionId = resolveSubregion(regionConfig.id, subregionId)
  const address = await generateAddress({
    fetchFn,
    regionId: regionConfig.id,
    subregionId: resolvedSubregionId,
    requestId,
    env,
    ctx,
    forceRefresh,
    excludeAddresses,
    logger
  })
  const profile = buildProfile({
    regionId: regionConfig.id,
    subregionId: resolvedSubregionId,
    excludeName
  })
  const emailEntry = buildEmailEntry(profile, regionConfig)

  return {
    regionConfig,
    regionId: regionConfig.id,
    subregionId: resolvedSubregionId,
    address,
    profile,
    emailEntry,
    fromCache: Boolean(address.fromCache)
  }
}
