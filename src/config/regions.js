import { defaultRandom, randomIndex } from '../services/formatters.js'
import {
  AU_AREAS,
  BR_AREAS,
  CA_AREAS,
  DE_AREAS,
  getRegion,
  hasRegion,
  HK_ZONES,
  IN_AREAS,
  JP_AREAS,
  KR_AREAS,
  listRegions,
  NG_AREAS,
  SG_AREAS,
  TAX_FREE_STATE_CODES,
  TH_AREAS,
  toPublicConfig,
  TR_AREAS,
  TW_AREAS,
  UK_AREAS,
  US_STATE_MAP,
  US_STATES,
  VN_AREAS
} from '../regions/index.js'

export {
  AU_AREAS,
  BR_AREAS,
  CA_AREAS,
  DE_AREAS,
  HK_ZONES,
  IN_AREAS,
  JP_AREAS,
  KR_AREAS,
  NG_AREAS,
  SG_AREAS,
  TAX_FREE_STATE_CODES,
  TH_AREAS,
  TR_AREAS,
  TW_AREAS,
  UK_AREAS,
  US_STATE_MAP,
  US_STATES,
  VN_AREAS
}

export const REGION_CONFIGS = listRegions().map(toPublicConfig)
export const REGION_MAP = new Map(REGION_CONFIGS.map(region => [region.id, region]))

export function getRegionConfig (regionId = 'US') {
  if (regionId == null || regionId === '') {
    return REGION_MAP.get('US')
  }

  return REGION_MAP.get(regionId) || null
}

export function getRegionOptions () {
  return REGION_CONFIGS
}

export function getSubregionOptions (regionId) {
  return getRegion(regionId)?.subregions || []
}

export function resolveSubregion (regionId, subregionId, { excludedSubregions = [], randomFn = defaultRandom } = {}) {
  const options = getSubregionOptions(regionId)
  if (options.length === 0) return null
  if (subregionId && options.some(option => option.id === subregionId)) {
    return subregionId
  }

  let pool = options
  if (Array.isArray(excludedSubregions) && excludedSubregions.length > 0 && options.length > 1) {
    const cap = Math.min(2, options.length - 1)
    const excluded = new Set(excludedSubregions.slice(0, cap))
    const filtered = options.filter(option => !excluded.has(option.id))
    if (filtered.length > 0) {
      pool = filtered
    }
  }

  return pool[randomIndex(pool.length, randomFn)].id
}

export { getRegion, hasRegion }
