import { joinNonEmpty, pickFirst, randomIndex } from '../services/formatters.js'
import { hasNonLatinScript, matchesKeywords, pick, pickLatinFirst, randomDigits, resolveDefaultStreet } from './helpers.js'
import { JP_FAMILY_NAMES, JP_GIVEN_NAMES } from './names/jp.js'

export const JP_AREAS = [
  { id: 'TOKYO', label: 'Tokyo / 東京' },
  { id: 'OSAKA', label: 'Osaka / 大阪' },
  { id: 'YOKOHAMA', label: 'Yokohama / 横浜' },
  { id: 'FUKUOKA', label: 'Fukuoka / 福岡' }
]

const JP_ISO_ADMIN_EN = {
  'JP-13': 'Tokyo',
  'JP-27': 'Osaka',
  'JP-14': 'Kanagawa',
  'JP-40': 'Fukuoka'
}

const JP_ISO_ADMIN_JA = {
  'JP-13': '東京都',
  'JP-27': '大阪府',
  'JP-14': '神奈川県',
  'JP-40': '福岡県'
}

export const region = {
  id: 'JP',
  label: 'Japan',
  nativeLabel: '日本',
  shortLabel: 'Japan',
  flag: '🇯🇵',
  countryCode: 'jp',
  languageHeader: 'en',
  subregionLabel: 'Area',
  subregionLabelNative: '区域',
  adminLabel: 'Prefecture',
  adminLabelNative: '都道府县',
  postalLabel: 'Postal code',
  postalLabelNative: '邮编',
  subregions: JP_AREAS,
  keywords: {
    TOKYO: ['tokyo', 'jp-13', '東京都', 'shibuya', 'shinjuku', 'chiyoda', 'minato', 'chuo', 'taito', 'toshima', 'meguro', 'setagaya', 'nakano', 'shinagawa', 'bunkyo'],
    OSAKA: ['osaka', 'jp-27', '大阪', '大阪府', 'kita', 'naniwa', 'chuo ward', 'tennoji', 'abeno', 'suminoe'],
    YOKOHAMA: ['yokohama', 'jp-14', '横浜', 'kanagawa', 'nishi ward', 'naka ward', 'kohoku', 'aoba', 'totsuka', 'konan'],
    FUKUOKA: ['fukuoka', 'jp-40', '福岡', 'hakata', 'tenjin', 'chuo ward', 'sawara', 'higashi', 'minami']
  },
  seeds: {
    TOKYO: [
      { lat: 35.6595, lng: 139.7005 },
      { lat: 35.6938, lng: 139.7034 },
      { lat: 35.6717, lng: 139.765 },
      { lat: 35.6814, lng: 139.7654 },
      { lat: 35.7012, lng: 139.6842 },
      { lat: 35.6587, lng: 139.7415 },
      { lat: 35.7295, lng: 139.7109 },
      { lat: 35.7101, lng: 139.7768 },
      { lat: 35.6467, lng: 139.7101 },
      { lat: 35.6284, lng: 139.7388 },
      { lat: 35.6984, lng: 139.7731 }
    ],
    OSAKA: [
      { lat: 34.7025, lng: 135.4959 },
      { lat: 34.6687, lng: 135.5019 },
      { lat: 34.6937, lng: 135.5023 },
      { lat: 34.6814, lng: 135.4887 },
      { lat: 34.7123, lng: 135.4934 },
      { lat: 34.647, lng: 135.5142 },
      { lat: 34.6754, lng: 135.5008 },
      { lat: 34.6873, lng: 135.5259 },
      { lat: 34.7055, lng: 135.5122 },
      { lat: 34.6624, lng: 135.5082 }
    ],
    YOKOHAMA: [
      { lat: 35.4662, lng: 139.6227 },
      { lat: 35.4437, lng: 139.638 },
      { lat: 35.454, lng: 139.6316 },
      { lat: 35.4789, lng: 139.6145 },
      { lat: 35.4321, lng: 139.6489 },
      { lat: 35.4514, lng: 139.6152 },
      { lat: 35.5085, lng: 139.6176 },
      { lat: 35.4094, lng: 139.5964 },
      { lat: 35.4774, lng: 139.6326 },
      { lat: 35.4419, lng: 139.6503 }
    ],
    FUKUOKA: [
      { lat: 33.5892, lng: 130.4017 },
      { lat: 33.5931, lng: 130.4205 },
      { lat: 33.5795, lng: 130.3831 },
      { lat: 33.6012, lng: 130.3923 },
      { lat: 33.5687, lng: 130.4156 },
      { lat: 33.5841, lng: 130.3516 },
      { lat: 33.6068, lng: 130.4182 },
      { lat: 33.5754, lng: 130.4012 },
      { lat: 33.5919, lng: 130.3965 },
      { lat: 33.5612, lng: 130.4254 }
    ]
  },
  givenNames: JP_GIVEN_NAMES,
  familyNames: JP_FAMILY_NAMES,
  phonePrefixes: {
    TOKYO: ['70', '80', '90'],
    OSAKA: ['70', '80', '90'],
    YOKOHAMA: ['70', '80', '90'],
    FUKUOKA: ['70', '80', '90']
  },
  jitter: 0.015,
  timeoutMs: 15000,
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
    return pickLatinFirst(address.city, address.town, address.village, address.county, address.city_district)
  },

  resolveDistrict (address) {
    return pickLatinFirst(address.city_district, address.suburb, address.quarter, address.neighbourhood)
  },

  resolveAdmin (address) {
    const isoMap = hasNonLatinScript(pickFirst(address.country, address.city, address.road))
      ? JP_ISO_ADMIN_JA
      : JP_ISO_ADMIN_EN
    return pickLatinFirst(
      address.state,
      address.province,
      address.region,
      isoMap[address['ISO3166-2-lvl4']]
    )
  },

  resolvePostalCode (address) {
    const text = String(address.postcode ?? '').trim()
    return text || 'N/A'
  },

  isValid ({ street, locality, district, admin, postal, stage }) {
    return stage === 'relaxed'
      ? Boolean(admin && (locality || district) && street)
      : Boolean(admin && locality && (street || district) && postal !== 'N/A')
  },

  format ({ street, locality, district, admin, postalCode, country }) {
    const preview = joinNonEmpty([street, locality, district, admin, country], ' ')
    if (!hasNonLatinScript(preview)) {
      const regionLine = joinNonEmpty([admin, postalCode !== 'N/A' ? postalCode : ''], ' ')
      return joinNonEmpty([
        street,
        district && district !== locality ? district : '',
        locality && locality !== admin ? locality : '',
        regionLine,
        country
      ])
    }

    return joinNonEmpty([postalCode !== 'N/A' ? `〒${postalCode}` : '', admin, locality, district, street, country], ' ')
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
    const prefixes = this.phonePrefixes[subregionId] || ['70', '80', '90']
    const prefix = pick(prefixes, randomFn)
    const areaLabel = this.subregions.find(option => option.id === subregionId)?.label?.split('/')[0]?.trim() || subregionId
    const mid = `${1 + randomIndex(9, randomFn)}${randomDigits(3, randomFn)}`
    const tail = randomDigits(4, randomFn)
    const phone = `+81 ${prefix}-${mid}-${tail}`

    return {
      prefix: `0${prefix}`,
      callingCode: '+81',
      national: `0${prefix}${mid}${tail}`,
      phone,
      explanation: `Uses 11-digit Japanese mobile prefixes (070/080/090) suitable for ${areaLabel} sign-up forms.`
    }
  }
}
