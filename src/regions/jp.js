import { joinNonEmpty, pickFirst } from '../services/formatters.js'
import { hasNonLatinScript, matchesKeywords, pick, pickLatinFirst, randomDigits, resolveDefaultStreet } from './helpers.js'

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
  givenNames: [
    { native: '美咲', latin: 'Misaki', gender: 'Female' },
    { native: '陽菜', latin: 'Hina', gender: 'Female' },
    { native: '結衣', latin: 'Yui', gender: 'Female' },
    { native: '葵', latin: 'Aoi', gender: 'Female' },
    { native: '凛', latin: 'Rin', gender: 'Female' },
    { native: 'さくら', latin: 'Sakura', gender: 'Female' },
    { native: '美月', latin: 'Mitsuki', gender: 'Female' },
    { native: '彩花', latin: 'Ayaka', gender: 'Female' },
    { native: '莉子', latin: 'Riko', gender: 'Female' },
    { native: '芽依', latin: 'Mei', gender: 'Female' },
    { native: '花音', latin: 'Kanon', gender: 'Female' },
    { native: '真央', latin: 'Mao', gender: 'Female' },
    { native: '心春', latin: 'Koharu', gender: 'Female' },
    { native: '七海', latin: 'Nanami', gender: 'Female' },
    { native: '杏奈', latin: 'Anna', gender: 'Female' },
    { native: '明日香', latin: 'Asuka', gender: 'Female' },
    { native: '琴音', latin: 'Kotone', gender: 'Female' },
    { native: '千尋', latin: 'Chihiro', gender: 'Female' },
    { native: '優奈', latin: 'Yuna', gender: 'Female' },
    { native: '紬', latin: 'Tsumugi', gender: 'Female' },
    { native: '菜月', latin: 'Natsuki', gender: 'Female' },
    { native: '栞', latin: 'Shiori', gender: 'Female' },
    { native: '遥', latin: 'Haruka', gender: 'Female' },
    { native: '愛美', latin: 'Manami', gender: 'Female' },
    { native: '蓮', latin: 'Ren', gender: 'Male' },
    { native: '大翔', latin: 'Haruto', gender: 'Male' },
    { native: '湊', latin: 'Minato', gender: 'Male' },
    { native: '悠真', latin: 'Yuma', gender: 'Male' },
    { native: '陽向', latin: 'Hinata', gender: 'Male' },
    { native: '蒼', latin: 'Ao', gender: 'Male' },
    { native: '陸', latin: 'Riku', gender: 'Male' },
    { native: '健太', latin: 'Kenta', gender: 'Male' },
    { native: '拓海', latin: 'Takumi', gender: 'Male' },
    { native: '翔太', latin: 'Shota', gender: 'Male' },
    { native: '樹', latin: 'Itsuki', gender: 'Male' },
    { native: '大和', latin: 'Yamato', gender: 'Male' },
    { native: '颯太', latin: 'Sota', gender: 'Male' },
    { native: '悠斗', latin: 'Yuto', gender: 'Male' },
    { native: '大樹', latin: 'Daiki', gender: 'Male' },
    { native: '隼人', latin: 'Hayato', gender: 'Male' },
    { native: '龍之介', latin: 'Ryunosuke', gender: 'Male' },
    { native: '亮太', latin: 'Ryota', gender: 'Male' },
    { native: '直樹', latin: 'Naoki', gender: 'Male' },
    { native: '和也', latin: 'Kazuya', gender: 'Male' },
    { native: '新', latin: 'Arata', gender: 'Male' },
    { native: '律', latin: 'Ritsu', gender: 'Male' },
    { native: '海斗', latin: 'Kaito', gender: 'Male' },
    { native: '優太', latin: 'Yuta', gender: 'Male' }
  ],
  familyNames: [
    { native: '佐藤', latin: 'Sato' },
    { native: '鈴木', latin: 'Suzuki' },
    { native: '高橋', latin: 'Takahashi' },
    { native: '田中', latin: 'Tanaka' },
    { native: '伊藤', latin: 'Ito' },
    { native: '渡辺', latin: 'Watanabe' },
    { native: '山本', latin: 'Yamamoto' },
    { native: '中村', latin: 'Nakamura' },
    { native: '小林', latin: 'Kobayashi' },
    { native: '加藤', latin: 'Kato' },
    { native: '吉田', latin: 'Yoshida' },
    { native: '山田', latin: 'Yamada' },
    { native: '佐々木', latin: 'Sasaki' },
    { native: '山口', latin: 'Yamaguchi' },
    { native: '松本', latin: 'Matsumoto' },
    { native: '井上', latin: 'Inoue' },
    { native: '木村', latin: 'Kimura' },
    { native: '林', latin: 'Hayashi' },
    { native: '清水', latin: 'Shimizu' },
    { native: '斎藤', latin: 'Saito' },
    { native: '山崎', latin: 'Yamazaki' },
    { native: '森', latin: 'Mori' },
    { native: '池田', latin: 'Ikeda' },
    { native: '橋本', latin: 'Hashimoto' },
    { native: '阿部', latin: 'Abe' },
    { native: '石川', latin: 'Ishikawa' },
    { native: '山下', latin: 'Yamashita' },
    { native: '中島', latin: 'Nakajima' },
    { native: '石井', latin: 'Ishii' },
    { native: '小川', latin: 'Ogawa' },
    { native: '前田', latin: 'Maeda' },
    { native: '岡田', latin: 'Okada' },
    { native: '長谷川', latin: 'Hasegawa' },
    { native: '藤田', latin: 'Fujita' },
    { native: '後藤', latin: 'Goto' },
    { native: '近藤', latin: 'Kondo' },
    { native: '村上', latin: 'Murakami' },
    { native: '遠藤', latin: 'Endo' },
    { native: '青木', latin: 'Aoki' },
    { native: '坂本', latin: 'Sakamoto' },
    { native: '福田', latin: 'Fukuda' },
    { native: '太田', latin: 'Ota' },
    { native: '西村', latin: 'Nishimura' },
    { native: '藤井', latin: 'Fujii' },
    { native: '金子', latin: 'Kaneko' },
    { native: '和田', latin: 'Wada' },
    { native: '中山', latin: 'Nakayama' },
    { native: '原田', latin: 'Harada' }
  ],
  phonePrefixes: {
    TOKYO: ['3'],
    OSAKA: ['6'],
    YOKOHAMA: ['45'],
    FUKUOKA: ['92']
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

  buildPhone (subregionId) {
    const prefixes = this.phonePrefixes[subregionId] || Object.values(this.phonePrefixes).flat()
    const prefix = pick(prefixes)
    const areaLabel = this.subregions.find(option => option.id === subregionId)?.label?.split('/')[0]?.trim() || subregionId
    const mid = prefix.length === 1 ? randomDigits(4) : randomDigits(3)
    const tail = randomDigits(4)
    const phone = `+81 ${prefix}-${mid}-${tail}`

    return {
      prefix,
      callingCode: '+81',
      national: `0${prefix}${mid}${tail}`,
      phone,
      explanation: `Do the phone numbers match the region? Yes. We choose prefixes from ${areaLabel} so phone numbers look authentic in sign-up forms.`
    }
  }
}
