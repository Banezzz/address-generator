import { joinNonEmpty } from '../services/formatters.js'
import { matchCountryCode, matchesKeywords, pick, pickLatinFirst, randomDigits, resolveDefaultStreet } from './helpers.js'
import { NG_FAMILY_NAMES, NG_GIVEN_NAMES } from './names/ng.js'

export const NG_AREAS = [
  { id: 'LAGOS', label: 'Lagos' },
  { id: 'ABUJA', label: 'Abuja (FCT)' },
  { id: 'PORT_HARCOURT', label: 'Port Harcourt' },
  { id: 'IBADAN', label: 'Ibadan' }
]

const NG_DEFAULT_ADMIN = {
  LAGOS: 'Lagos State',
  ABUJA: 'Federal Capital Territory',
  PORT_HARCOURT: 'Rivers State',
  IBADAN: 'Oyo State'
}

const NG_FALLBACK_POSTCODES = {
  LAGOS: '101241',
  ABUJA: '900211',
  PORT_HARCOURT: '500272',
  IBADAN: '200211'
}

export const region = {
  id: 'NG',
  label: 'Nigeria',
  nativeLabel: '尼日利亚',
  shortLabel: 'Nigeria',
  flag: '🇳🇬',
  countryCode: 'ng',
  languageHeader: 'en-NG,en;q=0.9',
  subregionLabel: 'City',
  subregionLabelNative: '城市',
  adminLabel: 'State',
  adminLabelNative: '州',
  postalLabel: 'Postal code',
  postalLabelNative: '邮编',
  subregions: NG_AREAS,
  keywords: {
    LAGOS: ['lagos', 'ng-la', 'ikeja', 'victoria island', 'ikoyi', 'lekki', 'surulere', 'yaba', 'maryland', 'gbagada', 'eti osa', 'magodo'],
    ABUJA: ['abuja', 'federal capital territory', 'ng-fc', 'wuse', 'maitama', 'garki', 'asokoro', 'jabi', 'utako', 'gwarinpa', 'mabushi'],
    PORT_HARCOURT: ['port harcourt', 'rivers', 'ng-ri', 'trans amadi', 'rumuola', 'rumumasi', 'eliozu', 'woji', 'obio akpor'],
    IBADAN: ['ibadan', 'oyo', 'ng-oy', 'bodija', 'jericho', 'agodi', 'mokola', 'oluyole', 'iyaganku', 'dugbe', 'akobo']
  },
  seeds: {
    LAGOS: [
      { lat: 6.4281, lng: 3.4219 },
      { lat: 6.4549, lng: 3.4346 },
      { lat: 6.5818, lng: 3.3568 },
      { lat: 6.4986, lng: 3.3542 },
      { lat: 6.5095, lng: 3.3711 },
      { lat: 6.4478, lng: 3.4723 },
      { lat: 6.5714, lng: 3.3678 },
      { lat: 6.5538, lng: 3.3868 },
      { lat: 6.6184, lng: 3.3762 },
      { lat: 6.5746, lng: 3.3942 }
    ],
    ABUJA: [
      { lat: 9.0765, lng: 7.4764 },
      { lat: 9.0882, lng: 7.4934 },
      { lat: 9.0348, lng: 7.4862 },
      { lat: 9.0468, lng: 7.5218 },
      { lat: 9.0684, lng: 7.4246 },
      { lat: 9.0662, lng: 7.4428 },
      { lat: 9.1086, lng: 7.4042 },
      { lat: 9.0824, lng: 7.4486 },
      { lat: 9.0546, lng: 7.4462 },
      { lat: 9.0984, lng: 7.4628 }
    ],
    PORT_HARCOURT: [
      { lat: 4.8242, lng: 6.9968 },
      { lat: 4.7836, lng: 7.0084 },
      { lat: 4.8016, lng: 7.0018 },
      { lat: 4.8156, lng: 7.0342 },
      { lat: 4.8324, lng: 7.0048 },
      { lat: 4.8368, lng: 7.0286 },
      { lat: 4.8684, lng: 7.0182 },
      { lat: 4.8412, lng: 6.9768 },
      { lat: 4.8286, lng: 7.0548 },
      { lat: 4.7968, lng: 7.0412 }
    ],
    IBADAN: [
      { lat: 7.4218, lng: 3.9064 },
      { lat: 7.3624, lng: 3.8648 },
      { lat: 7.3948, lng: 3.8762 },
      { lat: 7.4036, lng: 3.9142 },
      { lat: 7.4052, lng: 3.8896 },
      { lat: 7.3812, lng: 3.8816 },
      { lat: 7.3458, lng: 3.8784 },
      { lat: 7.4326, lng: 3.8968 },
      { lat: 7.4348, lng: 3.9462 },
      { lat: 7.3892, lng: 3.8796 }
    ]
  },
  givenNames: NG_GIVEN_NAMES,
  familyNames: NG_FAMILY_NAMES,
  phonePrefixes: ['803', '805', '806', '807', '809', '810', '813', '814', '816', '903', '906'],
  jitter: 0.016,
  timeoutMs: 22000,
  nameStyle: 'western',
  nativeJoiner: ' ',

  matchCountry (address) {
    return matchCountryCode(address, this.countryCode)
  },

  matchesSubregion (subregionId, address, data) {
    return matchesKeywords(this.keywords[subregionId], address, data)
  },

  resolveStreet (address, stage, data = {}) {
    return resolveDefaultStreet(address, stage, { allowAmenityInStrict: true, data })
  },

  resolveLocality (address) {
    return pickLatinFirst(
      address.city,
      address.town,
      address.county,
      address.municipality,
      address.suburb
    )
  },

  resolveDistrict (address) {
    return pickLatinFirst(
      address.suburb,
      address.neighbourhood,
      address.city_district,
      address.quarter
    )
  },

  resolveAdmin (address, subregionId = '') {
    return pickLatinFirst(
      address.state,
      NG_DEFAULT_ADMIN[subregionId]
    )
  },

  resolvePostalCode (address, subregionId = '') {
    const text = String(address.postcode ?? '').trim()
    return text || NG_FALLBACK_POSTCODES[subregionId] || '101241'
  },

  isValid ({ street, locality, district, admin, postal, stage }) {
    return stage === 'relaxed'
      ? Boolean(admin && (locality || district) && street)
      : Boolean(admin && (locality || district) && street && postal !== 'N/A')
  },

  format ({ street, locality, district, admin, postalCode, country }) {
    const cityLine = locality || district
    const adminLine = joinNonEmpty([admin, postalCode !== 'N/A' ? postalCode : ''], ' ')
    return joinNonEmpty([
      street,
      district && district !== cityLine ? district : '',
      cityLine && cityLine !== admin ? cityLine : '',
      adminLine,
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
    const areaLabel = this.subregions.find(option => option.id === subregionId)?.label || subregionId || 'Nigeria'
    const partA = randomDigits(3, randomFn)
    const partB = randomDigits(4, randomFn)
    const phone = `+234 ${prefix} ${partA} ${partB}`

    return {
      prefix: `0${prefix}`,
      callingCode: '+234',
      national: `0${prefix}${partA}${partB}`,
      phone,
      explanation: `Uses valid Nigerian NCC 080x/081x/090x mobile ranges for ${areaLabel}.`
    }
  }
}
