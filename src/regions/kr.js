import { joinNonEmpty, pickFirst } from '../services/formatters.js'
import { matchesKeywords, pick, randomDigits, resolveDefaultStreet } from './helpers.js'

export const KR_AREAS = [
  { id: 'SEOUL', label: 'Seoul / 서울' },
  { id: 'BUSAN', label: 'Busan / 부산' },
  { id: 'INCHEON', label: 'Incheon / 인천' },
  { id: 'DAEGU', label: 'Daegu / 대구' }
]

export const region = {
  id: 'KR',
  label: 'South Korea',
  nativeLabel: '韩国',
  shortLabel: 'South Korea',
  flag: '🇰🇷',
  countryCode: 'kr',
  languageHeader: 'ko,en;q=0.8',
  subregionLabel: 'Area',
  subregionLabelNative: '区域',
  adminLabel: 'City',
  adminLabelNative: '市',
  postalLabel: 'Postal code',
  postalLabelNative: '邮编',
  subregions: KR_AREAS,
  keywords: {
    SEOUL: ['seoul', '서울', '서울특별시', 'gangnam', '강남', 'jongno', '종로', 'mapo', 'yongsan', 'songpa', 'yeongdeungpo', 'kr-11'],
    BUSAN: ['busan', '부산', '부산광역시', 'haeundae', '해운대', 'seomyeon', '서면', 'dongnae', 'sasang', 'kr-26'],
    INCHEON: ['incheon', '인천', '인천광역시', 'songdo', '송도', 'yeonsu', '연수', 'bupyeong', '부평', 'namdong', 'kr-28'],
    DAEGU: ['daegu', '대구', '대구광역시', 'suseong', '수성', 'dalseo', 'jung-gu', 'dong-gu', 'kr-27']
  },
  seeds: {
    SEOUL: [
      { lat: 37.4979, lng: 127.0276 },
      { lat: 37.5665, lng: 126.978 },
      { lat: 37.5704, lng: 126.992 },
      { lat: 37.5443, lng: 127.0557 },
      { lat: 37.5219, lng: 126.9245 },
      { lat: 37.5572, lng: 126.9254 },
      { lat: 37.5133, lng: 127.1028 },
      { lat: 37.534, lng: 126.9946 }
    ],
    BUSAN: [
      { lat: 35.1587, lng: 129.1604 },
      { lat: 35.1576, lng: 129.059 },
      { lat: 35.1028, lng: 129.0324 },
      { lat: 35.1796, lng: 129.0756 },
      { lat: 35.1681, lng: 129.0578 },
      { lat: 35.1631, lng: 129.1635 }
    ],
    INCHEON: [
      { lat: 37.3891, lng: 126.6435 },
      { lat: 37.4563, lng: 126.7052 },
      { lat: 37.4647, lng: 126.6942 },
      { lat: 37.489, lng: 126.7245 },
      { lat: 37.4483, lng: 126.701 },
      { lat: 37.4738, lng: 126.621 }
    ],
    DAEGU: [
      { lat: 35.8714, lng: 128.6014 },
      { lat: 35.8583, lng: 128.6306 },
      { lat: 35.885, lng: 128.585 },
      { lat: 35.8294, lng: 128.5329 },
      { lat: 35.8756, lng: 128.595 },
      { lat: 35.8668, lng: 128.5936 }
    ]
  },
  givenNames: [
    { native: '민준', latin: 'Min-Jun', gender: 'Male' },
    { native: '서준', latin: 'Seo-Jun', gender: 'Male' },
    { native: '도윤', latin: 'Do-Yoon', gender: 'Male' },
    { native: '예준', latin: 'Ye-Jun', gender: 'Male' },
    { native: '시우', latin: 'Si-Woo', gender: 'Male' },
    { native: '하준', latin: 'Ha-Jun', gender: 'Male' },
    { native: '지훈', latin: 'Ji-Hoon', gender: 'Male' },
    { native: '주원', latin: 'Joo-Won', gender: 'Male' },
    { native: '건우', latin: 'Geon-Woo', gender: 'Male' },
    { native: '현우', latin: 'Hyun-Woo', gender: 'Male' },
    { native: '서연', latin: 'Seo-Yeon', gender: 'Female' },
    { native: '서윤', latin: 'Seo-Yoon', gender: 'Female' },
    { native: '지우', latin: 'Ji-Woo', gender: 'Female' },
    { native: '하윤', latin: 'Ha-Yoon', gender: 'Female' },
    { native: '민서', latin: 'Min-Seo', gender: 'Female' },
    { native: '지유', latin: 'Ji-Yoo', gender: 'Female' },
    { native: '수아', latin: 'Su-A', gender: 'Female' },
    { native: '채원', latin: 'Chae-Won', gender: 'Female' },
    { native: '지아', latin: 'Ji-A', gender: 'Female' },
    { native: '유진', latin: 'Yu-Jin', gender: 'Female' }
  ],
  familyNames: [
    { native: '김', latin: 'Kim' },
    { native: '이', latin: 'Lee' },
    { native: '박', latin: 'Park' },
    { native: '최', latin: 'Choi' },
    { native: '정', latin: 'Jung' },
    { native: '강', latin: 'Kang' },
    { native: '조', latin: 'Cho' },
    { native: '윤', latin: 'Yoon' },
    { native: '장', latin: 'Jang' },
    { native: '임', latin: 'Lim' },
    { native: '한', latin: 'Han' },
    { native: '오', latin: 'Oh' },
    { native: '서', latin: 'Seo' },
    { native: '신', latin: 'Shin' },
    { native: '권', latin: 'Kwon' },
    { native: '황', latin: 'Hwang' },
    { native: '안', latin: 'Ahn' },
    { native: '송', latin: 'Song' },
    { native: '홍', latin: 'Hong' },
    { native: '유', latin: 'Yoo' }
  ],
  phonePrefixes: {
    SEOUL: ['2'],
    BUSAN: ['51'],
    INCHEON: ['32'],
    DAEGU: ['53']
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

  resolveStreet (address, stage) {
    return resolveDefaultStreet(address, stage)
  },

  resolveLocality (address) {
    return pickFirst(address.suburb, address.quarter, address.neighbourhood, address.city)
  },

  resolveDistrict (address) {
    return pickFirst(address.borough, address.city_district, address.suburb, address.quarter)
  },

  resolveAdmin (address) {
    return pickFirst(address.city, address.state, address.province)
  },

  resolvePostalCode (address) {
    const text = String(address.postcode ?? '').trim()
    return text || 'N/A'
  },

  isValid ({ street, locality, district, admin, postal, stage }) {
    return stage === 'relaxed'
      ? Boolean(admin && (district || locality) && street)
      : Boolean(admin && district && street && postal !== 'N/A')
  },

  format ({ street, district, admin, postalCode, country }) {
    return joinNonEmpty([street, district, admin, postalCode !== 'N/A' ? postalCode : '', country])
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
    const mid = prefix.length === 1 ? randomDigits(4) : randomDigits(3)
    const tail = randomDigits(4)
    const phone = `+82 ${prefix}-${mid}-${tail}`

    return {
      prefix,
      callingCode: '+82',
      national: `0${prefix}${mid}${tail}`,
      phone,
      explanation: `Do the phone numbers match the region? Yes. We choose prefixes from ${areaLabel} so phone numbers look authentic in sign-up forms.`
    }
  }
}
