import { getShortLabel, joinNonEmpty, randomIndex } from '../services/formatters.js'
import { matchesKeywords, pick, pickLatinFirst, randomDigits, resolveDefaultStreet } from './helpers.js'
import { SG_FAMILY_NAMES, SG_GIVEN_NAMES } from './names/sg.js'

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
  givenNames: SG_GIVEN_NAMES,
  familyNames: SG_FAMILY_NAMES,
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

  buildPhone (subregionId, randomFn) {
    const prefixes = this.phonePrefixes[subregionId] || Object.values(this.phonePrefixes).flat()
    const prefix = pick(prefixes, randomFn)
    const areaLabel = this.subregions.find(option => option.id === subregionId)?.label?.split('/')[0]?.trim() || subregionId
    const part1 = `${prefix}${1 + randomIndex(8, randomFn)}${randomDigits(2, randomFn)}`
    const part2 = randomDigits(4, randomFn)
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
