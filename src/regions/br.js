import { getHouseNumber, getRoad, joinNonEmpty, randomIndex } from '../services/formatters.js'
import { matchCountryCode, matchesKeywords, pick, pickLatinFirst, randomDigits, resolveDefaultStreet } from './helpers.js'
import { BR_FAMILY_NAMES, BR_GIVEN_NAMES } from './names/br.js'

export const BR_AREAS = [
  { id: 'SAO_PAULO', label: 'São Paulo (SP)' },
  { id: 'RIO', label: 'Rio de Janeiro (RJ)' },
  { id: 'BRASILIA', label: 'Brasília (DF)' },
  { id: 'BELO_HORIZONTE', label: 'Belo Horizonte (MG)' },
  { id: 'CURITIBA', label: 'Curitiba (PR)' }
]

const BR_STATE_INFO = {
  SAO_PAULO: { code: 'SP', name: 'São Paulo' },
  RIO: { code: 'RJ', name: 'Rio de Janeiro' },
  BRASILIA: { code: 'DF', name: 'Distrito Federal' },
  BELO_HORIZONTE: { code: 'MG', name: 'Minas Gerais' },
  CURITIBA: { code: 'PR', name: 'Paraná' }
}

export const region = {
  id: 'BR',
  label: 'Brazil',
  nativeLabel: '巴西',
  shortLabel: 'Brazil',
  flag: '🇧🇷',
  countryCode: 'br',
  languageHeader: 'en-US,en;q=0.9',
  subregionLabel: 'City',
  subregionLabelNative: '城市',
  adminLabel: 'State',
  adminLabelNative: '州',
  postalLabel: 'CEP',
  postalLabelNative: '邮编',
  subregions: BR_AREAS,
  keywords: {
    SAO_PAULO: ['sao paulo', 'br-sp', 'pinheiros', 'vila mariana', 'itaim bibi', 'moema', 'perdizes', 'consolacao', 'bela vista', 'tatuape'],
    RIO: ['rio de janeiro', 'br-rj', 'botafogo', 'copacabana', 'ipanema', 'flamengo', 'tijuca', 'laranjeiras', 'leblon', 'catete'],
    BRASILIA: ['brasilia', 'distrito federal', 'br-df', 'asa sul', 'asa norte', 'aguas claras', 'lago sul', 'sudoeste', 'taguatinga', 'guara'],
    BELO_HORIZONTE: ['belo horizonte', 'br-mg', 'savassi', 'lourdes', 'funcionarios', 'santo agostinho', 'sion', 'buritis', 'anchieta'],
    CURITIBA: ['curitiba', 'br-pr', 'batel', 'agua verde', 'bigorrilho', 'juveve', 'cabral', 'reboucas', 'merces', 'portao']
  },
  seeds: {
    SAO_PAULO: [
      { lat: -23.5614, lng: -46.6558 },
      { lat: -23.5668, lng: -46.6912 },
      { lat: -23.5882, lng: -46.6346 },
      { lat: -23.6018, lng: -46.6624 },
      { lat: -23.5842, lng: -46.6784 },
      { lat: -23.5368, lng: -46.6742 },
      { lat: -23.5532, lng: -46.6584 },
      { lat: -23.5028, lng: -46.6256 },
      { lat: -23.5408, lng: -46.5762 },
      { lat: -23.5676, lng: -46.6678 }
    ],
    RIO: [
      { lat: -22.9519, lng: -43.1856 },
      { lat: -22.9698, lng: -43.1868 },
      { lat: -22.9838, lng: -43.2048 },
      { lat: -22.9332, lng: -43.1764 },
      { lat: -22.9248, lng: -43.2324 },
      { lat: -22.9348, lng: -43.1892 },
      { lat: -22.9035, lng: -43.1796 },
      { lat: -22.9842, lng: -43.2226 },
      { lat: -22.9258, lng: -43.1768 },
      { lat: -22.9164, lng: -43.2468 }
    ],
    BRASILIA: [
      { lat: -15.8086, lng: -47.8938 },
      { lat: -15.7634, lng: -47.8868 },
      { lat: -15.7984, lng: -47.9248 },
      { lat: -15.8396, lng: -48.0268 },
      { lat: -15.8412, lng: -47.8764 },
      { lat: -15.8236, lng: -47.9792 },
      { lat: -15.8328, lng: -48.0558 },
      { lat: -15.7448, lng: -47.9112 },
      { lat: -15.7916, lng: -47.9368 },
      { lat: -15.8056, lng: -47.9412 }
    ],
    BELO_HORIZONTE: [
      { lat: -19.9368, lng: -43.9352 },
      { lat: -19.9312, lng: -43.9446 },
      { lat: -19.9191, lng: -43.9386 },
      { lat: -19.9342, lng: -43.9278 },
      { lat: -19.9284, lng: -43.9516 },
      { lat: -19.9156, lng: -43.9168 },
      { lat: -19.9154, lng: -43.9786 },
      { lat: -19.9512, lng: -43.9318 },
      { lat: -19.9718, lng: -43.9668 },
      { lat: -19.9486, lng: -43.9248 }
    ],
    CURITIBA: [
      { lat: -25.4418, lng: -49.2864 },
      { lat: -25.4296, lng: -49.2712 },
      { lat: -25.4536, lng: -49.2882 },
      { lat: -25.4342, lng: -49.3016 },
      { lat: -25.4126, lng: -49.2618 },
      { lat: -25.4058, lng: -49.2528 },
      { lat: -25.4464, lng: -49.2642 },
      { lat: -25.4218, lng: -49.2916 },
      { lat: -25.4748, lng: -49.2932 },
      { lat: -25.4354, lng: -49.2468 }
    ]
  },
  givenNames: BR_GIVEN_NAMES,
  familyNames: BR_FAMILY_NAMES,
  phonePrefixes: {
    SAO_PAULO: ['11'],
    RIO: ['21'],
    BRASILIA: ['61'],
    BELO_HORIZONTE: ['31'],
    CURITIBA: ['41']
  },
  jitter: 0.016,
  timeoutMs: 22000,
  nameStyle: 'given-family',
  nativeJoiner: ' ',

  matchCountry (address) {
    return matchCountryCode(address, this.countryCode)
  },

  matchesSubregion (subregionId, address, data) {
    return matchesKeywords(this.keywords[subregionId], address, data)
  },

  resolveStreet (address, stage, data = {}) {
    const road = getRoad(address)
    const house = getHouseNumber(address)
    if (road && house) {
      return `${road}, ${house}`
    }

    return resolveDefaultStreet(address, stage, { data })
  },

  resolveLocality (address) {
    return pickLatinFirst(
      address.city,
      address.town,
      address.municipality,
      address.village
    )
  },

  resolveDistrict (address) {
    return pickLatinFirst(
      address.suburb,
      address.city_district,
      address.quarter,
      address.neighbourhood
    )
  },

  resolveAdmin (address, subregionId = '') {
    return pickLatinFirst(
      address.state,
      BR_STATE_INFO[subregionId]?.name
    )
  },

  resolvePostalCode (address) {
    const text = String(address.postcode ?? '').trim()
    return text || 'N/A'
  },

  isValid ({ street, locality, district, admin, postal, stage }) {
    return stage === 'relaxed'
      ? Boolean(admin && (locality || district) && street)
      : Boolean(admin && (locality || district) && street && postal !== 'N/A')
  },

  format ({ street, locality, district, admin, postalCode, country, subregionId }) {
    const stateCode = BR_STATE_INFO[subregionId]?.code || admin
    const cityName = locality || district
    const cityState = cityName && stateCode && cityName !== stateCode
      ? `${cityName} - ${stateCode}`
      : (cityName || stateCode)

    return joinNonEmpty([
      street,
      district && district !== cityName ? district : '',
      cityState,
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
    const prefixes = this.phonePrefixes[subregionId] || ['11']
    const ddd = pick(prefixes, randomFn)
    const areaLabel = this.subregions.find(option => option.id === subregionId)?.label || subregionId || 'Brazil'
    const first = 6 + randomIndex(4, randomFn)
    const mid = `9${first}${randomDigits(3, randomFn)}`
    const tail = randomDigits(4, randomFn)
    const phone = `+55 ${ddd} ${mid}-${tail}`

    return {
      prefix: ddd,
      callingCode: '+55',
      national: `${ddd}${mid}${tail}`,
      phone,
      explanation: `Uses 11-digit Brazilian ANATEL mobile numbers (DDD ${ddd} + 9xxxx-xxxx) for ${areaLabel}.`
    }
  }
}
