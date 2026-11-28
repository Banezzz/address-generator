import { joinNonEmpty } from '../services/formatters.js'
import { hasNonLatinScript, matchesKeywords, pick, pickLatinFirst, randomDigits, resolveDefaultStreet } from './helpers.js'

export const TH_AREAS = [
  { id: 'BANGKOK', label: 'Bangkok / กรุงเทพมหานคร' },
  { id: 'CHIANG_MAI', label: 'Chiang Mai / เชียงใหม่' },
  { id: 'PHUKET', label: 'Phuket / ภูเก็ต' },
  { id: 'CHONBURI', label: 'Chonburi / ชลบุรี' }
]

const TH_ISO_ADMIN_EN = {
  'TH-10': 'Bangkok',
  'TH-50': 'Chiang Mai',
  'TH-83': 'Phuket',
  'TH-20': 'Chonburi'
}

export const region = {
  id: 'TH',
  label: 'Thailand',
  nativeLabel: '泰国',
  shortLabel: 'Thailand',
  flag: '🇹🇭',
  countryCode: 'th',
  languageHeader: 'en',
  subregionLabel: 'Area',
  subregionLabelNative: '区域',
  adminLabel: 'Province',
  adminLabelNative: '府',
  postalLabel: 'Postal code',
  postalLabelNative: '邮编',
  subregions: TH_AREAS,
  keywords: {
    BANGKOK: ['bangkok', 'th-10', 'กรุงเทพ', 'krung thep', 'pathum wan', 'watthana', 'khlong toei', 'bang rak', 'sathon', 'chatuchak', 'ratchathewi', 'phaya thai', 'din daeng', 'huai khwang'],
    CHIANG_MAI: ['chiang mai', 'th-50', 'เชียงใหม่', 'mueang chiang mai', 'suthep'],
    PHUKET: ['phuket', 'th-83', 'ภูเก็ต', 'kathu', 'thalang', 'mueang phuket', 'patong'],
    CHONBURI: ['chonburi', 'chon buri', 'th-20', 'ชลบุรี', 'pattaya', 'si racha', 'bang lamung', 'mueang chon buri']
  },
  seeds: {
    BANGKOK: [
      { lat: 13.7308, lng: 100.5418 },
      { lat: 13.7234, lng: 100.5293 },
      { lat: 13.7466, lng: 100.5347 },
      { lat: 13.7567, lng: 100.5012 },
      { lat: 13.7123, lng: 100.5189 },
      { lat: 13.7389, lng: 100.5623 },
      { lat: 13.7456, lng: 100.5234 },
      { lat: 13.7287, lng: 100.5578 },
      { lat: 13.7649, lng: 100.5382 },
      { lat: 13.7798, lng: 100.5446 },
      { lat: 13.7211, lng: 100.5855 }
    ],
    CHIANG_MAI: [
      { lat: 18.7883, lng: 98.9853 },
      { lat: 18.7953, lng: 98.9986 },
      { lat: 18.7838, lng: 98.9806 },
      { lat: 18.7712, lng: 98.9723 },
      { lat: 18.8012, lng: 98.9923 },
      { lat: 18.7789, lng: 99.0123 },
      { lat: 18.7995, lng: 98.9678 },
      { lat: 18.7864, lng: 99.0021 },
      { lat: 18.7652, lng: 98.9912 },
      { lat: 18.8074, lng: 98.9794 }
    ],
    PHUKET: [
      { lat: 7.8804, lng: 98.3923 },
      { lat: 7.8899, lng: 98.3856 },
      { lat: 7.901, lng: 98.3742 },
      { lat: 7.8712, lng: 98.3989 },
      { lat: 7.9123, lng: 98.3623 },
      { lat: 7.8956, lng: 98.4089 },
      { lat: 7.8923, lng: 98.2962 },
      { lat: 7.8195, lng: 98.3016 },
      { lat: 7.9772, lng: 98.2827 },
      { lat: 7.9158, lng: 98.3489 }
    ],
    CHONBURI: [
      { lat: 13.3611, lng: 100.9847 },
      { lat: 13.3404, lng: 100.9713 },
      { lat: 13.1642, lng: 100.9317 },
      { lat: 13.3789, lng: 100.9923 },
      { lat: 13.3512, lng: 100.9612 },
      { lat: 12.9123, lng: 100.8789 },
      { lat: 12.9276, lng: 100.8771 },
      { lat: 12.9489, lng: 100.8934 },
      { lat: 12.8789, lng: 100.8891 },
      { lat: 13.2846, lng: 100.9242 }
    ]
  },
  givenNames: [
    { native: 'นรินทร์', latin: 'Narin', gender: 'Male' },
    { native: 'ธีรภัทร', latin: 'Teerapat', gender: 'Male' },
    { native: 'ธนากร', latin: 'Thanakorn', gender: 'Male' },
    { native: 'ณัฐวุฒิ', latin: 'Nattawut', gender: 'Male' },
    { native: 'กิตติพงษ์', latin: 'Kittipong', gender: 'Male' },
    { native: 'ปวีณ', latin: 'Paween', gender: 'Male' },
    { native: 'ศุภชัย', latin: 'Supachai', gender: 'Male' },
    { native: 'วรพล', latin: 'Woraphon', gender: 'Male' },
    { native: 'ภูมิพัฒน์', latin: 'Phumipat', gender: 'Male' },
    { native: 'อนุชา', latin: 'Anucha', gender: 'Male' },
    { native: 'ภาณุพงศ์', latin: 'Panupong', gender: 'Male' },
    { native: 'พชร', latin: 'Pachara', gender: 'Male' },
    { native: 'กันตพงศ์', latin: 'Kantapong', gender: 'Male' },
    { native: 'ปฏิภาณ', latin: 'Patiphan', gender: 'Male' },
    { native: 'ชัยวัฒน์', latin: 'Chaiyawat', gender: 'Male' },
    { native: 'ธนพล', latin: 'Thanapon', gender: 'Male' },
    { native: 'วรุตม์', latin: 'Warut', gender: 'Male' },
    { native: 'รชต', latin: 'Rachata', gender: 'Male' },
    { native: 'จิรายุ', latin: 'Jirayu', gender: 'Male' },
    { native: 'กฤษณะ', latin: 'Kritsana', gender: 'Male' },
    { native: 'พีรพัฒน์', latin: 'Peerapat', gender: 'Male' },
    { native: 'ชนาธิป', latin: 'Chanathip', gender: 'Male' },
    { native: 'ธนาธิป', latin: 'Thanathip', gender: 'Male' },
    { native: 'ศิริชัย', latin: 'Sirichai', gender: 'Male' },
    { native: 'พิมพ์ชนก', latin: 'Pimchanok', gender: 'Female' },
    { native: 'กมลชนก', latin: 'Kamonchanok', gender: 'Female' },
    { native: 'สุภาพร', latin: 'Supaporn', gender: 'Female' },
    { native: 'ณัฐธิดา', latin: 'Nattida', gender: 'Female' },
    { native: 'กัญญารัตน์', latin: 'Kanyarat', gender: 'Female' },
    { native: 'ชลธิชา', latin: 'Chonthicha', gender: 'Female' },
    { native: 'ปิยะนุช', latin: 'Piyanuch', gender: 'Female' },
    { native: 'ภัทรวดี', latin: 'Pattarawadee', gender: 'Female' },
    { native: 'ศิริพร', latin: 'Siriporn', gender: 'Female' },
    { native: 'อรทัย', latin: 'Orathai', gender: 'Female' },
    { native: 'นภัสสร', latin: 'Napatorn', gender: 'Female' },
    { native: 'วริศรา', latin: 'Warisara', gender: 'Female' },
    { native: 'ธัญญา', latin: 'Thanya', gender: 'Female' },
    { native: 'ชญาภา', latin: 'Chayapa', gender: 'Female' },
    { native: 'กานต์พิชชา', latin: 'Kanpitcha', gender: 'Female' },
    { native: 'อริสา', latin: 'Arisa', gender: 'Female' },
    { native: 'ปทิตตา', latin: 'Patitta', gender: 'Female' },
    { native: 'ณิชา', latin: 'Nicha', gender: 'Female' },
    { native: 'พิมพ์มาดา', latin: 'Pimmada', gender: 'Female' },
    { native: 'สุธิดา', latin: 'Suthida', gender: 'Female' },
    { native: 'จันทิมา', latin: 'Janthima', gender: 'Female' },
    { native: 'เบญจมาศ', latin: 'Benjamat', gender: 'Female' },
    { native: 'รัตนา', latin: 'Rattana', gender: 'Female' },
    { native: 'มนัสนันท์', latin: 'Manassanan', gender: 'Female' }
  ],
  familyNames: [
    { native: 'ชัยวัฒน์', latin: 'Chaiwat' },
    { native: 'ศรีสุข', latin: 'Srisuk' },
    { native: 'บุญมี', latin: 'Boonmee' },
    { native: 'อินทร์แก้ว', latin: 'Intakaew' },
    { native: 'สุขใจ', latin: 'Sukjai' },
    { native: 'ทองดี', latin: 'Thongdee' },
    { native: 'วงศ์สวัสดิ์', latin: 'Wongsawat' },
    { native: 'แสงทอง', latin: 'Saengthong' },
    { native: 'รัตนากร', latin: 'Rattanakorn' },
    { native: 'จันทร์เพ็ญ', latin: 'Chanpen' },
    { native: 'เจริญสุข', latin: 'Charoensuk' },
    { native: 'พิทักษ์', latin: 'Phithak' },
    { native: 'พลอยงาม', latin: 'Ployngam' },
    { native: 'สายชล', latin: 'Saichon' },
    { native: 'ประเสริฐ', latin: 'Prasert' },
    { native: 'คำดี', latin: 'Khamdee' },
    { native: 'มงคล', latin: 'Mongkol' },
    { native: 'สมหวัง', latin: 'Somwang' },
    { native: 'ปานทอง', latin: 'Panthong' },
    { native: 'เรืองเดช', latin: 'Ruangdej' },
    { native: 'วัฒนากูล', latin: 'Watanakul' },
    { native: 'ศรีสมพร', latin: 'Srisomporn' },
    { native: 'รุ่งเรือง', latin: 'Rungruang' },
    { native: 'แก้วมณี', latin: 'Kaewmanee' },
    { native: 'สุวรรณ', latin: 'Suwan' },
    { native: 'พิบูลย์', latin: 'Phibun' },
    { native: 'ทวีสุข', latin: 'Taweesuk' },
    { native: 'ศรีสุวรรณ', latin: 'Srisuwan' },
    { native: 'ภักดี', latin: 'Phakdee' },
    { native: 'นาคสุวรรณ', latin: 'Naksuwan' },
    { native: 'โพธิ์ทอง', latin: 'Phothong' },
    { native: 'บุญญฤทธิ์', latin: 'Bunyarit' },
    { native: 'อัศวเมธี', latin: 'Aswamethi' },
    { native: 'เกียรติกุล', latin: 'Kiattikul' },
    { native: 'โชติช่วง', latin: 'Chotchuang' },
    { native: 'ดิลก', latin: 'Dilok' },
    { native: 'ศิริวัฒน์', latin: 'Siriwat' },
    { native: 'มณีรัตน์', latin: 'Maneerat' },
    { native: 'ปิยะวัฒน์', latin: 'Piyawat' },
    { native: 'ธรรมรงค์', latin: 'Thammarong' },
    { native: 'สวัสดิ์', latin: 'Sawat' },
    { native: 'สมบูรณ์', latin: 'Somboon' },
    { native: 'เพชรรัตน์', latin: 'Phetcharat' },
    { native: 'วรโชติ', latin: 'Worachot' },
    { native: 'นรเศรษฐ์', latin: 'Noraset' },
    { native: 'ปฐมพร', latin: 'Pathomporn' },
    { native: 'อมรรัตน์', latin: 'Amornrat' },
    { native: 'สุทธิพงษ์', latin: 'Suttipong' }
  ],
  phonePrefixes: {
    BANGKOK: ['2'],
    CHIANG_MAI: ['53'],
    PHUKET: ['76'],
    CHONBURI: ['38']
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
    return pickLatinFirst(address.county, address.city_district, address.suburb, address.borough)
  },

  resolveAdmin (address) {
    return pickLatinFirst(
      address.state,
      address.province,
      address.region,
      address.city,
      TH_ISO_ADMIN_EN[address['ISO3166-2-lvl4']]
    )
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

    return joinNonEmpty([street, district, admin, postalCode !== 'N/A' ? postalCode : '', country], ' ')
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

  buildPhone (subregionId) {
    const prefixes = this.phonePrefixes[subregionId] || Object.values(this.phonePrefixes).flat()
    const prefix = pick(prefixes)
    const areaLabel = this.subregions.find(option => option.id === subregionId)?.label?.split('/')[0]?.trim() || subregionId
    const mid = randomDigits(3)
    const tail = prefix.length === 1 ? randomDigits(4) : randomDigits(3)
    const phone = `+66 ${prefix} ${mid} ${tail}`

    return {
      prefix,
      callingCode: '+66',
      national: `0${prefix}${mid}${tail}`,
      phone,
      explanation: `Do the phone numbers match the region? Yes. We choose prefixes from ${areaLabel} so phone numbers look authentic in sign-up forms.`
    }
  }
}
