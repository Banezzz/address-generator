import { getRegion } from '../regions/index.js'
import { defaultRandom, randomIndex, stripDiacritics } from './formatters.js'

export function buildProfile ({ regionId, subregionId, excludeName = '', randomFn = defaultRandom }) {
  const region = getRegion(regionId)
  if (!region) {
    throw new Error(`Unknown region: ${regionId}`)
  }

  const person = pickPerson(region, { excludeName, randomFn })
  const phoneDetails = region.buildPhone(subregionId)
  const callingCode = phoneDetails.callingCode || (phoneDetails.phone.match(/^\+\d+/)?.[0] || '')
  const phoneNational = phoneDetails.national || phoneDetails.phone.replace(callingCode, '').replace(/\D+/g, '')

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
    phone: phoneDetails.phone,
    phoneNational,
    callingCode,
    phonePrefix: phoneDetails.prefix,
    phoneExplanation: phoneDetails.explanation,
    phoneCopyValue: phoneDetails.phone
  }
}

function pickPerson (region, { excludeName = '', randomFn = defaultRandom } = {}) {
  const normalizedExclude = String(excludeName || '').trim().toLowerCase()

  if (region.givenNames?.length && region.familyNames?.length) {
    for (let attempt = 0; attempt < 8; attempt += 1) {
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

      if (!normalizedExclude || !matchesExcludedName(region, person, normalizedExclude)) {
        return person
      }
    }
  }

  const bucket = region.names
  if (!bucket?.length) {
    throw new Error(`No name bucket configured for region ${region.id}`)
  }

  for (let attempt = 0; attempt < 6; attempt += 1) {
    const person = bucket[randomIndex(bucket.length, randomFn)]
    if (!normalizedExclude || !matchesExcludedName(region, person, normalizedExclude)) {
      return person
    }
  }

  return bucket[randomIndex(bucket.length, randomFn)]
}

function matchesExcludedName (region, person, normalizedExclude) {
  const fullLatin = region.buildFullName(person, false).trim().toLowerCase()
  const fullNative = region.buildFullName(person, true).trim().toLowerCase()
  return fullLatin === normalizedExclude || fullNative === normalizedExclude
}
