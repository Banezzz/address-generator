import { joinNonEmpty, randomIndex } from '../services/formatters.js'
import { buildValidNanpExchange, matchCountryCode, matchesKeywords, pick, pickLatinFirst, resolveDefaultStreet } from './helpers.js'
import { CA_FAMILY_NAMES, CA_GIVEN_NAMES } from './names/ca.js'

export const CA_AREAS = [
  { id: 'ON', label: 'Ontario (ON)' },
  { id: 'BC', label: 'British Columbia (BC)' },
  { id: 'AB', label: 'Alberta (AB)' },
  { id: 'QC', label: 'Quebec (QC)' },
  { id: 'NS', label: 'Nova Scotia (NS)' }
]

const CA_PROVINCE_NAMES = {
  ON: 'Ontario',
  BC: 'British Columbia',
  AB: 'Alberta',
  QC: 'Quebec',
  NS: 'Nova Scotia'
}

export const region = {
  id: 'CA',
  label: 'Canada',
  nativeLabel: '加拿大',
  shortLabel: 'Canada',
  flag: '🇨🇦',
  countryCode: 'ca',
  languageHeader: 'en-CA,en;q=0.9',
  subregionLabel: 'Province',
  subregionLabelNative: '省份',
  adminLabel: 'Province',
  adminLabelNative: '省份',
  postalLabel: 'Postal code',
  postalLabelNative: '邮编',
  subregions: CA_AREAS,
  keywords: {
    ON: ['ontario', 'ca-on', 'toronto', 'ottawa', 'mississauga', 'hamilton', 'waterloo', 'kitchener', 'markham', 'north york'],
    BC: ['british columbia', 'ca-bc', 'vancouver', 'victoria', 'burnaby', 'richmond', 'surrey', 'kelowna', 'north vancouver'],
    AB: ['alberta', 'ca-ab', 'calgary', 'edmonton', 'red deer', 'lethbridge', 'strathcona'],
    QC: ['quebec', 'ca-qc', 'montreal', 'laval', 'gatineau', 'sherbrooke', 'outremont', 'verdun', 'westmount'],
    NS: ['nova scotia', 'ca-ns', 'halifax', 'dartmouth', 'bedford']
  },
  seeds: {
    ON: [
      { lat: 43.6532, lng: -79.3832 },
      { lat: 43.6708, lng: -79.3932 },
      { lat: 43.6664, lng: -79.4038 },
      { lat: 43.6468, lng: -79.4034 },
      { lat: 43.6624, lng: -79.3368 },
      { lat: 43.7068, lng: -79.3984 },
      { lat: 45.4168, lng: -75.6962 },
      { lat: 45.4024, lng: -75.6896 },
      { lat: 43.5892, lng: -79.6442 },
      { lat: 43.4652, lng: -80.5224 }
    ],
    BC: [
      { lat: 49.2827, lng: -123.1207 },
      { lat: 49.2684, lng: -123.1552 },
      { lat: 49.2628, lng: -123.1008 },
      { lat: 49.2756, lng: -123.1218 },
      { lat: 49.2734, lng: -123.0696 },
      { lat: 49.2276, lng: -123.0012 },
      { lat: 49.1666, lng: -123.1368 },
      { lat: 48.4284, lng: -123.3656 },
      { lat: 49.3126, lng: -123.0738 },
      { lat: 49.2636, lng: -123.1324 }
    ],
    AB: [
      { lat: 51.0408, lng: -114.0718 },
      { lat: 51.0468, lng: -114.0654 },
      { lat: 51.0526, lng: -114.0858 },
      { lat: 51.0418, lng: -114.0368 },
      { lat: 51.0324, lng: -114.0706 },
      { lat: 53.5418, lng: -113.4964 },
      { lat: 53.5412, lng: -113.5186 },
      { lat: 53.5182, lng: -113.5018 },
      { lat: 53.5228, lng: -113.5162 },
      { lat: 51.0534, lng: -114.0458 }
    ],
    QC: [
      { lat: 45.5017, lng: -73.5673 },
      { lat: 45.5242, lng: -73.5816 },
      { lat: 45.5268, lng: -73.5986 },
      { lat: 45.5186, lng: -73.6088 },
      { lat: 45.5458, lng: -73.5812 },
      { lat: 45.4926, lng: -73.5594 },
      { lat: 45.4848, lng: -73.5966 },
      { lat: 45.4586, lng: -73.5678 },
      { lat: 46.8142, lng: -71.2248 },
      { lat: 46.8036, lng: -71.2264 }
    ],
    NS: [
      { lat: 44.6478, lng: -63.5728 },
      { lat: 44.6348, lng: -63.5812 },
      { lat: 44.6612, lng: -63.5926 },
      { lat: 44.6458, lng: -63.5964 },
      { lat: 44.6486, lng: -63.6114 },
      { lat: 44.6664, lng: -63.5668 },
      { lat: 44.6516, lng: -63.5464 },
      { lat: 44.7318, lng: -63.6562 },
      { lat: 44.6596, lng: -63.6542 },
      { lat: 44.6698, lng: -63.5426 }
    ]
  },
  givenNames: CA_GIVEN_NAMES,
  familyNames: CA_FAMILY_NAMES,
  phonePrefixes: {
    ON: ['416', '647', '437', '613', '905', '289', '519'],
    BC: ['604', '778', '236', '250'],
    AB: ['403', '587', '780', '825'],
    QC: ['514', '438', '418', '450', '819'],
    NS: ['902', '782']
  },
  jitter: 0.018,
  timeoutMs: 20000,
  nameStyle: 'western',
  nativeJoiner: ' ',

  matchCountry (address) {
    return matchCountryCode(address, this.countryCode)
  },

  matchesSubregion (subregionId, address, data) {
    const iso = String(address['ISO3166-2-lvl4'] || '').toUpperCase()
    if (iso === `CA-${subregionId}`) {
      return true
    }

    return matchesKeywords(this.keywords[subregionId], address, data)
  },

  resolveStreet (address, stage, data = {}) {
    return resolveDefaultStreet(address, stage, { allowAmenityInRelaxed: false, data })
  },

  resolveLocality (address) {
    return pickLatinFirst(
      address.city,
      address.town,
      address.municipality,
      address.village,
      address.city_district,
      address.suburb
    )
  },

  resolveDistrict (address) {
    return pickLatinFirst(
      address.suburb,
      address.borough,
      address.city_district,
      address.neighbourhood,
      address.quarter,
      address.county
    )
  },

  resolveAdmin (address, subregionId = '') {
    return CA_PROVINCE_NAMES[subregionId] || pickLatinFirst(address.state, address.province, address.region)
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

  format ({ street, locality, district, admin, postalCode, country, subregionId }) {
    const provCode = CA_PROVINCE_NAMES[subregionId] ? subregionId : admin
    const stateLine = joinNonEmpty([provCode, postalCode !== 'N/A' ? postalCode : ''], ' ')
    return joinNonEmpty([
      street,
      joinNonEmpty([locality || district, stateLine], ', '),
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
    const prefixes = this.phonePrefixes[subregionId] || this.phonePrefixes.ON
    const prefix = pick(prefixes, randomFn)
    const provinceName = CA_PROVINCE_NAMES[subregionId] || subregionId || 'Canada'
    const exchange = buildValidNanpExchange(randomFn)
    const line = String(1000 + randomIndex(8990, randomFn))
    const phone = `+1 (${prefix}) ${exchange}-${line}`

    return {
      prefix,
      callingCode: '+1',
      national: `${prefix}${exchange}${line}`,
      phone,
      explanation: `Uses valid Canadian NANP area codes for ${provinceName} avoiding reserved 555/N11 exchanges.`
    }
  }
}
