import { defaultRandom, formatStreet, getHouseNumber, pickFirst, randomIndex, stripDiacritics } from '../services/formatters.js'

const NON_LATIN_SCRIPT_PATTERN = /[\u0590-\u0DFF\u0E00-\u0E7F\u1100-\u11FF\u3040-\u30FF\u3130-\u318F\u3400-\u9FFF\uAC00-\uD7AF\uF900-\uFAFF]/u

export function hasNonLatinScript (value) {
  return NON_LATIN_SCRIPT_PATTERN.test(String(value ?? ''))
}

export function pickLatinFirst (...values) {
  for (const value of values) {
    if (typeof value === 'string' && value.trim() && !hasNonLatinScript(value)) {
      return value.trim()
    }
  }

  return pickFirst(...values)
}

export function resolveEnglishNamedetail (data = {}) {
  const details = data?.namedetails || {}
  const candidates = [
    details['name:en'],
    details.int_name,
    details['official_name:en'],
    details['alt_name:en']
  ]

  for (const candidate of candidates) {
    if (typeof candidate === 'string' && candidate.trim() && !hasNonLatinScript(candidate)) {
      return candidate.trim()
    }
  }

  return ''
}

export function normalizeText (value) {
  return stripDiacritics(String(value ?? ''))
    .normalize('NFC')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim()
}

export function collectParts (address = {}, data = {}) {
  return [
    data.display_name,
    data.name,
    data.namedetails?.name,
    address.country,
    address.state,
    address.region,
    address.province,
    address.city,
    address.town,
    address.county,
    address.city_district,
    address.state_district,
    address.suburb,
    address.borough,
    address.neighbourhood,
    address.quarter,
    address.village,
    address.road,
    address.amenity,
    address.building,
    address['ISO3166-2-lvl4'],
    address['ISO3166-2-lvl3']
  ]
}

export function matchesKeywords (keywords, address, data) {
  if (!keywords?.length) {
    return true
  }

  const haystack = collectParts(address, data)
    .map(normalizeText)
    .filter(Boolean)
    .join(' ')

  return keywords.some(keyword => haystack.includes(normalizeText(keyword)))
}

export function amenityName (address) {
  return pickLatinFirst(
    address.building,
    address.amenity,
    address.shop,
    address.office,
    address.tourism,
    address.leisure,
    address.attraction
  )
}

export function resolveDefaultStreet (address, stage, {
  allowAmenityInStrict = false,
  allowAmenityInRelaxed = true,
  data = {}
} = {}) {
  const strictStreet = formatStreet(address)
  if (strictStreet && !hasNonLatinScript(strictStreet)) {
    return strictStreet
  }

  const englishDetail = resolveEnglishNamedetail(data)
  if (strictStreet && hasNonLatinScript(strictStreet) && englishDetail) {
    const house = getHouseNumber(address)
    if (house && !hasNonLatinScript(house) && !englishDetail.includes(house)) {
      return `${house} ${englishDetail}`
    }
    return englishDetail
  }

  if (strictStreet) {
    return strictStreet
  }

  if (allowAmenityInStrict || (stage === 'relaxed' && allowAmenityInRelaxed)) {
    return pickLatinFirst(amenityName(address), englishDetail)
  }

  return ''
}

export function matchCountryCode (address, countryCode, extraCodes = []) {
  const code = (address.country_code || '').toLowerCase()
  return code === countryCode || extraCodes.includes(code)
}

export function randomDigits (length, randomFn = defaultRandom) {
  return Array.from({ length }, () => randomIndex(10, randomFn)).join('')
}

export function pick (values, randomFn = defaultRandom) {
  return values[randomIndex(values.length, randomFn)]
}

const BLOCKED_NANP_EXCHANGES = new Set(['555', '900', '958', '959', '976'])

export function buildValidNanpExchange (randomFn = defaultRandom) {
  for (let attempt = 0; attempt < 12; attempt += 1) {
    const first = 2 + randomIndex(8, randomFn)
    const second = randomIndex(10, randomFn)
    const third = randomIndex(10, randomFn)
    const candidate = `${first}${second}${third}`
    if (second === 1 && third === 1) {
      continue
    }
    if (BLOCKED_NANP_EXCHANGES.has(candidate)) {
      continue
    }
    return candidate
  }

  return '342'
}

export function toPublicConfig (region) {
  return {
    id: region.id,
    label: region.label,
    nativeLabel: region.nativeLabel,
    shortLabel: region.shortLabel || region.label,
    flag: region.flag || '',
    countryCode: region.countryCode,
    languageHeader: region.languageHeader,
    subregionLabel: region.subregionLabel,
    subregionLabelNative: region.subregionLabelNative,
    adminLabel: region.adminLabel,
    adminLabelNative: region.adminLabelNative,
    postalLabel: region.postalLabel,
    postalLabelNative: region.postalLabelNative
  }
}
