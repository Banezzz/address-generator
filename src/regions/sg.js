import { getShortLabel, joinNonEmpty } from '../services/formatters.js'
import { matchesKeywords, pick, pickLatinFirst, randomDigits, resolveDefaultStreet } from './helpers.js'

export const SG_AREAS = [
  { id: 'CENTRAL', label: 'Central Area / 中央區' },
  { id: 'QUEENSTOWN', label: 'Queenstown / 女皇鎮' },
  { id: 'JURONG_EAST', label: 'Jurong East / 裕廊東' },
  { id: 'TAMPINES', label: 'Tampines / 淡濱尼' }
]

export const region = {
  id: 'SG',
  label: 'Singapore',
  nativeLabel: '新加坡',
  shortLabel: 'Singapore',
  flag: '🇸🇬',
  countryCode: 'sg',
  languageHeader: 'en',
  subregionLabel: 'Area',
  subregionLabelNative: '区域',
  adminLabel: 'Area',
  adminLabelNative: '区域',
  postalLabel: 'Postal code',
  postalLabelNative: '邮编',
  subregions: SG_AREAS,
  keywords: {
    CENTRAL: ['downtown core', 'singapore river', 'orchard', 'museum', 'river valley', 'rochor', 'outram', 'marina centre', 'marina south', 'cbd', 'clarke quay', 'boat quay', 'raffles place', 'central area', 'central region', 'downtown', 'newton', 'novena', 'tanglin', 'kallang', 'bukit merah', 'bugis', 'chinatown', 'tanjong pagar', 'dhoby ghaut', 'bras basah', '市中心', '市政区'],
    QUEENSTOWN: ['queenstown', 'commonwealth', 'redhill', 'buona vista', 'one-north', 'holland village', 'dawson', 'dover', 'kent ridge', 'alexandra'],
    JURONG_EAST: ['jurong east', 'jurong', 'yuhua', 'teban gardens', 'international business park', 'toh guan', 'clementi', 'west region'],
    TAMPINES: ['tampines', 'simei', 'tampines west', 'tampines east', 'pasir ris', 'changi', 'east region']
  },
  seeds: {
    CENTRAL: [
      { lat: 1.2857, lng: 103.8516 },
      { lat: 1.2966, lng: 103.8501 },
      { lat: 1.3048, lng: 103.8318 },
      { lat: 1.2827, lng: 103.8436 },
      { lat: 1.2999, lng: 103.8385 },
      { lat: 1.2914, lng: 103.8589 },
      { lat: 1.2799, lng: 103.8489 },
      { lat: 1.3025, lng: 103.8548 },
      { lat: 1.2932, lng: 103.8442 },
      { lat: 1.2889, lng: 103.8473 },
      { lat: 1.3081, lng: 103.8492 }
    ],
    QUEENSTOWN: [
      { lat: 1.2942, lng: 103.7869 },
      { lat: 1.3067, lng: 103.7984 },
      { lat: 1.2893, lng: 103.803 },
      { lat: 1.3012, lng: 103.7921 },
      { lat: 1.2956, lng: 103.8114 },
      { lat: 1.2834, lng: 103.7956 },
      { lat: 1.3106, lng: 103.796 },
      { lat: 1.2974, lng: 103.8021 },
      { lat: 1.2907, lng: 103.7824 },
      { lat: 1.3038, lng: 103.7878 }
    ],
    JURONG_EAST: [
      { lat: 1.3331, lng: 103.7422 },
      { lat: 1.3269, lng: 103.7388 },
      { lat: 1.3398, lng: 103.7392 },
      { lat: 1.3412, lng: 103.7314 },
      { lat: 1.3288, lng: 103.7256 },
      { lat: 1.3358, lng: 103.7456 },
      { lat: 1.3438, lng: 103.7365 },
      { lat: 1.3315, lng: 103.7341 },
      { lat: 1.3372, lng: 103.7294 },
      { lat: 1.3248, lng: 103.7429 }
    ],
    TAMPINES: [
      { lat: 1.3521, lng: 103.9448 },
      { lat: 1.3483, lng: 103.9385 },
      { lat: 1.3576, lng: 103.9455 },
      { lat: 1.3612, lng: 103.9512 },
      { lat: 1.3445, lng: 103.9328 },
      { lat: 1.3534, lng: 103.9589 },
      { lat: 1.3552, lng: 103.9348 },
      { lat: 1.3496, lng: 103.9522 },
      { lat: 1.3629, lng: 103.9421 },
      { lat: 1.3422, lng: 103.9465 }
    ]
  },
  givenNames: [
    { native: '芷晴', latin: 'Ashley', gender: 'Female' },
    { native: '欣怡', latin: 'Chloe', gender: 'Female' },
    { native: '佳琪', latin: 'Rachel', gender: 'Female' },
    { native: '诗涵', latin: 'Cheryl', gender: 'Female' },
    { native: '思敏', latin: 'Jasmine', gender: 'Female' },
    { native: '慧琳', latin: 'Valerie', gender: 'Female' },
    { native: '子萱', latin: 'Megan', gender: 'Female' },
    { native: '语彤', latin: 'Clarice', gender: 'Female' },
    { native: '凯琳', latin: 'Joanne', gender: 'Female' },
    { native: '洁颖', latin: 'Bernice', gender: 'Female' },
    { native: '淑婷', latin: 'Michelle', gender: 'Female' },
    { native: '佳怡', latin: 'Nicole', gender: 'Female' },
    { native: '玮婷', latin: 'Felicia', gender: 'Female' },
    { native: '韵如', latin: 'Charmaine', gender: 'Female' },
    { native: '婧雯', latin: 'Giselle', gender: 'Female' },
    { native: '怡君', latin: 'Evelyn', gender: 'Female' },
    { native: '诗婷', latin: 'Natalie', gender: 'Female' },
    { native: '心仪', latin: 'Audrey', gender: 'Female' },
    { native: '芷柔', latin: 'Celeste', gender: 'Female' },
    { native: '佳颖', latin: 'Vanessa', gender: 'Female' },
    { native: '子涵', latin: 'Jolene', gender: 'Female' },
    { native: '美琪', latin: 'Amanda', gender: 'Female' },
    { native: '静宜', latin: 'Phoebe', gender: 'Female' },
    { native: '思颖', latin: 'Stephanie', gender: 'Female' },
    { native: '伟杰', latin: 'Ethan', gender: 'Male' },
    { native: '俊豪', latin: 'Marcus', gender: 'Male' },
    { native: '启轩', latin: 'Ryan', gender: 'Male' },
    { native: '文杰', latin: 'Darren', gender: 'Male' },
    { native: '宇航', latin: 'Brandon', gender: 'Male' },
    { native: '志明', latin: 'Kenneth', gender: 'Male' },
    { native: '嘉诚', latin: 'Bryan', gender: 'Male' },
    { native: '振华', latin: 'Sean', gender: 'Male' },
    { native: '铭泽', latin: 'Lucas', gender: 'Male' },
    { native: '浩宇', latin: 'Justin', gender: 'Male' },
    { native: '伟明', latin: 'Benjamin', gender: 'Male' },
    { native: '家豪', latin: 'Daniel', gender: 'Male' },
    { native: '俊杰', latin: 'Jeremy', gender: 'Male' },
    { native: '宇轩', latin: 'Matthew', gender: 'Male' },
    { native: '冠宇', latin: 'Jonathan', gender: 'Male' },
    { native: '志豪', latin: 'Nicholas', gender: 'Male' },
    { native: '耀文', latin: 'Leonard', gender: 'Male' },
    { native: '建铭', latin: 'Alvin', gender: 'Male' },
    { native: '凯杰', latin: 'Gabriel', gender: 'Male' },
    { native: '智勇', latin: 'Desmond', gender: 'Male' },
    { native: '威伦', latin: 'Daryl', gender: 'Male' },
    { native: '子轩', latin: 'Isaac', gender: 'Male' },
    { native: '文俊', latin: 'Shawn', gender: 'Male' },
    { native: '泽宇', latin: 'Caleb', gender: 'Male' }
  ],
  familyNames: [
    { native: '陈', latin: 'Tan' },
    { native: '林', latin: 'Lim' },
    { native: '李', latin: 'Lee' },
    { native: '王', latin: 'Ong' },
    { native: '黄', latin: 'Ng' },
    { native: '许', latin: 'Goh' },
    { native: '蔡', latin: 'Chua' },
    { native: '郑', latin: 'Tay' },
    { native: '张', latin: 'Teo' },
    { native: '吴', latin: 'Koh' },
    { native: '杨', latin: 'Yeo' },
    { native: '刘', latin: 'Low' },
    { native: '周', latin: 'Chew' },
    { native: '郭', latin: 'Quek' },
    { native: '谢', latin: 'Chia' },
    { native: '洪', latin: 'Ang' },
    { native: '方', latin: 'Fong' },
    { native: '何', latin: 'Ho' },
    { native: '叶', latin: 'Yap' },
    { native: '沈', latin: 'Sim' },
    { native: '徐', latin: 'See' },
    { native: '胡', latin: 'Foo' },
    { native: '潘', latin: 'Poon' },
    { native: '朱', latin: 'Choo' },
    { native: '曾', latin: 'Chan' },
    { native: '彭', latin: 'Png' },
    { native: '邓', latin: 'Tang' },
    { native: '冯', latin: 'Pang' },
    { native: '萧', latin: 'Seow' },
    { native: '罗', latin: 'Loh' },
    { native: '梁', latin: 'Leong' },
    { native: '宋', latin: 'Soon' },
    { native: '邱', latin: 'Khoo' },
    { native: '苏', latin: 'Soh' },
    { native: '卢', latin: 'Loo' },
    { native: '高', latin: 'Kow' },
    { native: '孙', latin: 'Sng' },
    { native: '赖', latin: 'Lai' },
    { native: '谭', latin: 'Tham' },
    { native: '钟', latin: 'Chong' },
    { native: '余', latin: 'Ee' },
    { native: '姚', latin: 'Yew' },
    { native: '庄', latin: 'Chng' },
    { native: '江', latin: 'Kang' },
    { native: '白', latin: 'Peh' },
    { native: '杜', latin: 'Toh' },
    { native: '施', latin: 'Seah' },
    { native: '温', latin: 'Wan' }
  ],
  phonePrefixes: {
    CENTRAL: ['8', '9'],
    QUEENSTOWN: ['8', '9'],
    JURONG_EAST: ['8', '9'],
    TAMPINES: ['8', '9']
  },
  jitter: 0.012,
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
    return pickLatinFirst(address.suburb, address.city_district, address.neighbourhood, address.quarter)
  },

  resolveAdmin (address, subregionId = '') {
    const option = this.subregions.find(item => item.id === subregionId)
    return pickLatinFirst(address.city, address.state_district, getShortLabel(option?.label), 'Singapore')
  },

  resolvePostalCode (address) {
    const text = String(address.postcode ?? '').trim()
    return text || 'N/A'
  },

  isValid ({ street, locality, district, postal, stage }) {
    return stage === 'relaxed'
      ? Boolean(street && (locality || district) && postal !== 'N/A')
      : Boolean(street && locality && postal !== 'N/A')
  },

  format ({ street, locality, district, postalCode, country }) {
    return joinNonEmpty([street, district || locality, `${country} ${postalCode !== 'N/A' ? postalCode : ''}`.trim()])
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

  buildPhone (subregionId) {
    const prefixes = this.phonePrefixes[subregionId] || Object.values(this.phonePrefixes).flat()
    const prefix = pick(prefixes)
    const areaLabel = this.subregions.find(option => option.id === subregionId)?.label?.split('/')[0]?.trim() || subregionId
    const part1 = `${prefix}${randomDigits(3)}`
    const part2 = randomDigits(4)
    const phone = `+65 ${part1} ${part2}`

    return {
      prefix,
      callingCode: '+65',
      national: `${part1}${part2}`,
      phone,
      explanation: `Do the phone numbers match the region? Yes. We choose prefixes from ${areaLabel} so phone numbers look authentic in sign-up forms.`
    }
  }
}
