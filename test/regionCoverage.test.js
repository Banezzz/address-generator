import { describe, expect, it } from 'vitest'
import { REGION_CONFIGS, getRegion, getSubregionOptions } from '../src/config/regions.js'
import { getSeedCoordinates } from '../src/config/seeds.js'
import { REGION_ADDRESS_TIMEOUT_MS, REGION_JITTER } from '../src/services/address/constants.js'
import { formatAddressByRegion } from '../src/services/address/addressFormatter.js'
import { getRandomLocation } from '../src/services/address/seedSelector.js'
import { buildProfile } from '../src/services/profile.js'

describe('region coverage', () => {
  it('wires every published region with subregions, seeds, profile, and formatting', () => {
    expect(REGION_CONFIGS.map(region => region.id)).toEqual([
      'US',
      'US_TAX_FREE',
      'HK',
      'SG',
      'JP',
      'TW',
      'TH',
      'VN',
      'KR',
      'IN',
      'TR'
    ])

    for (const region of REGION_CONFIGS) {
      const subregions = getSubregionOptions(region.id)
      expect(subregions.length, `${region.id} should have subregions`).toBeGreaterThan(0)

      for (const subregion of subregions) {
        const seeds = getSeedCoordinates(region.id, subregion.id)
        expect(seeds.length, `${region.id}/${subregion.id} should have seeds`).toBeGreaterThan(0)
        expect(seeds[0]).toEqual(expect.objectContaining({
          lat: expect.any(Number),
          lng: expect.any(Number)
        }))
      }

      const profile = buildProfile({
        regionId: region.id,
        subregionId: subregions[0].id
      })
      expect(profile.phone).toMatch(/^\+/)
      expect(profile.fullNameLatin).toBeTruthy()
      expect(profile.fullNameNative).toBeTruthy()

      const formatted = formatAddressByRegion(region.id, {
        street: '1 Example Street',
        locality: 'Example Locality',
        district: 'Example District',
        admin: 'Example Admin',
        postalCode: '12345',
        country: region.label,
        subregionLabel: subregions[0].label,
        subregionId: subregions[0].id
      })
      expect(formatted).toContain('1 Example Street')
    }
  })

  it('gives Korea a timeout and jitter like the other dense Asian cities', () => {
    expect(REGION_ADDRESS_TIMEOUT_MS.KR).toBe(25000)
    expect(REGION_JITTER.KR).toBe(0.015)
  })

  it('gives India a timeout and jitter for large metro areas', () => {
    expect(REGION_ADDRESS_TIMEOUT_MS.IN).toBe(25000)
    expect(REGION_JITTER.IN).toBe(0.02)
  })

  it('gives Türkiye a timeout and jitter for urban centers', () => {
    expect(REGION_ADDRESS_TIMEOUT_MS.TR).toBe(22000)
    expect(REGION_JITTER.TR).toBe(0.016)
  })

  it('provides expanded combinatorial name pools and applies jitter to HK strict attempts', () => {
    for (const config of REGION_CONFIGS) {
      const region = getRegion(config.id)
      const minPoolSize = config.id === 'US' || config.id === 'US_TAX_FREE' ? 64 : 48
      expect(region.givenNames.length, `${config.id} givenNames`).toBeGreaterThanOrEqual(minPoolSize)
      expect(region.familyNames.length, `${config.id} familyNames`).toBeGreaterThanOrEqual(minPoolSize)
    }

    const hkSeed0 = getSeedCoordinates('HK', 'HKI', 'subregion')[0]
    const hkStrictLocation = getRandomLocation({
      regionId: 'HK',
      subregionId: 'HKI',
      scope: 'subregion',
      stage: 'strict',
      attempt: 0,
      retry: 0,
      seedOffset: 0,
      randomFn: () => 0.9
    })
    expect(hkStrictLocation.lat !== hkSeed0.lat || hkStrictLocation.lng !== hkSeed0.lng).toBe(true)
  })

  it('requests English Nominatim labels across every region', () => {
    for (const config of REGION_CONFIGS) {
      expect(config.languageHeader, `${config.id} languageHeader`).toMatch(/^en(?:-|$|,)/i)
      expect(config.languageHeader, `${config.id} excludes non-Latin Accept-Language`).not.toMatch(/\b(zh|ja|ko|th|vi|hi|tr)\b/i)
    }
  })
})
