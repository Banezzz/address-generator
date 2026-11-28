export function escapeHtml (value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;')
}

export function pickFirst (...values) {
  for (const value of values) {
    if (typeof value === 'string' && value.trim()) {
      return value.trim()
    }
  }
  return ''
}

export function joinNonEmpty (parts, separator = ', ') {
  return parts.filter(part => typeof part === 'string' && part.trim()).join(separator)
}

export function getLocality (address) {
  return pickFirst(
    address.city,
    address.town,
    address.village,
    address.municipality,
    address.city_district,
    address.suburb,
    address.hamlet
  )
}

export function getDistrict (address) {
  return pickFirst(
    address.city_district,
    address.suburb,
    address.borough,
    address.quarter,
    address.neighbourhood,
    address.county,
    address.district
  )
}

export function getRoad (address) {
  return pickFirst(
    address.road,
    address.pedestrian,
    address.footway,
    address.street,
    address.residential,
    address.path
  )
}

export function getHouseNumber (address) {
  return pickFirst(address.house_number, address.block, address.building)
}

export function formatStreet (address) {
  const house = getHouseNumber(address)
  const road = getRoad(address)
  if (house && road) return `${house} ${road}`
  return pickFirst(road, house, address.building)
}

export function formatCoordinates (lat, lng) {
  return `${Number(lat).toFixed(6)}, ${Number(lng).toFixed(6)}`
}

export function stripDiacritics (value) {
  return String(value ?? '')
    .replace(/ı/g, 'i')
    .replace(/İ/g, 'I')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .replace(/ß/g, 'ss')
    .replace(/æ/g, 'ae')
    .replace(/Æ/g, 'AE')
    .replace(/œ/g, 'oe')
    .replace(/Œ/g, 'OE')
    .replace(/ø/g, 'o')
    .replace(/Ø/g, 'O')
    .replace(/ł/g, 'l')
    .replace(/Ł/g, 'L')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
}

export function defaultRandom () {
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    const buffer = new Uint32Array(1)
    crypto.getRandomValues(buffer)
    return buffer[0] / 4294967296
  }

  return Math.random()
}

export function randomIndex (length, randomFn = defaultRandom) {
  if (!length || length <= 1) {
    return 0
  }

  return Math.min(length - 1, Math.floor(randomFn() * length))
}

export function slugify (value) {
  return stripDiacritics(value)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export function getShortLabel (text) {
  return String(text ?? '').split('/')[0].trim()
}

export function maybePostal (value) {
  const text = String(value ?? '').trim()
  return text || 'N/A'
}

export function htmlToPlainText (raw) {
  return String(raw ?? '')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(p|div|li|tr|h[1-6])>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#0?39;/gi, "'")
    .replace(/\r\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}
