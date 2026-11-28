import { getShortLabel, joinNonEmpty } from '../services/formatters.js'
import { amenityName, matchCountryCode, matchesKeywords, pick, pickLatinFirst, randomDigits, resolveDefaultStreet } from './helpers.js'

export const HK_ZONES = [
  { id: 'HKI', label: 'Hong Kong Island / 香港島' },
  { id: 'KLN', label: 'Kowloon / 九龍' },
  { id: 'NT', label: 'New Territories / 新界' }
]

const KEYWORDS = {
  HKI: ['hong kong island', '香港島', '香港岛', 'central', 'central and western', 'sheung wan', 'sai ying pun', 'kennedy town', 'admiralty', '中環', '中环', 'wan chai', 'wan chai district', '灣仔', '湾仔', 'causeway bay', 'tin hau', 'fortress hill', 'happy valley', '銅鑼灣', '铜锣湾', 'north point', '北角', 'quarry bay', 'tai koo', 'sai wan ho', 'shau kei wan', 'chai wan', '鰂魚涌', '鲗鱼涌', 'eastern district', '東區', '东区', 'aberdeen', 'ap lei chau', '香港仔', 'southern district', '南區', '南区', 'stanley', '赤柱', '中西區', '中西区'],
  KLN: ['kowloon', '九龍', '九龙', 'yau tsim mong', '油尖旺', 'tsim sha tsui', 'jordan', 'yau ma tei', '尖沙咀', 'mong kok', 'prince edward', '旺角', 'sham shui po', 'cheung sha wan', 'lai chi kok', '深水埗', 'kowloon city', 'kowloon tong', 'ho man tin', 'to kwa wan', '九龍城', 'hung hom', '紅磡', '红磡', 'kwun tong', 'kwun tong district', 'ngau tau kok', 'lam tin', '觀塘', '观塘', 'wong tai sin', 'san po kong', 'diamond hill', '黃大仙', '黄大仙', 'kowloon bay', '九龍灣', '九龙湾'],
  NT: ['new territories', '新界', 'sha tin', 'sha tin district', 'tai wai', 'fo tan', 'ma on shan', '沙田', 'tsuen wan', 'tsuen wan district', 'kwai chung', 'kwai fong', 'tsing yi', '荃灣', '荃湾', 'tuen mun', 'tuen mun district', '屯門', '屯门', 'yuen long', 'yuen long district', 'tin shui wai', '元朗', 'tai po', 'tai po district', '大埔', 'sai kung', 'sai kung district', 'tseung kwan o', '西貢', '西贡', 'fanling', 'north district', '粉嶺', '粉岭', 'sheung shui', '上水', 'tung chung', '東涌', '东涌', 'lantau', '大嶼山', '大屿山', 'islands district', '離島', '离岛']
}

