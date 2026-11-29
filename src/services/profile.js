import { getRegion } from '../regions/index.js'
import { defaultRandom, randomIndex, stripDiacritics } from './formatters.js'
import { hashSeenValue, normalizeSeenText } from './seenHash.js'

export function buildProfile ({
  regionId,
  subregionId,
  excludeName = '',
  excludeNames = [],
  excludedNameHashes = [],
  excludedNamePartHashes = [],
  randomFn = defaultRandom
}) {
  const region = getRegion(regionId)
  if (!region) {
    throw new Error(`Unknown region: ${regionId}`)
  }

  const person = pickPerson(region, {
    excludeName,
    excludeNames,
    excludedNameHashes,
    excludedNamePartHashes,
    randomFn
  })
  const phoneDetails = region.buildPhone(subregionId, randomFn)
  const callingCode = phoneDetails.callingCode || (phoneDetails.phone.match(/^\+\d+/)?.[0] || '')
  const phoneNational = phoneDetails.national || phoneDetails.phone.replace(callingCode, '').replace(/\D+/g, '')
  const { birthDate, birthDateAlt } = buildBirthDate(regionId, randomFn)

  return {
    regionId,
    regionLabel: region.label,
    familyNameNative: person.nativeFamily || person.family || person.latinFamily,
    givenNameNative: person.nativeGiven || person.given || person.latinGiven,
    familyNameLatin: person.latinFamily || person.family || stripDiacritics(person.nativeFamily || ''),
    givenNameLatin: person.latinGiven || person.given || stripDiacritics(person.nativeGiven || ''),
    fullNameNative: region.buildFullName(person, true),
    fullNameLatin: region.buildFullName(person, false),
    gender: person.gender,
    birthDate,
    birthDateAlt,
    phone: phoneDetails.phone,
    phoneNational,
    callingCode,
    phonePrefix: phoneDetails.prefix,
    phoneExplanation: phoneDetails.explanation,
    phoneCopyValue: phoneDetails.phone
  }
}

function buildBirthDate (regionId, randomFn = defaultRandom) {
  const year = new Date().getUTCFullYear() - (22 + randomIndex(27, randomFn))
  const month = String(1 + randomIndex(12, randomFn)).padStart(2, '0')
  const day = String(1 + randomIndex(28, randomFn)).padStart(2, '0')
  const birthDate = `${year}-${month}-${day}`
  const birthDateAlt = (regionId === 'US' || regionId === 'US_TAX_FREE')
    ? `${month}/${day}/${year}`
    : `${day}/${month}/${year}`

  return { birthDate, birthDateAlt }
}

function pickPerson (region, {
  excludeName = '',
  excludeNames = [],
  excludedNameHashes = [],
  excludedNamePartHashes = [],
  randomFn = defaultRandom
} = {}) {
  const exclusion = buildExclusionSets({
    excludeName,
    excludeNames,
    excludedNameHashes,
    excludedNamePartHashes
  })

  if (region.givenNames?.length && region.familyNames?.length) {
    let fallbackPerson = null
    for (let attempt = 0; attempt < 24; attempt += 1) {
      const given = region.givenNames[randomIndex(region.givenNames.length, randomFn)]
      const family = region.familyNames[randomIndex(region.familyNames.length, randomFn)]
      const person = {
        given: given.latin ?? given.native,
        family: family.latin ?? family.native,
        nativeGiven: given.native ?? given.latin,
        nativeFamily: family.native ?? family.latin,
        latinGiven: given.latin ?? given.native,
        latinFamily: family.latin ?? family.native,
        gender: given.gender
      }

      if (matchesExcludedFullName(region, person, exclusion)) {
        continue
      }

      fallbackPerson = fallbackPerson || person
      if (attempt < 14 && matchesExcludedPart(person, exclusion)) {
        continue
      }

      return person
    }

    if (fallbackPerson) {
      return fallbackPerson
    }
  }

  const bucket = region.names
  if (!bucket?.length) {
    throw new Error(`No name bucket configured for region ${region.id}`)
  }

  for (let attempt = 0; attempt < 12; attempt += 1) {
    const person = bucket[randomIndex(bucket.length, randomFn)]
    if (!matchesExcludedFullName(region, person, exclusion)) {
      return person
    }
  }

  return bucket[randomIndex(bucket.length, randomFn)]
}

function buildExclusionSets ({
  excludeName = '',
  excludeNames = [],
  excludedNameHashes = [],
  excludedNamePartHashes = []
}) {
  const rawNames = [excludeName, ...(Array.isArray(excludeNames) ? excludeNames : [])]
    .map(normalizeSeenText)
    .filter(Boolean)

  const fullTexts = new Set(rawNames)
  const fullHashes = new Set((excludedNameHashes || []).filter(Boolean))
  for (const name of rawNames) {
    const hash = hashSeenValue(name)
    if (hash) {
      fullHashes.add(hash)
    }
  }

  const partHashes = new Set((excludedNamePartHashes || []).slice(0, 16).filter(Boolean))
  for (const name of rawNames.slice(0, 4)) {
    for (const token of name.split(/\s+/)) {
      if (token.length >= 2) {
        const tokenHash = hashSeenValue(token)
        if (tokenHash) {
          partHashes.add(tokenHash)
        }
      }
    }
  }

  return { fullTexts, fullHashes, partHashes }
}

function matchesExcludedFullName (region, person, exclusion) {
  if (!exclusion.fullTexts.size && !exclusion.fullHashes.size) {
    return false
  }

  const fullLatin = normalizeSeenText(region.buildFullName(person, false))
  const fullNative = normalizeSeenText(region.buildFullName(person, true))

  return [fullLatin, fullNative].some(value => {
    if (!value) {
      return false
    }
    return exclusion.fullTexts.has(value) || exclusion.fullHashes.has(hashSeenValue(value))
  })
}

function matchesExcludedPart (person, exclusion) {
  if (!exclusion.partHashes.size) {
    return false
  }

  return [
    person.latinGiven,
    person.latinFamily,
    person.nativeGiven,
    person.nativeFamily
  ].some(value => {
    const hash = hashSeenValue(value)
    return Boolean(hash && exclusion.partHashes.has(hash))
  })
}
