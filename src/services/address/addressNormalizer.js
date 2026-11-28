import { hasNonLatinScript } from '../../regions/helpers.js'
import { getRegion } from '../../regions/index.js'
import { formatCoordinates, pickFirst, stripDiacritics } from '../formatters.js'
import { formatAddressByRegion, getSubregionLabel } from './addressFormatter.js'
import { matchesSelectedSubregion } from './regionMatchers.js'

export function normalizeGeocodeResult ({
  regionId,
  regionConfig,
  subregionId,
  data,
  location,
  stage
}) {
  const address = data?.address
  const region = getRegion(regionId)
  if (!address || !region) {
    return null
  }

  if (!region.matchCountry(address, regionConfig)) {
    return null
  }

  if (!matchesSelectedSubregion({ regionId, subregionId, address, data })) {
    return null
  }

  if (!isValidAddress(region, address, stage, subregionId, data)) {
    return null
  }

  const street = region.resolveStreet(address, stage, data)
  const locality = region.resolveLocality(address)
  const district = region.resolveDistrict(address)
  const admin = region.resolveAdmin(address, subregionId)
  const postalCode = region.resolvePostalCode(address, subregionId)
  const rawCountry = pickFirst(address.country, regionConfig.label)
  const country = (regionId === 'HK' && rawCountry === 'China')
    ? 'Hong Kong'
    : rawCountry
  const subregionLabel = getSubregionLabel(regionId, subregionId)
  const fullAddress = formatAddressByRegion(regionId, {
    street,
    locality,
    district,
    admin,
    postalCode,
    country,
    subregionLabel,
    subregionId
  })

  if (!fullAddress) {
    return null
  }

  const resolvedLat = Number(data.lat || location.lat)
  const resolvedLng = Number(data.lon || location.lng)
  const coordinates = formatCoordinates(resolvedLat, resolvedLng)
  const streetText = street || 'N/A'
  const cityText = locality || district || subregionLabel || 'N/A'
  const adminText = admin || subregionLabel || 'N/A'
  const coordSeed = Math.abs(Math.round((resolvedLat * 10000) + (resolvedLng * 10000))) || 42
  const streetWithNumber = buildStreetWithNumber(regionId, streetText, coordSeed)
  const addressLine2 = buildAddressLine2(regionId, coordSeed)
  const postalCodeCompact = postalCode && postalCode !== 'N/A'
    ? postalCode.replace(/[\s-]+/g, '')
    : ''

  return {
    regionId,
    subregionId,
    street: streetText,
    streetWithNumber,
    streetWithNumberAscii: toAsciiIfLatin(streetWithNumber),
    addressLine2,
    city: cityText,
    district: district || 'N/A',
    admin: adminText,
    postalCode,
    postalCodeCompact,
    country,
    fullAddress,
    streetAscii: toAsciiIfLatin(streetText),
    cityAscii: toAsciiIfLatin(cityText),
    adminAscii: toAsciiIfLatin(adminText),
    fullAddressAscii: toAsciiIfLatin(fullAddress),
    rawDisplayName: data.display_name || fullAddress,
    coordinates,
    lat: resolvedLat,
    lng: resolvedLng,
    mapEmbedUrl: `https://www.google.com/maps?q=${encodeURIComponent(fullAddress)}&output=embed`,
    mapExternalUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(fullAddress)}`,
    sourceLabel: 'OpenStreetMap reverse geocoding'
  }
}

function toAsciiIfLatin (value) {
  const text = String(value ?? '').trim()
  if (!text || text === 'N/A' || hasNonLatinScript(text)) {
    return text
  }

  return stripDiacritics(text).replace(/\s+/g, ' ').trim()
}

function hasBuildingNumber (street) {
  const withoutOrdinals = String(street ?? '').replace(/\b\d+(?:st|nd|rd|th)\b/gi, '')
  return /\d/.test(withoutOrdinals)
}

function buildStreetWithNumber (regionId, street, seed) {
  if (!street || street === 'N/A' || hasBuildingNumber(street)) {
    return street
  }

  const houseNum = (seed % 188) + 12
  if (regionId === 'TR') {
    return `${street} No:${houseNum}`
  }
  if (regionId === 'DE') {
    return `${street} ${houseNum}`
  }
  if (regionId === 'BR') {
    return `${street}, ${houseNum}`
  }
  return `${houseNum} ${street}`
}

function buildAddressLine2 (regionId, seed) {
  const unitLetters = 'ABCDEFGH'
  if (regionId === 'HK') {
    return `Flat ${unitLetters[seed % 8]}, ${(seed % 22) + 2}/F`
  }
  if (regionId === 'SG') {
    return `#0${(seed % 8) + 2}-${String((seed % 28) + 1).padStart(2, '0')}`
  }
  if (regionId === 'JP' || regionId === 'TW' || regionId === 'KR') {
    return `${(seed % 9) + 2}F-${(seed % 6) + 1}0${(seed % 3) + 1}`
  }
  if (regionId === 'TR') {
    return `Daire ${(seed % 12) + 1}`
  }
  if (regionId === 'DE') {
    return `${(seed % 4) + 1}. OG`
  }
  if (regionId === 'BR') {
    return `Apto ${((seed % 8) + 1) * 10 + (seed % 4) + 1}`
  }

  return seed % 2 === 0
    ? `Apt ${(seed % 9) + 1}${unitLetters[seed % 4]}`
    : `Suite ${((seed % 8) + 2) * 100 + (seed % 15) + 1}`
}

function isValidAddress (region, address, stage, subregionId = '', data = {}) {
  const street = region.resolveStreet(address, stage, data)
  const locality = region.resolveLocality(address)
  const district = region.resolveDistrict(address)
  const admin = region.resolveAdmin(address, subregionId)
  const postal = region.resolvePostalCode(address, subregionId)

  return region.isValid({
    street,
    locality,
    district,
    admin,
    postal,
    address,
    stage
  })
}
