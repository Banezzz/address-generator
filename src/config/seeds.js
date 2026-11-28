import { getRegion, listRegions } from '../regions/index.js'
import { US_STATE_COORDINATES } from '../regions/usData.js'

export { US_STATE_COORDINATES }

export const REGION_SEEDS = Object.fromEntries(
  listRegions()
    .filter(region => region.id !== 'US' && region.id !== 'US_TAX_FREE' && region.seeds)
    .map(region => [region.id, region.seeds])
)

export function getSeedCoordinates (regionId, subregionId, scope = 'subregion') {
  return getRegion(regionId)?.getSeedCoordinates(subregionId, scope) || []
}
