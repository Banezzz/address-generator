import { getHouseNumber, getRoad, joinNonEmpty, randomIndex } from '../services/formatters.js'
import { matchCountryCode, matchesKeywords, pick, pickLatinFirst, randomDigits, resolveDefaultStreet } from './helpers.js'
import { DE_FAMILY_NAMES, DE_GIVEN_NAMES } from './names/de.js'

export const DE_AREAS = [
  { id: 'BERLIN', label: 'Berlin' },
  { id: 'MUNICH', label: 'Munich / München' },
  { id: 'HAMBURG', label: 'Hamburg' },
  { id: 'FRANKFURT', label: 'Frankfurt am Main' },
  { id: 'COLOGNE', label: 'Cologne / Köln' }
]

const DE_DEFAULT_ADMIN = {
  BERLIN: 'Berlin',
  MUNICH: 'Bavaria',
  HAMBURG: 'Hamburg',
  FRANKFURT: 'Hesse',
  COLOGNE: 'North Rhine-Westphalia'
}

export const region = {
  id: 'DE',
  label: 'Germany',
  nativeLabel: '德国',
  shortLabel: 'Germany',
  flag: '🇩🇪',
  countryCode: 'de',
  languageHeader: 'en-DE,en;q=0.9',
  subregionLabel: 'City',
  subregionLabelNative: '城市',
  adminLabel: 'State',
  adminLabelNative: '联邦州',
  postalLabel: 'Postal code',
  postalLabelNative: '邮编',
  subregions: DE_AREAS,
  keywords: {
    BERLIN: ['berlin', 'de-be', 'mitte', 'charlottenburg', 'kreuzberg', 'prenzlauer berg', 'friedrichshain', 'neukolln', 'schoneberg'],
    MUNICH: ['munich', 'munchen', 'muenchen', 'de-by', 'maxvorstadt', 'schwabing', 'haidhausen', 'sendling', 'bogenhausen', 'neuhausen'],
    HAMBURG: ['hamburg', 'de-hh', 'altona', 'eimsbuttel', 'winterhude', 'eppendorf', 'barmbek', 'ottensen'],
    FRANKFURT: ['frankfurt', 'frankfurt am main', 'sachsenhausen', 'nordend', 'westend', 'bornheim', 'bockenheim', 'gallus'],
    COLOGNE: ['cologne', 'koln', 'koeln', 'ehrenfeld', 'nippes', 'lindenthal', 'deutz', 'sulz', 'kalk']
  },
  seeds: {
    BERLIN: [
      { lat: 52.5244, lng: 13.3892 },
      { lat: 52.5388, lng: 13.4212 },
      { lat: 52.5068, lng: 13.3146 },
      { lat: 52.4986, lng: 13.4184 },
      { lat: 52.4864, lng: 13.3532 },
      { lat: 52.5138, lng: 13.4542 },
      { lat: 52.4812, lng: 13.4352 },
      { lat: 52.4896, lng: 13.3198 },
      { lat: 52.5276, lng: 13.3424 },
      { lat: 52.5468, lng: 13.3596 }
    ],
    MUNICH: [
      { lat: 48.1508, lng: 11.5698 },
      { lat: 48.1636, lng: 11.5838 },
      { lat: 48.1374, lng: 11.5754 },
      { lat: 48.1296, lng: 11.5968 },
      { lat: 48.1298, lng: 11.5686 },
      { lat: 48.1536, lng: 11.5358 },
      { lat: 48.1484, lng: 11.6112 },
      { lat: 48.1186, lng: 11.5432 },
      { lat: 48.1368, lng: 11.5364 },
      { lat: 48.1142, lng: 11.5818 }
    ],
    HAMBURG: [
      { lat: 53.5528, lng: 9.9868 },
      { lat: 53.5756, lng: 9.9532 },
      { lat: 53.5536, lng: 9.9348 },
      { lat: 53.5868, lng: 10.0054 },
      { lat: 53.5916, lng: 9.9846 },
      { lat: 53.5562, lng: 10.0124 },
      { lat: 53.5526, lng: 9.9234 },
      { lat: 53.5852, lng: 10.0416 },
      { lat: 53.5718, lng: 10.0176 },
      { lat: 53.5682, lng: 9.9886 }
    ],
    FRANKFURT: [
      { lat: 50.1136, lng: 8.6796 },
      { lat: 50.1018, lng: 8.6816 },
      { lat: 50.1264, lng: 8.6912 },
      { lat: 50.1198, lng: 8.6618 },
      { lat: 50.1268, lng: 8.7086 },
      { lat: 50.1228, lng: 8.6416 },
      { lat: 50.1146, lng: 8.7042 },
      { lat: 50.1076, lng: 8.6678 },
      { lat: 50.1038, lng: 8.6448 },
      { lat: 50.1254, lng: 8.6096 }
    ],
    COLOGNE: [
      { lat: 50.9375, lng: 6.9502 },
      { lat: 50.9516, lng: 6.9182 },
      { lat: 50.9638, lng: 6.9532 },
      { lat: 50.9278, lng: 6.9154 },
      { lat: 50.9218, lng: 6.9596 },
      { lat: 50.9378, lng: 6.9368 },
      { lat: 50.9362, lng: 6.9768 },
      { lat: 50.9168, lng: 6.9268 },
      { lat: 50.9384, lng: 7.0036 },
      { lat: 50.9524, lng: 6.9584 }
    ]
  },
  givenNames: DE_GIVEN_NAMES,
  familyNames: DE_FAMILY_NAMES,
  phonePrefixes: ['160', '170', '171', '172', '173', '174', '175', '177', '178', '179'],
  jitter: 0.015,
  timeoutMs: 20000,
  nameStyle: 'given-family',
  nativeJoiner: ' ',

  matchCountry (address) {
    return matchCountryCode(address, this.countryCode)
  },

  matchesSubregion (subregionId, address, data) {
    return matchesKeywords(this.keywords[subregionId], address, data)
  },

  resolveStreet (address, stage, data = {}) {
    const road = getRoad(address)
    const house = getHouseNumber(address)
    if (road && house) {
      return `${road} ${house}`
    }

    return resolveDefaultStreet(address, stage, { data })
  },

  resolveLocality (address) {
    return pickLatinFirst(
      address.city,
      address.town,
      address.municipality,
      address.village
    )
  },

  resolveDistrict (address) {
    return pickLatinFirst(
      address.suburb,
      address.borough,
      address.city_district,
      address.quarter,
      address.neighbourhood
    )
  },

  resolveAdmin (address, subregionId = '') {
    return pickLatinFirst(
      address.state,
      DE_DEFAULT_ADMIN[subregionId],
      address.city
    )
  },

  resolvePostalCode (address) {
    const text = String(address.postcode ?? '').trim()
    return text || 'N/A'
  },

  isValid ({ street, locality, district, admin, postal, stage }) {
    return stage === 'relaxed'
      ? Boolean(admin && (locality || district) && street)
      : Boolean(admin && locality && street && postal !== 'N/A')
  },

  format ({ street, locality, district, postalCode, country }) {
    const cityName = locality || district
    const postalLine = joinNonEmpty([postalCode !== 'N/A' ? postalCode : '', cityName], ' ')
    return joinNonEmpty([
      street,
      postalLine,
      country
    ])
  },

  getSeedCoordinates (subregionId, scope = 'subregion') {
    if (scope === 'region') {
      return Object.values(this.seeds).flat()
    }

    return this.seeds[subregionId] || Object.values(this.seeds).flat()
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

  buildFullName (person, native) {
    if (native) {
      return `${person.nativeGiven} ${person.nativeFamily}`.trim()
    }

    return `${person.latinGiven} ${person.latinFamily}`.trim()
  },

  buildPhone (subregionId, randomFn) {
    const prefix = pick(this.phonePrefixes, randomFn)
    const areaLabel = this.subregions.find(option => option.id === subregionId)?.label?.split('/')[0]?.trim() || subregionId || 'Germany'
    const lead = 2 + randomIndex(8, randomFn)
    const rest = randomDigits(6, randomFn)
    const subscriber = `${lead}${rest}`
    const phone = `+49 ${prefix} ${subscriber}`

    return {
      prefix: `0${prefix}`,
      callingCode: '+49',
      national: `0${prefix}${subscriber}`,
      phone,
      explanation: `Uses valid German 016x/017x mobile ranges accepted across ${areaLabel} sign-up forms.`
    }
  }
}
