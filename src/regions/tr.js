import { getHouseNumber, getRoad, joinNonEmpty, pickFirst, randomIndex } from '../services/formatters.js'
import { matchesKeywords, pick, randomDigits, resolveDefaultStreet } from './helpers.js'
import { TR_FAMILY_NAMES, TR_GIVEN_NAMES } from './names/tr.js'

export const TR_AREAS = [
  { id: 'ISTANBUL', label: 'Istanbul / İstanbul' },
  { id: 'ANKARA', label: 'Ankara' },
  { id: 'IZMIR', label: 'Izmir / İzmir' },
  { id: 'ANTALYA', label: 'Antalya' },
  { id: 'BURSA', label: 'Bursa' }
]

const TR_ISO_ADMIN = {
  'TR-34': 'İstanbul',
  'TR-06': 'Ankara',
  'TR-35': 'İzmir',
  'TR-07': 'Antalya',
  'TR-16': 'Bursa'
}

export const region = {
  id: 'TR',
  label: 'Türkiye',
  nativeLabel: '土耳其',
  shortLabel: 'Türkiye',
  flag: '🇹🇷',
  countryCode: 'tr',
  languageHeader: 'en',
  subregionLabel: 'City',
  subregionLabelNative: '城市',
  adminLabel: 'Province',
  adminLabelNative: '省',
  postalLabel: 'Postal code',
  postalLabelNative: '邮编',
  subregions: TR_AREAS,
  keywords: {
    ISTANBUL: ['istanbul', 'tr-34', 'beyoglu', 'kadikoy', 'sisli', 'besiktas', 'uskudar', 'fatih', 'atasehir', 'bakirkoy'],
    ANKARA: ['ankara', 'tr-06', 'cankaya', 'kizilay', 'yenimahalle', 'kecioren', 'kavaklidere'],
    IZMIR: ['izmir', 'tr-35', 'konak', 'karsiyaka', 'bornova', 'alsancak', 'goztepe'],
    ANTALYA: ['antalya', 'tr-07', 'muratpasa', 'konyaalti', 'kepez', 'lara'],
    BURSA: ['bursa', 'tr-16', 'osmangazi', 'nilufer', 'yildirim', 'cekirge']
  },
  seeds: {
    ISTANBUL: [
      { lat: 41.0335, lng: 28.9778 },
      { lat: 40.9903, lng: 29.0291 },
      { lat: 41.043, lng: 29.0094 },
      { lat: 41.0602, lng: 28.9877 },
      { lat: 41.0234, lng: 29.0153 },
      { lat: 40.9923, lng: 29.1244 },
      { lat: 41.0186, lng: 28.9498 },
      { lat: 40.9808, lng: 28.8722 },
      { lat: 41.0518, lng: 28.9885 },
      { lat: 40.9669, lng: 29.0642 },
      { lat: 41.0082, lng: 28.9784 }
    ],
    ANKARA: [
      { lat: 39.9208, lng: 32.8541 },
      { lat: 39.9045, lng: 32.8608 },
      { lat: 39.9228, lng: 32.8235 },
      { lat: 39.9636, lng: 32.8114 },
      { lat: 39.9857, lng: 32.8655 },
      { lat: 39.9032, lng: 32.8622 },
      { lat: 39.9396, lng: 32.8597 },
      { lat: 39.8926, lng: 32.8129 },
      { lat: 39.9519, lng: 32.8384 },
      { lat: 39.9144, lng: 32.8473 }
    ],
    IZMIR: [
      { lat: 38.4192, lng: 27.1287 },
      { lat: 38.4382, lng: 27.1419 },
      { lat: 38.4602, lng: 27.1145 },
      { lat: 38.4622, lng: 27.2162 },
      { lat: 38.3969, lng: 27.0844 },
      { lat: 38.4557, lng: 27.0942 },
      { lat: 38.4326, lng: 27.1429 },
      { lat: 38.4071, lng: 27.1156 },
      { lat: 38.4498, lng: 27.1812 },
      { lat: 38.4237, lng: 27.1428 }
    ],
    ANTALYA: [
      { lat: 36.8841, lng: 30.7056 },
      { lat: 36.8689, lng: 30.6352 },
      { lat: 36.8545, lng: 30.785 },
      { lat: 36.9355, lng: 30.6928 },
      { lat: 36.8832, lng: 30.7042 },
      { lat: 36.8555, lng: 30.751 },
      { lat: 36.8969, lng: 30.7133 },
      { lat: 36.8794, lng: 30.6591 },
      { lat: 36.8602, lng: 30.7289 },
      { lat: 36.9081, lng: 30.6956 }
    ],
    BURSA: [
      { lat: 40.1885, lng: 29.061 },
      { lat: 40.2145, lng: 28.9652 },
      { lat: 40.1842, lng: 29.1045 },
      { lat: 40.2005, lng: 29.0225 },
      { lat: 40.2286, lng: 28.8422 },
      { lat: 40.2189, lng: 28.9854 },
      { lat: 40.1932, lng: 29.0601 },
      { lat: 40.2116, lng: 29.0184 },
      { lat: 40.1835, lng: 29.0488 },
      { lat: 40.2041, lng: 28.9472 }
    ]
  },
  givenNames: TR_GIVEN_NAMES,
  familyNames: TR_FAMILY_NAMES,
  phonePrefixes: {
    ISTANBUL: ['530', '532', '533', '535', '542', '553'],
    ANKARA: ['505', '532', '536', '541', '555'],
    IZMIR: ['532', '533', '535', '542', '544'],
    ANTALYA: ['530', '532', '536', '542', '507'],
    BURSA: ['532', '533', '535', '541', '555']
  },
  jitter: 0.016,
  timeoutMs: 22000,
  nameStyle: 'given-family',
  nativeJoiner: ' ',

  matchCountry (address) {
    return (address.country_code || '').toLowerCase() === this.countryCode
  },

  matchesSubregion (subregionId, address, data) {
    return matchesKeywords(this.keywords[subregionId], address, data)
  },

  resolveStreet (address, stage, data = {}) {
    const road = getRoad(address)
    const house = getHouseNumber(address)
    if (road && house) {
      return `${road} No:${house}`
    }

    return resolveDefaultStreet(address, stage, { data })
  },

  resolveLocality (address) {
    return pickFirst(address.town, address.county, address.municipality, address.city)
  },

  resolveDistrict (address) {
    return pickFirst(address.suburb, address.city_district, address.quarter, address.neighbourhood)
  },

  resolveAdmin (address) {
    return pickFirst(
      address.province,
      address.state,
      TR_ISO_ADMIN[address['ISO3166-2-lvl4']],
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

  format ({ street, locality, district, admin, postalCode, country }) {
    const cityState = locality && admin && locality !== admin
      ? `${locality}/${admin}`
      : (admin || locality)
    const postalLine = joinNonEmpty([postalCode !== 'N/A' ? postalCode : '', cityState], ' ')

    return joinNonEmpty([
      district && district !== locality ? district : '',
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
    const prefixes = this.phonePrefixes[subregionId] || Object.values(this.phonePrefixes).flat()
    const prefix = pick(prefixes, randomFn)
    const areaLabel = this.subregions.find(option => option.id === subregionId)?.label?.split('/')[0]?.trim() || subregionId
    const d3 = `${2 + randomIndex(8, randomFn)}${randomDigits(2, randomFn)}`
    const d2a = randomDigits(2, randomFn)
    const d2b = randomDigits(2, randomFn)
    const phone = `+90 ${prefix} ${d3} ${d2a} ${d2b}`

    return {
      prefix,
      callingCode: '+90',
      national: `${prefix}${d3}${d2a}${d2b}`,
      phone,
      explanation: `Do the phone numbers match the region? Yes. We use Turkish GSM mobile prefixes for ${areaLabel} so phone numbers pass sign-up checks.`
    }
  }
}
