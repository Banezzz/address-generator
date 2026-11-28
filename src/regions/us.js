import { joinNonEmpty, pickFirst, randomIndex } from '../services/formatters.js'
import { buildValidNanpExchange, collectParts, matchCountryCode, normalizeText, pick, resolveDefaultStreet } from './helpers.js'
import { US_FAMILY_NAMES, US_GIVEN_NAMES } from './names/us.js'
import { TAX_FREE_STATE_CODES, US_AREA_CODES, US_STATE_COORDINATES, US_STATES } from './usData.js'

export { TAX_FREE_STATE_CODES, US_AREA_CODES, US_STATE_COORDINATES, US_STATES }

export const US_STATE_MAP = new Map(US_STATES.map(state => [state.abbr, state]))

export const region = {
  id: 'US',
  label: 'United States',
  nativeLabel: '美国',
  shortLabel: 'US',
  flag: '🇺🇸',
  countryCode: 'us',
  languageHeader: 'en-US,en;q=0.9',
  subregionLabel: 'State',
  subregionLabelNative: '州',
  adminLabel: 'State',
  adminLabelNative: '州',
  postalLabel: 'ZIP code',
  postalLabelNative: '邮编',
  subregions: US_STATES.map(state => ({
    id: state.abbr,
    label: `${state.full} (${state.abbr})`
  })),
  seeds: US_STATE_COORDINATES,
  givenNames: US_GIVEN_NAMES,
  familyNames: US_FAMILY_NAMES,
  jitter: 0.085,
  timeoutMs: 15000,
  nameStyle: 'western',
  nativeJoiner: ' ',

  matchCountry (address) {
    return matchCountryCode(address, this.countryCode)
  },

  matchesSubregion (subregionId, address, data) {
    const state = US_STATE_MAP.get(subregionId)
    if (!state) {
      return false
    }

    const normalizedParts = collectParts(address, data).map(normalizeText).filter(Boolean)
    const stateName = normalizeText(state.full)
    const stateCode = normalizeText(state.abbr)

    return normalizedParts.some(part => {
      return part === stateName ||
        part === stateCode ||
        part.endsWith(`-${stateCode}`) ||
        part.includes(stateName)
    })
  },

  resolveStreet (address, stage) {
    return resolveDefaultStreet(address, stage, { allowAmenityInRelaxed: false })
  },

  resolveLocality (address) {
    return pickFirst(
      address.city,
      address.town,
      address.village,
      address.municipality,
      address.city_district,
      address.suburb,
      address.hamlet
    )
  },

  resolveDistrict (address) {
    return pickFirst(
      address.city_district,
      address.suburb,
      address.borough,
      address.quarter,
      address.neighbourhood,
      address.county,
      address.district
    )
  },

  resolveAdmin (address, subregionId = '') {
    return US_STATE_MAP.get(subregionId)?.full || pickFirst(address.state, address.region)
  },

  resolvePostalCode (address) {
    const text = String(address.postcode ?? '').trim()
    return text || 'N/A'
  },

  isValid ({ street, locality, admin, postal }) {
    return Boolean(street && locality && admin && postal !== 'N/A')
  },

  format ({ street, locality, district, admin, postalCode, country, subregionId }) {
    const stateCode = US_STATE_MAP.get(subregionId)?.abbr || US_STATE_MAP.get(admin)?.abbr || ''
    const stateLine = postalCode !== 'N/A' ? `${stateCode || admin} ${postalCode}` : `${stateCode || admin}`
    return joinNonEmpty([
      street,
      joinNonEmpty([locality || district, stateLine], ', '),
      country
    ])
  },

  getSeedCoordinates (subregionId) {
    return US_STATE_COORDINATES[subregionId] || Object.values(US_STATE_COORDINATES).flat()
  },

  getSeedScopes () {
    return ['subregion']
  },

  shouldCycleSeeds () {
    return false
  },

  getJitter () {
    return this.jitter
  },

  preferExactSeed () {
    return false
  },

  buildFullName (person) {
    return `${person.given || person.latinGiven} ${person.family || person.latinFamily}`
  },

  buildPhone (subregionId, randomFn) {
    const prefixes = US_AREA_CODES[subregionId] || ['202']
    const prefix = pick(prefixes, randomFn)
    const stateName = US_STATE_MAP.get(subregionId)?.full || subregionId
    const exchange = buildValidNanpExchange(randomFn)
    const line = String(1000 + randomIndex(8990, randomFn))
    const phone = `+1 (${prefix}) ${exchange}-${line}`

    return {
      prefix,
      callingCode: '+1',
      national: `${prefix}${exchange}${line}`,
      phone,
      explanation: `Do the phone numbers match the region? Yes. We choose valid NANP prefixes from ${stateName} avoiding reserved 555/N11 exchanges.`
    }
  }
}
