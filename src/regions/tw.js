import { joinNonEmpty } from '../services/formatters.js'
import { hasNonLatinScript, matchesKeywords, pick, pickLatinFirst, randomDigits, resolveDefaultStreet } from './helpers.js'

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
  givenNames: [
    { native: '語彤', latin: 'Yu-Tung', gender: 'Female' },
    { native: '宥晴', latin: 'Yu-Ching', gender: 'Female' },
    { native: '品妍', latin: 'Pin-Yen', gender: 'Female' },
    { native: '詠晴', latin: 'Yung-Ching', gender: 'Female' },
    { native: '思穎', latin: 'Szu-Ying', gender: 'Female' },
    { native: '佳穎', latin: 'Chia-Ying', gender: 'Female' },
    { native: '詩涵', latin: 'Shih-Han', gender: 'Female' },
    { native: '心怡', latin: 'Hsin-Yi', gender: 'Female' },
    { native: '宇晴', latin: 'Yu-Ching', gender: 'Female' },
    { native: '怡君', latin: 'Yi-Chun', gender: 'Female' },
    { native: '雅婷', latin: 'Ya-Ting', gender: 'Female' },
    { native: '宜蓁', latin: 'Yi-Chen', gender: 'Female' },
    { native: '怡萱', latin: 'Yi-Hsuan', gender: 'Female' },
    { native: '佩珊', latin: 'Pei-Shan', gender: 'Female' },
    { native: '郁婷', latin: 'Yu-Ting', gender: 'Female' },
    { native: '欣妤', latin: 'Hsin-Yu', gender: 'Female' },
    { native: '佳蓉', latin: 'Chia-Jung', gender: 'Female' },
    { native: '子晴', latin: 'Tzu-Ching', gender: 'Female' },
    { native: '若瑜', latin: 'Jo-Yu', gender: 'Female' },
    { native: '孟潔', latin: 'Meng-Chieh', gender: 'Female' },
    { native: '亭均', latin: 'Ting-Chun', gender: 'Female' },
    { native: '巧芸', latin: 'Chiao-Yun', gender: 'Female' },
    { native: '安琪', latin: 'An-Chi', gender: 'Female' },
    { native: '芷若', latin: 'Chih-Jo', gender: 'Female' },
    { native: '冠廷', latin: 'Kuan-Ting', gender: 'Male' },
    { native: '柏翰', latin: 'Po-Han', gender: 'Male' },
    { native: '承翰', latin: 'Cheng-Han', gender: 'Male' },
    { native: '宇軒', latin: 'Yu-Hsuan', gender: 'Male' },
    { native: '宥廷', latin: 'Yu-Ting', gender: 'Male' },
    { native: '冠宇', latin: 'Kuan-Yu', gender: 'Male' },
    { native: '子軒', latin: 'Tzu-Hsuan', gender: 'Male' },
    { native: '家豪', latin: 'Chia-Hao', gender: 'Male' },
    { native: '宗翰', latin: 'Tsung-Han', gender: 'Male' },
    { native: '彥廷', latin: 'Yen-Ting', gender: 'Male' },
    { native: '志明', latin: 'Chih-Ming', gender: 'Male' },
    { native: '建宏', latin: 'Chien-Hung', gender: 'Male' },
    { native: '俊傑', latin: 'Chun-Chieh', gender: 'Male' },
    { native: '智偉', latin: 'Chih-Wei', gender: 'Male' },
    { native: '瑋倫', latin: 'Wei-Lun', gender: 'Male' },
    { native: '明哲', latin: 'Ming-Che', gender: 'Male' },
    { native: '凱翔', latin: 'Kai-Hsiang', gender: 'Male' },
    { native: '哲瑋', latin: 'Che-Wei', gender: 'Male' },
    { native: '政霖', latin: 'Cheng-Lin', gender: 'Male' },
    { native: '威廷', latin: 'Wei-Ting', gender: 'Male' },
    { native: '育誠', latin: 'Yu-Cheng', gender: 'Male' },
    { native: '昱翔', latin: 'Yu-Hsiang', gender: 'Male' },
    { native: '博翔', latin: 'Po-Hsiang', gender: 'Male' },
    { native: '敬軒', latin: 'Ching-Hsuan', gender: 'Male' }
  ],
  familyNames: [
    { native: '陳', latin: 'Chen' },
    { native: '林', latin: 'Lin' },
    { native: '黃', latin: 'Huang' },
    { native: '張', latin: 'Chang' },
    { native: '李', latin: 'Lee' },
    { native: '王', latin: 'Wang' },
    { native: '吳', latin: 'Wu' },
    { native: '劉', latin: 'Liu' },
    { native: '蔡', latin: 'Tsai' },
    { native: '楊', latin: 'Yang' },
    { native: '許', latin: 'Hsu' },
    { native: '鄭', latin: 'Cheng' },
    { native: '謝', latin: 'Hsieh' },
    { native: '郭', latin: 'Kuo' },
    { native: '洪', latin: 'Hung' },
    { native: '邱', latin: 'Chiu' },
    { native: '曾', latin: 'Tseng' },
    { native: '廖', latin: 'Liao' },
    { native: '賴', latin: 'Lai' },
    { native: '周', latin: 'Chou' },
    { native: '徐', latin: 'Hsu' },
    { native: '蘇', latin: 'Su' },
    { native: '葉', latin: 'Yeh' },
    { native: '莊', latin: 'Chuang' },
    { native: '呂', latin: 'Lu' },
    { native: '江', latin: 'Chiang' },
    { native: '何', latin: 'Ho' },
    { native: '蕭', latin: 'Hsiao' },
    { native: '羅', latin: 'Lo' },
    { native: '高', latin: 'Kao' },
    { native: '潘', latin: 'Pan' },
    { native: '簡', latin: 'Chien' },
    { native: '朱', latin: 'Chu' },
    { native: '鍾', latin: 'Chung' },
    { native: '彭', latin: 'Peng' },
    { native: '游', latin: 'Yu' },
    { native: '詹', latin: 'Chan' },
    { native: '胡', latin: 'Hu' },
    { native: '施', latin: 'Shih' },
    { native: '沈', latin: 'Shen' },
    { native: '余', latin: 'Yu' },
    { native: '盧', latin: 'Lu' },
    { native: '梁', latin: 'Liang' },
    { native: '顏', latin: 'Yen' },
    { native: '柯', latin: 'Ko' },
    { native: '孫', latin: 'Sun' },
    { native: '宋', latin: 'Sung' },
    { native: '魏', latin: 'Wei' }
  ],
  phonePrefixes: {
    TAIPEI: ['2'],
    TAICHUNG: ['4'],
    TAINAN: ['6'],
    KAOHSIUNG: ['7']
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

  buildPhone (subregionId) {
    const prefixes = this.phonePrefixes[subregionId] || Object.values(this.phonePrefixes).flat()
    const prefix = pick(prefixes)
    const areaLabel = this.subregions.find(option => option.id === subregionId)?.label?.split('/')[0]?.trim() || subregionId
    const mid = randomDigits(4)
    const tail = randomDigits(4)
    const phone = `+886 ${prefix} ${mid} ${tail}`

    return {
      prefix,
      callingCode: '+886',
      national: `0${prefix}${mid}${tail}`,
      phone,
      explanation: `Do the phone numbers match the region? Yes. We choose prefixes from ${areaLabel} so phone numbers look authentic in sign-up forms.`
    }
  }
}
