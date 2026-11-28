import { joinNonEmpty } from '../services/formatters.js'
import { matchCountryCode, matchesKeywords, pick, pickLatinFirst, randomDigits, resolveDefaultStreet } from './helpers.js'
import { AU_FAMILY_NAMES, AU_GIVEN_NAMES } from './names/au.js'

export const AU_AREAS = [
  { id: 'NSW', label: 'New South Wales · Sydney (NSW)' },
  { id: 'VIC', label: 'Victoria · Melbourne (VIC)' },
  { id: 'QLD', label: 'Queensland · Brisbane (QLD)' },
  { id: 'WA', label: 'Western Australia · Perth (WA)' },
  { id: 'SA', label: 'South Australia · Adelaide (SA)' }
]

const AU_STATE_NAMES = {
  NSW: 'New South Wales',
  VIC: 'Victoria',
  QLD: 'Queensland',
  WA: 'Western Australia',
  SA: 'South Australia'
}

export const region = {
  id: 'AU',
  label: 'Australia',
  nativeLabel: '澳大利亚',
  shortLabel: 'Australia',
  flag: '🇦🇺',
  countryCode: 'au',
  languageHeader: 'en-AU,en;q=0.9',
  subregionLabel: 'State',
  subregionLabelNative: '州',
  adminLabel: 'State',
  adminLabelNative: '州',
  postalLabel: 'Postcode',
  postalLabelNative: '邮编',
  subregions: AU_AREAS,
  keywords: {
    NSW: ['new south wales', 'au-nsw', 'sydney', 'parramatta', 'chatswood', 'surry hills', 'newtown', 'bondi', 'glebe'],
    VIC: ['victoria', 'au-vic', 'melbourne', 'fitzroy', 'carlton', 'richmond', 'south yarra', 'prahran', 'brunswick', 'hawthorn'],
    QLD: ['queensland', 'au-qld', 'brisbane', 'fortitude valley', 'south brisbane', 'new farm', 'toowong', 'woolloongabba'],
    WA: ['western australia', 'au-wa', 'perth', 'subiaco', 'fremantle', 'leederville', 'mount lawley', 'northbridge', 'victoria park'],
    SA: ['south australia', 'au-sa', 'adelaide', 'norwood', 'unley', 'prospect', 'parkside', 'goodwood']
  },
  seeds: {
    NSW: [
      { lat: -33.8708, lng: 151.2073 },
      { lat: -33.8861, lng: 151.2111 },
      { lat: -33.8972, lng: 151.1792 },
      { lat: -33.8848, lng: 151.2266 },
      { lat: -33.8794, lng: 151.1866 },
      { lat: -33.7969, lng: 151.1832 },
      { lat: -33.8151, lng: 151.0011 },
      { lat: -33.8388, lng: 151.2072 },
      { lat: -33.8928, lng: 151.2042 },
      { lat: -33.8916, lng: 151.2496 }
    ],
    VIC: [
      { lat: -37.8136, lng: 144.9631 },
      { lat: -37.7984, lng: 144.9786 },
      { lat: -37.8002, lng: 144.9668 },
      { lat: -37.8184, lng: 144.9986 },
      { lat: -37.8388, lng: 144.9924 },
      { lat: -37.8032, lng: 144.9882 },
      { lat: -37.8504, lng: 144.9936 },
      { lat: -37.7668, lng: 144.9614 },
      { lat: -37.8024, lng: 144.9482 },
      { lat: -37.8226, lng: 145.0338 }
    ],
    QLD: [
      { lat: -27.4698, lng: 153.0251 },
      { lat: -27.4572, lng: 153.0352 },
      { lat: -27.4808, lng: 153.0116 },
      { lat: -27.4678, lng: 153.0478 },
      { lat: -27.4606, lng: 152.9992 },
      { lat: -27.4768, lng: 153.0176 },
      { lat: -27.4892, lng: 153.0358 },
      { lat: -27.4848, lng: 152.9918 },
      { lat: -27.4692, lng: 153.0048 },
      { lat: -27.4526, lng: 153.0144 }
    ],
    WA: [
      { lat: -31.9523, lng: 115.8605 },
      { lat: -31.9468, lng: 115.8242 },
      { lat: -31.9472, lng: 115.8576 },
      { lat: -31.9348, lng: 115.8718 },
      { lat: -31.9366, lng: 115.8414 },
      { lat: -31.9746, lng: 115.8968 },
      { lat: -31.9412, lng: 115.8688 },
      { lat: -31.9488, lng: 115.8428 },
      { lat: -31.9526, lng: 115.8742 },
      { lat: -32.0542, lng: 115.7476 }
    ],
    SA: [
      { lat: -34.9285, lng: 138.6007 },
      { lat: -34.9208, lng: 138.6338 },
      { lat: -34.9078, lng: 138.5964 },
      { lat: -34.9496, lng: 138.6068 },
      { lat: -34.8884, lng: 138.5958 },
      { lat: -34.9268, lng: 138.5752 },
      { lat: -34.9442, lng: 138.6156 },
      { lat: -34.9524, lng: 138.5892 },
      { lat: -34.9202, lng: 138.6186 },
      { lat: -34.9056, lng: 138.5764 }
    ]
  },
  givenNames: AU_GIVEN_NAMES,
  familyNames: AU_FAMILY_NAMES,
  phonePrefixes: ['401', '402', '411', '412', '421', '422', '431', '432', '450', '466', '478', '481'],
  jitter: 0.016,
  timeoutMs: 20000,
  nameStyle: 'western',
  nativeJoiner: ' ',

  matchCountry (address) {
    return matchCountryCode(address, this.countryCode)
  },

  matchesSubregion (subregionId, address, data) {
    const iso = String(address['ISO3166-2-lvl4'] || '').toUpperCase()
    if (iso === `AU-${subregionId}`) {
      return true
    }

    return matchesKeywords(this.keywords[subregionId], address, data)
  },

  resolveStreet (address, stage, data = {}) {
    return resolveDefaultStreet(address, stage, { allowAmenityInRelaxed: false, data })
  },

  resolveLocality (address) {
    return pickLatinFirst(
      address.suburb,
      address.city,
      address.town,
      address.municipality,
      address.village
    )
  },

  resolveDistrict (address) {
    return pickLatinFirst(
      address.city_district,
      address.municipality,
      address.city,
      address.county
    )
  },

  resolveAdmin (address, subregionId = '') {
    return AU_STATE_NAMES[subregionId] || pickLatinFirst(address.state, address.region)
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

  format ({ street, locality, district, admin, postalCode, country, subregionId }) {
    const stateCode = AU_STATE_NAMES[subregionId] ? subregionId : admin
    const suburbLine = joinNonEmpty([
      locality || district,
      stateCode,
      postalCode !== 'N/A' ? postalCode : ''
    ], ' ')

    return joinNonEmpty([
      street,
      suburbLine,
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
    const stateName = AU_STATE_NAMES[subregionId] || subregionId || 'Australia'
    const partA = randomDigits(3, randomFn)
    const partB = randomDigits(3, randomFn)
    const phone = `+61 ${prefix} ${partA} ${partB}`

    return {
      prefix: `0${prefix}`,
      callingCode: '+61',
      national: `0${prefix}${partA}${partB}`,
      phone,
      explanation: `Uses active Australian ACMA 04 mobile ranges accepted across ${stateName} sign-up forms.`
    }
  }
}
