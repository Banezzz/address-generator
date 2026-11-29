import { getRegionConfig, resolveSubregion } from '../config/regions.js'
import { hasRegion } from '../regions/index.js'
import { getExcludedSubregionsForRegion, normalizeClientId } from '../server/seenCookie.js'
import { generateAddress } from './address.js'
import { buildEmailEntry } from './email.js'
import { GenerateError } from './address/errors.js'
import { buildProfile } from './profile.js'

export const FORCE_REFRESH_RATE_LIMIT = {
  bucket: 'gen-refresh',
  limit: 3,
  kvThreshold: 1
}

export function readGenerateOptions (url) {
  const regionId = url.searchParams.get('region') || ''
  const subregionId = url.searchParams.get('subregion') || ''
  const refreshParam = url.searchParams.get('refresh')
  const forceRefresh = url.searchParams.has('refresh') && refreshParam !== '0' && refreshParam !== 'false'
  const clientId = normalizeClientId(url.searchParams.get('cid') || '')
  const excludeNames = url.searchParams
    .getAll('excludeName')
    .flatMap(value => value.split('||'))
    .map(value => value.trim())
    .filter(Boolean)
    .slice(0, 24)
  const excludeAddresses = url.searchParams
    .getAll('exclude')
    .flatMap(value => value.split('||'))
    .map(value => value.trim())
    .filter(Boolean)
    .slice(0, 32)

  return {
    regionId,
    subregionId,
    forceRefresh,
    clientId,
    excludeName: excludeNames[0] || '',
    excludeNames,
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
  excludeNames = [],
  seenState = null,
  shardId = 0,
  logger = console
}) {
  if (regionId && !hasRegion(regionId)) {
    throw new GenerateError('unknown_region', `Unknown region: ${regionId}`, { status: 400 })
  }

  const resolvedRegionId = regionId || 'US'
  const regionConfig = getRegionConfig(resolvedRegionId)
  const excludedSubregions = subregionId
    ? []
    : getExcludedSubregionsForRegion(seenState, regionConfig.id)
  const resolvedSubregionId = resolveSubregion(regionConfig.id, subregionId, {
    excludedSubregions
  })
  const address = await generateAddress({
    fetchFn,
    regionId: regionConfig.id,
    subregionId: resolvedSubregionId,
    requestId,
    env,
    ctx,
    forceRefresh,
    excludeAddresses,
    excludedAddressHashes: seenState?.addressHashes || [],
    excludedStreetHashes: seenState?.streetHashes || [],
    shardId,
    logger
  })
  const profile = buildProfile({
    regionId: regionConfig.id,
    subregionId: resolvedSubregionId,
    excludeName,
    excludeNames,
    excludedNameHashes: seenState?.nameHashes || [],
    excludedNamePartHashes: seenState?.namePartHashes || []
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