export const region = {
  id: 'HK',
  label: 'Hong Kong',
  nativeLabel: '香港',
  shortLabel: 'Hong Kong',
  flag: '🇭🇰',
  countryCode: 'hk',
  languageHeader: 'en',
  subregionLabel: 'Zone',
  subregionLabelNative: '区域',
  adminLabel: 'Zone',
  adminLabelNative: '区域',
  postalLabel: 'Postal code',
  postalLabelNative: '邮编',
  subregions: HK_ZONES,
  keywords: KEYWORDS,
  seeds: {
    HKI: [
      { lat: 22.2819, lng: 114.1586 },
      { lat: 22.2783, lng: 114.1747 },
      { lat: 22.2798, lng: 114.1839 },
      { lat: 22.2772, lng: 114.1717 },
      { lat: 22.2839, lng: 114.1548 },
      { lat: 22.2871, lng: 114.1912 },
      { lat: 22.2908, lng: 114.2003 },
      { lat: 22.2856, lng: 114.2124 },
      { lat: 22.2788, lng: 114.2286 },
      { lat: 22.2642, lng: 114.2361 },
      { lat: 22.2704, lng: 114.1835 },
      { lat: 22.248, lng: 114.1595 },
      { lat: 22.2488, lng: 114.1541 },
      { lat: 22.2862, lng: 114.1494 }
    ],
    KLN: [
      { lat: 22.2963, lng: 114.1722 },
      { lat: 22.3052, lng: 114.1717 },
      { lat: 22.313, lng: 114.1707 },
      { lat: 22.3186, lng: 114.1684 },
      { lat: 22.3247, lng: 114.1684 },
      { lat: 22.3307, lng: 114.1623 },
      { lat: 22.3369, lng: 114.1946 },
      { lat: 22.3422, lng: 114.1957 },
      { lat: 22.3292, lng: 114.1897 },
      { lat: 22.3236, lng: 114.1887 },
      { lat: 22.308, lng: 114.1846 },
      { lat: 22.3232, lng: 114.2099 },
      { lat: 22.3122, lng: 114.2256 },
      { lat: 22.308, lng: 114.2242 }
    ],
    NT: [
      { lat: 22.3833, lng: 114.188 },
      { lat: 22.3731, lng: 114.1785 },
      { lat: 22.4244, lng: 114.2314 },
      { lat: 22.3712, lng: 114.1131 },
      { lat: 22.3574, lng: 114.1277 },
      { lat: 22.3949, lng: 113.9731 },
      { lat: 22.4445, lng: 114.0222 },
      { lat: 22.4572, lng: 114.0012 },
      { lat: 22.4467, lng: 114.1694 },
      { lat: 22.4523, lng: 114.1645 },
      { lat: 22.4919, lng: 114.1388 },
      { lat: 22.5037, lng: 114.1287 },
      { lat: 22.382, lng: 114.2704 },
      { lat: 22.2879, lng: 113.9441 }
    ]
  },
  givenNames: [
    { native: '嘉欣', latin: 'Carmen', gender: 'Female' },
    { native: '詠恩', latin: 'Eunice', gender: 'Female' },
    { native: '芷晴', latin: 'Chloe', gender: 'Female' },
    { native: '凱晴', latin: 'Krystal', gender: 'Female' },
    { native: '樂瑤', latin: 'Natalie', gender: 'Female' },
    { native: '詩雅', latin: 'Vivian', gender: 'Female' },
    { native: '曉嵐', latin: 'Tiffany', gender: 'Female' },
    { native: '思穎', latin: 'Wing', gender: 'Female' },
    { native: '心悠', latin: 'Hayley', gender: 'Female' },
    { native: '悅澄', latin: 'Serena', gender: 'Female' },
    { native: '穎琳', latin: 'Cherry', gender: 'Female' },
    { native: '家寶', latin: 'Bobo', gender: 'Female' },
    { native: '敏儀', latin: 'Mandy', gender: 'Female' },
    { native: '靜雯', latin: 'Fiona', gender: 'Female' },
    { native: '雅婷', latin: 'Athena', gender: 'Female' },
    { native: '可兒', latin: 'Joey', gender: 'Female' },
    { native: '佩珊', latin: 'Sandy', gender: 'Female' },
    { native: '卓盈', latin: 'Yuki', gender: 'Female' },
    { native: '雪瑩', latin: 'Shirley', gender: 'Female' },
    { native: '韻詩', latin: 'Denise', gender: 'Female' },
    { native: '嘉敏', latin: 'Carman', gender: 'Female' },
    { native: '晞彤', latin: 'Hailey', gender: 'Female' },
    { native: '語嫣', latin: 'Clara', gender: 'Female' },
    { native: '紫晴', latin: 'Ashley', gender: 'Female' },
    { native: '子軒', latin: 'Ryan', gender: 'Male' },
    { native: '俊熙', latin: 'Jason', gender: 'Male' },
    { native: '朗然', latin: 'Anson', gender: 'Male' },
    { native: '卓謙', latin: 'Marcus', gender: 'Male' },
    { native: '梓朗', latin: 'Adrian', gender: 'Male' },
    { native: '駿軒', latin: 'Kelvin', gender: 'Male' },
    { native: '浩然', latin: 'Howard', gender: 'Male' },
    { native: '柏希', latin: 'Terence', gender: 'Male' },
    { native: '宇軒', latin: 'Nathan', gender: 'Male' },
    { native: '彥廷', latin: 'Kenneth', gender: 'Male' },
    { native: '家豪', latin: 'Gary', gender: 'Male' },
    { native: '文傑', latin: 'Raymond', gender: 'Male' },
    { native: '志明', latin: 'Jimmy', gender: 'Male' },
    { native: '嘉誠', latin: 'Simon', gender: 'Male' },
    { native: '啟聰', latin: 'Vincent', gender: 'Male' },
    { native: '承恩', latin: 'Ian', gender: 'Male' },
    { native: '奕朗', latin: 'Lucas', gender: 'Male' },
    { native: '景滔', latin: 'Kevin', gender: 'Male' },
    { native: '天樂', latin: 'Louis', gender: 'Male' },
    { native: '澤鋒', latin: 'Nicholas', gender: 'Male' },
    { native: '逸朗', latin: 'Justin', gender: 'Male' },
    { native: '駿傑', latin: 'Eric', gender: 'Male' },
    { native: '梓豪', latin: 'Matthew', gender: 'Male' },
    { native: '冠傑', latin: 'Alvin', gender: 'Male' }
  ],
  familyNames: [
    { native: '陳', latin: 'Chan' },
    { native: '黃', latin: 'Wong' },
    { native: '李', latin: 'Lee' },
    { native: '林', latin: 'Lam' },
    { native: '張', latin: 'Cheung' },
    { native: '梁', latin: 'Leung' },
    { native: '吳', latin: 'Ng' },
    { native: '劉', latin: 'Lau' },
    { native: '周', latin: 'Chow' },
    { native: '鄭', latin: 'Cheng' },
    { native: '何', latin: 'Ho' },
    { native: '郭', latin: 'Kwok' },
    { native: '羅', latin: 'Law' },
    { native: '許', latin: 'Hui' },
    { native: '楊', latin: 'Yeung' },
    { native: '馬', latin: 'Ma' },
    { native: '馮', latin: 'Fung' },
    { native: '朱', latin: 'Chu' },
    { native: '胡', latin: 'Wu' },
    { native: '蔡', latin: 'Choi' },
    { native: '徐', latin: 'Tsui' },
    { native: '潘', latin: 'Poon' },
    { native: '蘇', latin: 'So' },
    { native: '鍾', latin: 'Chung' },
    { native: '鄧', latin: 'Tang' },
    { native: '曾', latin: 'Tsang' },
    { native: '盧', latin: 'Lo' },
    { native: '譚', latin: 'Tam' },
    { native: '謝', latin: 'Tse' },
    { native: '余', latin: 'Yu' },
    { native: '袁', latin: 'Yuen' },
    { native: '賴', latin: 'Lai' },
    { native: '葉', latin: 'Ip' },
    { native: '蕭', latin: 'Siu' },
    { native: '關', latin: 'Kwan' },
    { native: '高', latin: 'Ko' },
    { native: '彭', latin: 'Pang' },
    { native: '莫', latin: 'Mok' },
    { native: '方', latin: 'Fong' },
    { native: '孫', latin: 'Suen' },
    { native: '杜', latin: 'To' },
    { native: '麥', latin: 'Mak' },
    { native: '邱', latin: 'Yau' },
    { native: '區', latin: 'Au' },
    { native: '廖', latin: 'Liu' },
    { native: '沈', latin: 'Sham' },
    { native: '陸', latin: 'Luk' },
    { native: '程', latin: 'Ching' }
  ],
  phonePrefixes: {
    HKI: ['5', '6', '9'],
    KLN: ['5', '6', '9'],
    NT: ['5', '6', '9']
  },
  jitter: 0.006,
  timeoutMs: 32000,
  nameStyle: 'family-given',
  nativeJoiner: '',

  matchCountry (address) {
    if (matchCountryCode(address, this.countryCode)) {
      return true
    }

    const haystack = [
      address.country,
      address.region,
      address.state,
      address.city,
      address.city_district
    ].join(' ').toLowerCase()

    return matchCountryCode(address, this.countryCode, ['cn']) &&
      (haystack.includes('hong kong') || haystack.includes('香港'))
  },

  matchesSubregion (subregionId, address, data) {
    return matchesKeywords(this.keywords[subregionId], address, data)
  },

  resolveStreet (address, stage, data = {}) {
    return resolveDefaultStreet(address, stage, { allowAmenityInStrict: true, data }) ||
      pickLatinFirst(data.namedetails?.['name:en'], data.name, data.namedetails?.name)
  },

  resolveLocality (address) {
    return pickLatinFirst(address.suburb, address.city_district, address.neighbourhood, address.town, address.city)
  },

  resolveDistrict (address) {
    return pickLatinFirst(address.city_district, address.suburb, address.borough, address.neighbourhood, address.state_district)
  },

  resolveAdmin (address, subregionId = '') {
    const option = this.subregions.find(item => item.id === subregionId)
    return getShortLabel(option?.label) || 'Hong Kong'
  },

  resolvePostalCode () {
    return 'N/A'
  },

  isValid ({ street, locality, district, admin, address, stage }) {
    return stage === 'relaxed'
      ? Boolean(street && (district || locality || admin))
      : Boolean((street || amenityName(address)) && (district || locality || admin))
  },

  format ({ street, locality, district, admin, country, subregionLabel }) {
    const area = admin || subregionLabel
    const filteredArea = area && String(area).toLowerCase() !== String(country || '').toLowerCase() ? area : ''
    const areaOrLocality = (district || locality || '')
    const filteredLocal = areaOrLocality && String(areaOrLocality).toLowerCase() !== String(country || '').toLowerCase() ? areaOrLocality : ''
    return joinNonEmpty([street, filteredLocal, filteredArea !== filteredLocal ? filteredArea : '', country])
  },

  getSeedCoordinates (subregionId, scope = 'subregion') {
    if (scope === 'region') {
      return Object.values(this.seeds).flat()
    }

    return this.seeds[subregionId] || Object.values(this.seeds).flat()
  },

  getSeedScopes (stage, retry) {
    if (stage === 'relaxed' && retry === 2) {
      return ['subregion', 'region']
    }

    return ['subregion']
  },

  shouldCycleSeeds () {
    return true
  },

  getJitter (scope, stage) {
    if (scope === 'region') {
      return 0.006
    }

    return stage === 'strict' ? 0.0045 : 0.007
  },

  preferExactSeed ({ scope, stage, retry, attempt, seedCount }) {
    return scope === 'subregion' && stage === 'relaxed' && retry >= 1 && attempt < seedCount
  },

  buildFullName (person, native) {
    if (native) {
      return `${person.nativeFamily}${person.nativeGiven}`
    }

    return `${person.latinGiven} ${person.latinFamily}`
  },

  buildPhone (subregionId) {
    const prefixes = this.phonePrefixes[subregionId] || Object.values(this.phonePrefixes).flat()
    const prefix = pick(prefixes)
    const areaLabel = this.subregions.find(option => option.id === subregionId)?.label?.split('/')[0]?.trim() || subregionId
    const part1 = `${prefix}${randomDigits(3)}`
    const part2 = randomDigits(4)
    const phone = `+852 ${part1} ${part2}`

    return {
      prefix,
      callingCode: '+852',
      national: `${part1}${part2}`,
      phone,
      explanation: `Do the phone numbers match the region? Yes. We choose prefixes from ${areaLabel} so phone numbers look authentic in sign-up forms.`
    }
  }
}
