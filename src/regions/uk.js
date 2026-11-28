import { joinNonEmpty } from '../services/formatters.js'
import { matchCountryCode, matchesKeywords, pick, pickLatinFirst, randomDigits, resolveDefaultStreet } from './helpers.js'
import { UK_FAMILY_NAMES, UK_GIVEN_NAMES } from './names/uk.js'

export const UK_AREAS = [
  { id: 'LONDON', label: 'London' },
  { id: 'MANCHESTER', label: 'Manchester' },
  { id: 'BIRMINGHAM', label: 'Birmingham' },
  { id: 'EDINBURGH', label: 'Edinburgh' },
  { id: 'BRISTOL', label: 'Bristol' }
]

const UK_DEFAULT_ADMIN = {
  LONDON: 'England',
  MANCHESTER: 'England',
  BIRMINGHAM: 'England',
  EDINBURGH: 'Scotland',
  BRISTOL: 'England'
}

export const region = {
  id: 'UK',
  label: 'United Kingdom',
  nativeLabel: '英国',
  shortLabel: 'UK',
  flag: '🇬🇧',
  countryCode: 'gb',
  languageHeader: 'en-GB,en;q=0.9',
  subregionLabel: 'City',
  subregionLabelNative: '城市',
  adminLabel: 'Country / County',
  adminLabelNative: '地区/郡',
  postalLabel: 'Postcode',
  postalLabelNative: '邮编',
  subregions: UK_AREAS,
  keywords: {
    LONDON: ['london', 'greater london', 'westminster', 'camden', 'islington', 'kensington', 'southwark', 'hackney', 'tower hamlets', 'lambeth', 'wandsworth', 'hammersmith', 'marylebone', 'bloomsbury', 'clapham'],
    MANCHESTER: ['manchester', 'greater manchester', 'salford', 'trafford', 'ancoats', 'didsbury', 'chorlton', 'hulme', 'rusholme', 'fallowfield'],
    BIRMINGHAM: ['birmingham', 'west midlands', 'edgbaston', 'digbeth', 'harborne', 'moseley', 'solihull', 'jewellery quarter', 'selly oak', 'aston'],
    EDINBURGH: ['edinburgh', 'city of edinburgh', 'leith', 'morningside', 'stockbridge', 'newington', 'haymarket', 'marchmont', 'bruntsfield', 'dalry'],
    BRISTOL: ['bristol', 'city of bristol', 'clifton', 'redland', 'bedminster', 'cotham', 'montpelier', 'southville', 'easton', 'bishopston']
  },
  seeds: {
    LONDON: [
      { lat: 51.5165, lng: -0.1362 },
      { lat: 51.5226, lng: -0.1252 },
      { lat: 51.5202, lng: -0.1528 },
      { lat: 51.5362, lng: -0.1033 },
      { lat: 51.4995, lng: -0.1932 },
      { lat: 51.5246, lng: -0.0782 },
      { lat: 51.4621, lng: -0.1384 },
      { lat: 51.5392, lng: -0.1426 },
      { lat: 51.5015, lng: -0.0935 },
      { lat: 51.4927, lng: -0.2236 }
    ],
    MANCHESTER: [
      { lat: 53.4832, lng: -2.2346 },
      { lat: 53.4778, lng: -2.2486 },
      { lat: 53.4426, lng: -2.2738 },
      { lat: 53.4168, lng: -2.2312 },
      { lat: 53.4848, lng: -2.2264 },
      { lat: 53.4712, lng: -2.2378 },
      { lat: 53.4552, lng: -2.2236 },
      { lat: 53.4836, lng: -2.2584 },
      { lat: 53.4432, lng: -2.2186 },
      { lat: 53.4664, lng: -2.2528 }
    ],
    BIRMINGHAM: [
      { lat: 52.4796, lng: -1.9026 },
      { lat: 52.4878, lng: -1.9114 },
      { lat: 52.4672, lng: -1.9248 },
      { lat: 52.4464, lng: -1.8876 },
      { lat: 52.4586, lng: -1.9524 },
      { lat: 52.4754, lng: -1.8862 },
      { lat: 52.4348, lng: -1.8926 },
      { lat: 52.4418, lng: -1.9364 },
      { lat: 52.5024, lng: -1.8868 },
      { lat: 52.4782, lng: -1.9136 }
    ],
    EDINBURGH: [
      { lat: 55.9548, lng: -3.1976 },
      { lat: 55.9496, lng: -3.1882 },
      { lat: 55.9378, lng: -3.2064 },
      { lat: 55.9288, lng: -3.2098 },
      { lat: 55.9584, lng: -3.2086 },
      { lat: 55.9636, lng: -3.1768 },
      { lat: 55.9376, lng: -3.1934 },
      { lat: 55.9458, lng: -3.2182 },
      { lat: 55.9398, lng: -3.1806 },
      { lat: 55.9424, lng: -3.2226 }
    ],
    BRISTOL: [
      { lat: 51.4562, lng: -2.6128 },
      { lat: 51.4682, lng: -2.6034 },
      { lat: 51.4638, lng: -2.5968 },
      { lat: 51.4584, lng: -2.5868 },
      { lat: 51.4416, lng: -2.5992 },
      { lat: 51.4438, lng: -2.6076 },
      { lat: 51.4676, lng: -2.5882 },
      { lat: 51.4634, lng: -2.5692 },
      { lat: 51.4774, lng: -2.5924 },
      { lat: 51.4508, lng: -2.6152 }
    ]
  },
  givenNames: UK_GIVEN_NAMES,
  familyNames: UK_FAMILY_NAMES,
  phonePrefixes: ['7415', '7446', '7476', '7515', '7534', '7712', '7738', '7814', '7850', '7912', '7956'],
  jitter: 0.015,
  timeoutMs: 20000,
  nameStyle: 'western',
  nativeJoiner: ' ',

  matchCountry (address) {
    return matchCountryCode(address, this.countryCode)
  },

  matchesSubregion (subregionId, address, data) {
    return matchesKeywords(this.keywords[subregionId], address, data)
  },

  resolveStreet (address, stage, data = {}) {
    return resolveDefaultStreet(address, stage, { data })
  },

  resolveLocality (address) {
    return pickLatinFirst(
      address.city,
      address.town,
      address.village,
      address.municipality,
      address.borough,
      address.city_district
    )
  },

  resolveDistrict (address) {
    return pickLatinFirst(
      address.suburb,
      address.quarter,
      address.neighbourhood,
      address.borough,
      address.city_district
    )
  },

  resolveAdmin (address, subregionId = '') {
    return pickLatinFirst(
      address.state,
      address.county,
      address.state_district,
      UK_DEFAULT_ADMIN[subregionId]
    )
  },

  resolvePostalCode (address) {
    const text = String(address.postcode ?? '').trim()
    return text || 'N/A'
  },

  isValid ({ street, locality, district, admin, postal, stage }) {
    return stage === 'relaxed'
      ? Boolean(admin && (locality || district) && street)
      : Boolean(admin && (locality || district) && street && postal !== 'N/A')
  },

  format ({ street, locality, district, postalCode, country }) {
    return joinNonEmpty([
      street,
      district && district !== locality ? district : '',
      locality,
      postalCode !== 'N/A' ? postalCode : '',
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
    const areaLabel = this.subregions.find(option => option.id === subregionId)?.label || subregionId || 'UK'
    const tail = randomDigits(6, randomFn)
    const phone = `+44 ${prefix} ${tail}`

    return {
      prefix: `0${prefix}`,
      callingCode: '+44',
      national: `0${prefix}${tail}`,
      phone,
      explanation: `Uses valid UK Ofcom 07 mobile ranges accepted across ${areaLabel} sign-up forms.`
    }
  }
}
