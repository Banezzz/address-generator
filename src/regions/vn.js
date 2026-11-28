import { joinNonEmpty } from '../services/formatters.js'
import { matchesKeywords, pick, pickLatinFirst, randomDigits, resolveDefaultStreet } from './helpers.js'
import { VN_FAMILY_NAMES, VN_GIVEN_NAMES } from './names/vn.js'

export const VN_AREAS = [
  { id: 'HCMC', label: 'Ho Chi Minh City / Thành phố Hồ Chí Minh' },
  { id: 'HANOI', label: 'Hanoi / Hà Nội' },
  { id: 'DANANG', label: 'Da Nang / Đà Nẵng' },
  { id: 'CANTHO', label: 'Can Tho / Cần Thơ' }
]

export const region = {
  id: 'VN',
  label: 'Vietnam',
  nativeLabel: '越南',
  shortLabel: 'Vietnam',
  flag: '🇻🇳',
  countryCode: 'vn',
  languageHeader: 'en',
  subregionLabel: 'Area',
  subregionLabelNative: '区域',
  adminLabel: 'Province / City',
  adminLabelNative: '省市',
  postalLabel: 'Postal code',
  postalLabelNative: '邮编',
  subregions: VN_AREAS,
  keywords: {
    HCMC: ['ho chi minh', 'ho chi minh city', 'vn-sg', 'thanh pho ho chi minh', 'sai gon', 'hồ chí minh', 'district 1', 'district 3', 'district 7', 'binh thanh', 'phu nhuan', 'tan binh'],
    HANOI: ['hanoi', 'ha noi', 'vn-hn', 'hà nội', 'hoan kiem', 'ba dinh', 'dong da', 'hai ba trung', 'cau giay', 'tay ho'],
    DANANG: ['da nang', 'vn-dn', 'đà nẵng', 'hai chau', 'thanh khe', 'son tra', 'ngu hanh son'],
    CANTHO: ['can tho', 'vn-ct', 'cần thơ', 'ninh kieu', 'binh thuy', 'cai rang']
  },
  seeds: {
    HCMC: [
      { lat: 10.7769, lng: 106.7009 },
      { lat: 10.7869, lng: 106.6991 },
      { lat: 10.7984, lng: 106.6881 },
      { lat: 10.7623, lng: 106.6812 },
      { lat: 10.7812, lng: 106.7123 },
      { lat: 10.7712, lng: 106.7289 },
      { lat: 10.7923, lng: 106.6589 },
      { lat: 10.7589, lng: 106.7123 },
      { lat: 10.8012, lng: 106.7115 },
      { lat: 10.7302, lng: 106.7219 },
      { lat: 10.7556, lng: 106.6654 }
    ],
    HANOI: [
      { lat: 21.0285, lng: 105.8542 },
      { lat: 21.0323, lng: 105.8484 },
      { lat: 21.0177, lng: 105.8365 },
      { lat: 21.0412, lng: 105.8623 },
      { lat: 21.0123, lng: 105.8289 },
      { lat: 21.0389, lng: 105.8412 },
      { lat: 21.0212, lng: 105.8712 },
      { lat: 21.0306, lng: 105.8168 },
      { lat: 21.0031, lng: 105.8201 },
      { lat: 21.0472, lng: 105.8342 }
    ],
    DANANG: [
      { lat: 16.0544, lng: 108.2022 },
      { lat: 16.0678, lng: 108.2208 },
      { lat: 16.0603, lng: 108.2244 },
      { lat: 16.0412, lng: 108.1912 },
      { lat: 16.0789, lng: 108.2089 },
      { lat: 16.0523, lng: 108.2389 },
      { lat: 16.0688, lng: 108.2412 },
      { lat: 16.0472, lng: 108.2156 },
      { lat: 16.0742, lng: 108.1795 },
      { lat: 16.0315, lng: 108.2238 }
    ],
    CANTHO: [
      { lat: 10.0452, lng: 105.7469 },
      { lat: 10.0341, lng: 105.7845 },
      { lat: 10.0281, lng: 105.7682 },
      { lat: 10.0512, lng: 105.7289 },
      { lat: 10.0212, lng: 105.7612 },
      { lat: 10.0389, lng: 105.7989 },
      { lat: 10.0305, lng: 105.7791 },
      { lat: 10.0485, lng: 105.7662 },
      { lat: 10.0175, lng: 105.7484 },
      { lat: 10.0588, lng: 105.7524 }
    ]
  },
  givenNames: VN_GIVEN_NAMES,
  familyNames: VN_FAMILY_NAMES,
  phonePrefixes: {
    HCMC: ['32', '33', '35', '36', '38', '39', '70', '77', '79', '81', '83', '85', '90', '91', '93', '96', '97', '98'],
    HANOI: ['32', '33', '35', '36', '38', '39', '70', '77', '79', '81', '83', '85', '90', '91', '93', '96', '97', '98'],
    DANANG: ['32', '33', '35', '36', '38', '39', '70', '77', '79', '81', '83', '85', '90', '91', '93', '96', '97', '98'],
    CANTHO: ['32', '33', '35', '36', '38', '39', '70', '77', '79', '81', '83', '85', '90', '91', '93', '96', '97', '98']
  },
  jitter: 0.018,
  timeoutMs: 25000,
  nameStyle: 'family-given',
  nativeJoiner: ' ',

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
    return pickLatinFirst(address.city_district, address.suburb, address.quarter, address.county)
  },

  resolveAdmin (address) {
    return pickLatinFirst(address.state, address.city, address.province)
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

  format ({ street, locality, district, admin, postalCode, country }) {
    return joinNonEmpty([street, district, locality, admin, postalCode !== 'N/A' ? postalCode : '', country], ', ')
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
      return `${person.nativeFamily} ${person.nativeGiven}`.trim()
    }

    return `${person.latinGiven} ${person.latinFamily}`
  },

  buildPhone (subregionId, randomFn) {
    const prefixes = this.phonePrefixes[subregionId] || Object.values(this.phonePrefixes).flat()
    const prefix = pick(prefixes, randomFn)
    const areaLabel = this.subregions.find(option => option.id === subregionId)?.label?.split('/')[0]?.trim() || subregionId
    const mid = randomDigits(3, randomFn)
    const tail = randomDigits(4, randomFn)
    const phone = `+84 ${prefix} ${mid} ${tail}`

    return {
      prefix: `0${prefix}`,
      callingCode: '+84',
      national: `0${prefix}${mid}${tail}`,
      phone,
      explanation: `Uses 10-digit Vietnamese mobile prefixes (03X/07X/08X/09X) accepted across ${areaLabel} sign-up forms.`
    }
  }
}
