import { joinNonEmpty } from '../services/formatters.js'
import { hasNonLatinScript, matchesKeywords, pick, pickLatinFirst, randomDigits, resolveDefaultStreet } from './helpers.js'
import { TW_FAMILY_NAMES, TW_GIVEN_NAMES } from './names/tw.js'

export const TW_AREAS = [
  { id: 'TAIPEI', label: 'Taipei / 台北' },
  { id: 'TAICHUNG', label: 'Taichung / 台中' },
  { id: 'TAINAN', label: 'Tainan / 台南' },
  { id: 'KAOHSIUNG', label: 'Kaohsiung / 高雄' }
]

const TW_ISO_ADMIN_EN = {
  'TW-TPE': 'Taipei',
  'TW-NWT': 'New Taipei',
  'TW-TXG': 'Taichung',
  'TW-TNN': 'Tainan',
  'TW-KHH': 'Kaohsiung'
}

export const region = {
  id: 'TW',
  label: 'Taiwan',
  nativeLabel: '台湾',
  shortLabel: 'Taiwan',
  flag: '🇹🇼',
  countryCode: 'tw',
  languageHeader: 'en',
  subregionLabel: 'Area',
  subregionLabelNative: '区域',
  adminLabel: 'County / City',
  adminLabelNative: '县市',
  postalLabel: 'Postal code',
  postalLabelNative: '邮编',
  subregions: TW_AREAS,
  keywords: {
    TAIPEI: ['taipei', 'tw-tpe', 'tw-nwt', '台北', 'taipei city', '臺北', 'xinyi', 'daan', "da'an", 'zhongshan', 'zhongzheng', 'songshan', 'wanhua', 'shilin', 'beitou', 'neihu'],
    TAICHUNG: ['taichung', 'tw-txg', '台中', '臺中', 'xitun', 'nantun', 'beitun'],
    TAINAN: ['tainan', 'tw-tnn', '台南', '臺南', 'anping', 'east district', 'west central district'],
    KAOHSIUNG: ['kaohsiung', 'tw-khh', '高雄', 'zuoying', 'sanmin', 'lingya', 'qianjin', 'gushan']
  },
  seeds: {
    TAIPEI: [
      { lat: 25.033, lng: 121.5654 },
      { lat: 25.0478, lng: 121.5319 },
      { lat: 25.0418, lng: 121.5445 },
      { lat: 25.0221, lng: 121.5487 },
      { lat: 25.0567, lng: 121.5234 },
      { lat: 25.0389, lng: 121.5512 },
      { lat: 25.0287, lng: 121.5678 },
      { lat: 25.0456, lng: 121.5412 },
      { lat: 25.0628, lng: 121.5332 },
      { lat: 25.0796, lng: 121.576 },
      { lat: 25.0169, lng: 121.5343 }
    ],
    TAICHUNG: [
      { lat: 24.1477, lng: 120.6736 },
      { lat: 24.1631, lng: 120.6476 },
      { lat: 24.1711, lng: 120.6424 },
      { lat: 24.1345, lng: 120.6892 },
      { lat: 24.1523, lng: 120.6587 },
      { lat: 24.1789, lng: 120.6345 },
      { lat: 24.138, lng: 120.6648 },
      { lat: 24.167, lng: 120.6836 },
      { lat: 24.1225, lng: 120.6713 },
      { lat: 24.1834, lng: 120.6168 }
    ],
    TAINAN: [
      { lat: 22.9999, lng: 120.227 },
      { lat: 22.9925, lng: 120.2059 },
      { lat: 22.9814, lng: 120.2187 },
      { lat: 23.0123, lng: 120.2156 },
      { lat: 22.9789, lng: 120.2345 },
      { lat: 22.9878, lng: 120.1923 },
      { lat: 23.0052, lng: 120.2016 },
      { lat: 22.9968, lng: 120.1815 },
      { lat: 23.0202, lng: 120.2286 },
      { lat: 22.9718, lng: 120.2122 }
    ],
    KAOHSIUNG: [
      { lat: 22.6273, lng: 120.3014 },
      { lat: 22.6871, lng: 120.3087 },
      { lat: 22.6309, lng: 120.3413 },
      { lat: 22.6412, lng: 120.3125 },
      { lat: 22.6234, lng: 120.2856 },
      { lat: 22.6789, lng: 120.2978 },
      { lat: 22.6157, lng: 120.3046 },
      { lat: 22.6562, lng: 120.3025 },
      { lat: 22.6407, lng: 120.2825 },
      { lat: 22.6684, lng: 120.3204 }
    ]
  },
  givenNames: TW_GIVEN_NAMES,
  familyNames: TW_FAMILY_NAMES,
  phonePrefixes: {
    TAIPEI: ['910', '912', '918', '920', '922', '928', '932', '935', '952', '958', '963', '972', '975', '988'],
    TAICHUNG: ['910', '912', '918', '920', '922', '928', '932', '935', '952', '958', '963', '972', '975', '988'],
    TAINAN: ['910', '912', '918', '920', '922', '928', '932', '935', '952', '958', '963', '972', '975', '988'],
    KAOHSIUNG: ['910', '912', '918', '920', '922', '928', '932', '935', '952', '958', '963', '972', '975', '988']
  },
  jitter: 0.015,
  timeoutMs: 25000,
  nameStyle: 'family-given',
  nativeJoiner: '',

  matchCountry (address) {
    return (address.country_code || '').toLowerCase() === this.countryCode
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
      address.city_district,
      address.suburb,
      address.hamlet
    )
  },

  resolveDistrict (address) {
    return pickLatinFirst(address.city_district, address.town, address.suburb, address.district)
  },

  resolveAdmin (address) {
    return pickLatinFirst(
      address.state,
      address.city,
      address.county,
      TW_ISO_ADMIN_EN[address['ISO3166-2-lvl4']]
    )
  },

  resolvePostalCode (address) {
    const text = String(address.postcode ?? '').trim()
    return text || 'N/A'
  },

  isValid ({ street, locality, district, admin, stage }) {
    return stage === 'relaxed'
      ? Boolean(admin && (district || locality) && street)
      : Boolean(admin && district && street)
  },

  format ({ street, district, admin, postalCode, country }) {
    const preview = joinNonEmpty([street, district, admin, country], ' ')
    if (!hasNonLatinScript(preview)) {
      const regionLine = joinNonEmpty([admin, postalCode !== 'N/A' ? postalCode : ''], ' ')
      return joinNonEmpty([
        street,
        district && district !== admin ? district : '',
        regionLine,
        country
      ])
    }

    return joinNonEmpty([postalCode !== 'N/A' ? postalCode : '', admin, district, street, country], ' ')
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
      return `${person.nativeFamily}${person.nativeGiven}`
    }

    return `${person.latinGiven} ${person.latinFamily}`
  },

  buildPhone (subregionId, randomFn) {
    const prefixes = this.phonePrefixes[subregionId] || Object.values(this.phonePrefixes).flat()
    const prefix = pick(prefixes, randomFn)
    const areaLabel = this.subregions.find(option => option.id === subregionId)?.label?.split('/')[0]?.trim() || subregionId
    const mid = randomDigits(3, randomFn)
    const tail = randomDigits(3, randomFn)
    const phone = `+886 ${prefix} ${mid} ${tail}`

    return {
      prefix: `0${prefix}`,
      callingCode: '+886',
      national: `0${prefix}${mid}${tail}`,
      phone,
      explanation: `Uses 10-digit Taiwan 09XX mobile numbers accepted across ${areaLabel} sign-up forms.`
    }
  }
}
