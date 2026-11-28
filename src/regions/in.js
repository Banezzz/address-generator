import { joinNonEmpty } from '../services/formatters.js'
import { matchesKeywords, pick, pickLatinFirst, randomDigits, resolveDefaultStreet } from './helpers.js'
import { IN_FAMILY_NAMES, IN_GIVEN_NAMES } from './names/in.js'

export const IN_AREAS = [
  { id: 'MUMBAI', label: 'Mumbai / मुंबई' },
  { id: 'DELHI', label: 'Delhi / दिल्ली' },
  { id: 'BENGALURU', label: 'Bengaluru / बेंगलुरु' },
  { id: 'HYDERABAD', label: 'Hyderabad / हैदराबाद' },
  { id: 'CHENNAI', label: 'Chennai / चेन्नई' },
  { id: 'PUNE', label: 'Pune / पुणे' }
]

export const region = {
  id: 'IN',
  label: 'India',
  nativeLabel: '印度',
  shortLabel: 'India',
  flag: '🇮🇳',
  countryCode: 'in',
  languageHeader: 'en',
  subregionLabel: 'City',
  subregionLabelNative: '城市',
  adminLabel: 'State',
  adminLabelNative: '邦',
  postalLabel: 'PIN code',
  postalLabelNative: '邮编',
  subregions: IN_AREAS,
  keywords: {
    MUMBAI: ['mumbai', 'मुंबई', 'maharashtra', 'महाराष्ट्र', 'in-mh', 'bandra', 'andheri', 'worli', 'colaba', 'kurla', 'dadar'],
    DELHI: ['delhi', 'new delhi', 'दिल्ली', 'in-dl', 'connaught', 'raisina', 'नयी दिल्ली', 'saket', 'karol bagh'],
    BENGALURU: ['bengaluru', 'bangalore', 'बेंगलुरु', 'karnataka', 'in-ka', 'koramangala', 'indiranagar', 'jayanagar'],
    HYDERABAD: ['hyderabad', 'हैदराबाद', 'telangana', 'in-ts', 'banjara', 'gachibowli', 'nampally', 'jubilee hills'],
    CHENNAI: ['chennai', 'चेन्नई', 'tamil nadu', 'in-tn', 'adyar', 't nagar', 'tnagar', 'mylapore', 'guindy', 'anna nagar'],
    PUNE: ['pune', 'पुणे', 'koregaon', 'kothrud', 'viman nagar', 'shivajinagar', 'baner', 'aundh']
  },
  seeds: {
    MUMBAI: [
      { lat: 19.0596, lng: 72.8295 },
      { lat: 18.9388, lng: 72.8354 },
      { lat: 18.922, lng: 72.8347 },
      { lat: 19.0176, lng: 72.8562 },
      { lat: 19.1197, lng: 72.8464 },
      { lat: 19.0607, lng: 72.8362 },
      { lat: 19.0728, lng: 72.8826 },
      { lat: 19.0022, lng: 72.8416 },
      { lat: 19.1136, lng: 72.8697 },
      { lat: 19.1663, lng: 72.8526 }
    ],
    DELHI: [
      { lat: 28.6328, lng: 77.2197 },
      { lat: 28.6139, lng: 77.209 },
      { lat: 28.5245, lng: 77.1855 },
      { lat: 28.5672, lng: 77.21 },
      { lat: 28.6507, lng: 77.2303 },
      { lat: 28.5355, lng: 77.241 },
      { lat: 28.5921, lng: 77.229 },
      { lat: 28.6448, lng: 77.1889 },
      { lat: 28.5494, lng: 77.2535 },
      { lat: 28.6692, lng: 77.116 }
    ],
    BENGALURU: [
      { lat: 12.9716, lng: 77.5946 },
      { lat: 12.9352, lng: 77.6245 },
      { lat: 12.9784, lng: 77.6408 },
      { lat: 12.9279, lng: 77.6271 },
      { lat: 13.0068, lng: 77.5696 },
      { lat: 12.9592, lng: 77.6974 },
      { lat: 12.9121, lng: 77.6446 },
      { lat: 12.9698, lng: 77.7499 },
      { lat: 12.9982, lng: 77.553 },
      { lat: 12.925, lng: 77.5938 }
    ],
    HYDERABAD: [
      { lat: 17.385, lng: 78.4867 },
      { lat: 17.4065, lng: 78.4772 },
      { lat: 17.4448, lng: 78.3498 },
      { lat: 17.3616, lng: 78.4747 },
      { lat: 17.4375, lng: 78.4483 },
      { lat: 17.4504, lng: 78.3811 },
      { lat: 17.4156, lng: 78.4347 },
      { lat: 17.4319, lng: 78.407 },
      { lat: 17.4399, lng: 78.4983 },
      { lat: 17.4948, lng: 78.3996 }
    ],
    CHENNAI: [
      { lat: 13.0418, lng: 80.2341 },
      { lat: 13.0067, lng: 80.2574 },
      { lat: 13.0338, lng: 80.2686 },
      { lat: 13.085, lng: 80.2101 },
      { lat: 13.0068, lng: 80.2206 },
      { lat: 12.9815, lng: 80.218 },
      { lat: 13.0674, lng: 80.2376 },
      { lat: 13.05, lng: 80.2508 },
      { lat: 12.9716, lng: 80.2432 },
      { lat: 13.0732, lng: 80.2609 }
    ],
    PUNE: [
      { lat: 18.5362, lng: 73.8939 },
      { lat: 18.5308, lng: 73.8475 },
      { lat: 18.5679, lng: 73.9143 },
      { lat: 18.5074, lng: 73.8077 },
      { lat: 18.559, lng: 73.7868 },
      { lat: 18.5204, lng: 73.8567 },
      { lat: 18.5529, lng: 73.8797 },
      { lat: 18.5089, lng: 73.9259 },
      { lat: 18.4967, lng: 73.8602 },
      { lat: 18.5913, lng: 73.7389 }
    ]
  },
  givenNames: IN_GIVEN_NAMES,
  familyNames: IN_FAMILY_NAMES,
  phonePrefixes: {
    MUMBAI: ['9820', '9821', '9819'],
    DELHI: ['9810', '9811', '9818'],
    BENGALURU: ['9845', '9880', '9900'],
    HYDERABAD: ['9848', '9849', '9866'],
    CHENNAI: ['9840', '9841', '9884'],
    PUNE: ['9822', '9823', '9850']
  },
  jitter: 0.02,
  timeoutMs: 25000,
  nameStyle: 'given-family',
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
    return pickLatinFirst(address.city, address.town, address.municipality)
  },

  resolveDistrict (address) {
    return pickLatinFirst(address.suburb, address.neighbourhood, address.quarter, address.city_district)
  },

  resolveAdmin (address) {
    return pickLatinFirst(address.state, address.province, address.region)
  },

  resolvePostalCode (address) {
    const text = String(address.postcode ?? '').trim()
    return text || 'N/A'
  },

  isValid ({ street, locality, district, admin, postal, stage }) {
    return stage === 'relaxed'
      ? Boolean(admin && (locality || district) && street)
      : Boolean(admin && locality && street && postal !== 'N/A')
  },

  format ({ street, locality, district, admin, postalCode, country }) {
    return joinNonEmpty([
      street,
      locality,
      district,
      admin,
      postalCode !== 'N/A' ? postalCode : '',
      country
    ])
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
      return `${person.nativeGiven} ${person.nativeFamily}`.trim()
    }

    return `${person.latinGiven} ${person.latinFamily}`.trim()
  },

  buildPhone (subregionId, randomFn) {
    const prefixes = this.phonePrefixes[subregionId] || Object.values(this.phonePrefixes).flat()
    const prefix = pick(prefixes, randomFn)
    const areaLabel = this.subregions.find(option => option.id === subregionId)?.label?.split('/')[0]?.trim() || subregionId
    const d3a = randomDigits(3, randomFn)
    const d3b = randomDigits(3, randomFn)
    const phone = `+91 ${prefix} ${d3a} ${d3b}`

    return {
      prefix,
      callingCode: '+91',
      national: `${prefix}${d3a}${d3b}`,
      phone,
      explanation: `Do the phone numbers match the region? Yes. We use 10-digit Indian mobile prefixes for ${areaLabel} so phone numbers pass sign-up checks.`
    }
  }
}
