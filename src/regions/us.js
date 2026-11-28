import { joinNonEmpty, pickFirst, randomIndex } from '../services/formatters.js'
import { collectParts, matchCountryCode, normalizeText, pick, randomDigits, resolveDefaultStreet } from './helpers.js'
import { TAX_FREE_STATE_CODES, US_AREA_CODES, US_STATE_COORDINATES, US_STATES } from './usData.js'

export { TAX_FREE_STATE_CODES, US_AREA_CODES, US_STATE_COORDINATES, US_STATES }

export const US_STATE_MAP = new Map(US_STATES.map(state => [state.abbr, state]))

const US_GIVEN_NAMES = [
  { latin: 'Liam', gender: 'Male' },
  { latin: 'Noah', gender: 'Male' },
  { latin: 'Ethan', gender: 'Male' },
  { latin: 'Lucas', gender: 'Male' },
  { latin: 'Mason', gender: 'Male' },
  { latin: 'Logan', gender: 'Male' },
  { latin: 'Caleb', gender: 'Male' },
  { latin: 'Nathan', gender: 'Male' },
  { latin: 'Owen', gender: 'Male' },
  { latin: 'Julian', gender: 'Male' },
  { latin: 'Wyatt', gender: 'Male' },
  { latin: 'Miles', gender: 'Male' },
  { latin: 'Benjamin', gender: 'Male' },
  { latin: 'Samuel', gender: 'Male' },
  { latin: 'Henry', gender: 'Male' },
  { latin: 'Daniel', gender: 'Male' },
  { latin: 'Gabriel', gender: 'Male' },
  { latin: 'Connor', gender: 'Male' },
  { latin: 'Gavin', gender: 'Male' },
  { latin: 'Evan', gender: 'Male' },
  { latin: 'Trevor', gender: 'Male' },
  { latin: 'Dylan', gender: 'Male' },
  { latin: 'Isaac', gender: 'Male' },
  { latin: 'Landon', gender: 'Male' },
  { latin: 'Jack', gender: 'Male' },
  { latin: 'Austin', gender: 'Male' },
  { latin: 'Nolan', gender: 'Male' },
  { latin: 'Carter', gender: 'Male' },
  { latin: 'Collin', gender: 'Male' },
  { latin: 'Grant', gender: 'Male' },
  { latin: 'Spencer', gender: 'Male' },
  { latin: 'Wesley', gender: 'Male' },
  { latin: 'Olivia', gender: 'Female' },
  { latin: 'Emma', gender: 'Female' },
  { latin: 'Sophia', gender: 'Female' },
  { latin: 'Hannah', gender: 'Female' },
  { latin: 'Claire', gender: 'Female' },
  { latin: 'Natalie', gender: 'Female' },
  { latin: 'Audrey', gender: 'Female' },
  { latin: 'Grace', gender: 'Female' },
  { latin: 'Maya', gender: 'Female' },
  { latin: 'Chloe', gender: 'Female' },
  { latin: 'Avery', gender: 'Female' },
  { latin: 'Elena', gender: 'Female' },
  { latin: 'Madison', gender: 'Female' },
  { latin: 'Abigail', gender: 'Female' },
  { latin: 'Rachel', gender: 'Female' },
  { latin: 'Lauren', gender: 'Female' },
  { latin: 'Brooke', gender: 'Female' },
  { latin: 'Caroline', gender: 'Female' },
  { latin: 'Samantha', gender: 'Female' },
  { latin: 'Hailey', gender: 'Female' },
  { latin: 'Katelyn', gender: 'Female' },
  { latin: 'Sydney', gender: 'Female' },
  { latin: 'Morgan', gender: 'Female' },
  { latin: 'Paige', gender: 'Female' },
  { latin: 'Tessa', gender: 'Female' },
  { latin: 'Valerie', gender: 'Female' },
  { latin: 'Naomi', gender: 'Female' },
  { latin: 'Molly', gender: 'Female' },
  { latin: 'Lydia', gender: 'Female' },
  { latin: 'Allison', gender: 'Female' },
  { latin: 'Melanie', gender: 'Female' },
  { latin: 'Leah', gender: 'Female' }
]

const US_FAMILY_NAMES = [
  { latin: 'Anderson' },
  { latin: 'Bennett' },
  { latin: 'Brooks' },
  { latin: 'Carter' },
  { latin: 'Cooper' },
  { latin: 'Dawson' },
  { latin: 'Edwards' },
  { latin: 'Fisher' },
  { latin: 'Foster' },
  { latin: 'Graham' },
  { latin: 'Harrison' },
  { latin: 'Hayes' },
  { latin: 'Howard' },
  { latin: 'Jenkins' },
  { latin: 'Miller' },
  { latin: 'Mitchell' },
  { latin: 'Monroe' },
  { latin: 'Morgan' },
  { latin: 'Parker' },
  { latin: 'Reynolds' },
  { latin: 'Sullivan' },
  { latin: 'Turner' },
  { latin: 'Walker' },
  { latin: 'Wright' },
  { latin: 'Adams' },
  { latin: 'Baker' },
  { latin: 'Barnes' },
  { latin: 'Bell' },
  { latin: 'Bradley' },
  { latin: 'Bryant' },
  { latin: 'Butler' },
  { latin: 'Campbell' },
  { latin: 'Clark' },
  { latin: 'Coleman' },
  { latin: 'Collins' },
  { latin: 'Cook' },
  { latin: 'Crawford' },
  { latin: 'Davidson' },
  { latin: 'Dixon' },
  { latin: 'Elliott' },
  { latin: 'Evans' },
  { latin: 'Fletcher' },
  { latin: 'Ford' },
  { latin: 'Gibson' },
  { latin: 'Grant' },
  { latin: 'Griffin' },
  { latin: 'Hamilton' },
  { latin: 'Harper' },
  { latin: 'Henderson' },
  { latin: 'Holland' },
  { latin: 'Hughes' },
  { latin: 'Hunter' },
  { latin: 'Jordan' },
  { latin: 'Keller' },
  { latin: 'Kennedy' },
  { latin: 'Lawrence' },
  { latin: 'Marshall' },
  { latin: 'Mason' },
  { latin: 'Murray' },
  { latin: 'Nelson' },
  { latin: 'Palmer' },
  { latin: 'Peterson' },
  { latin: 'Porter' },
  { latin: 'Russell' }
]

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

  buildPhone (subregionId) {
    const prefixes = US_AREA_CODES[subregionId] || ['202']
    const prefix = pick(prefixes)
    const stateName = US_STATE_MAP.get(subregionId)?.full || subregionId
    const exchange = String(200 + randomIndex(700)).padStart(3, '0')
    const line = randomDigits(4)
    const phone = `+1 (${prefix}) ${exchange}-${line}`

    return {
      prefix,
      callingCode: '+1',
      national: `${prefix}${exchange}${line}`,
      phone,
      explanation: `Do the phone numbers match the region? Yes. We choose prefixes from ${stateName} so phone numbers look authentic in sign-up forms.`
    }
  }
}
