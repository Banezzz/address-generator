import { joinNonEmpty } from '../services/formatters.js'
import { hasNonLatinScript, matchesKeywords, pick, pickLatinFirst, randomDigits, resolveDefaultStreet } from './helpers.js'
import { TH_FAMILY_NAMES, TH_GIVEN_NAMES } from './names/th.js'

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
  givenNames: TH_GIVEN_NAMES,
  familyNames: TH_FAMILY_NAMES,
  phonePrefixes: {
    BANGKOK: ['61', '62', '63', '65', '81', '82', '84', '86', '88', '89', '91', '92', '94', '95', '98'],
    CHIANG_MAI: ['61', '62', '63', '65', '81', '82', '84', '86', '88', '89', '91', '92', '94', '95', '98'],
    PHUKET: ['61', '62', '63', '65', '81', '82', '84', '86', '88', '89', '91', '92', '94', '95', '98'],
    CHONBURI: ['61', '62', '63', '65', '81', '82', '84', '86', '88', '89', '91', '92', '94', '95', '98']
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

  buildPhone (subregionId, randomFn) {
    const prefixes = this.phonePrefixes[subregionId] || Object.values(this.phonePrefixes).flat()
    const prefix = pick(prefixes, randomFn)
    const areaLabel = this.subregions.find(option => option.id === subregionId)?.label?.split('/')[0]?.trim() || subregionId
    const mid = randomDigits(3, randomFn)
    const tail = randomDigits(4, randomFn)
    const phone = `+66 ${prefix} ${mid} ${tail}`

    return {
      prefix: `0${prefix}`,
      callingCode: '+66',
      national: `0${prefix}${mid}${tail}`,
      phone,
      explanation: `Uses 10-digit Thai mobile prefixes (06X/08X/09X) accepted across ${areaLabel} sign-up forms.`
    }
  }
}
