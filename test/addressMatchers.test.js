import { describe, expect, it } from 'vitest'
import { matchesSelectedSubregion } from '../src/services/address/regionMatchers.js'

describe('matchesSelectedSubregion', () => {
  it('matches US states explicitly instead of relying on seeds', () => {
    expect(matchesSelectedSubregion({
      regionId: 'US',
      subregionId: 'CA',
      address: {
        state: 'California'
      },
      data: {
        display_name: 'Los Angeles, California, United States'
      }
    })).toBe(true)

    expect(matchesSelectedSubregion({
      regionId: 'US',
      subregionId: 'NV',
      address: {
        state: 'California'
      },
      data: {
        display_name: 'Los Angeles, California, United States'
      }
    })).toBe(false)
  })

  it('uses explicit keyword rules for Japan areas', () => {
    expect(matchesSelectedSubregion({
      regionId: 'JP',
      subregionId: 'TOKYO',
      address: {
        city: 'Shibuya',
        state: 'Tokyo'
      },
      data: {
        display_name: 'Shibuya, Tokyo, Japan'
      }
    })).toBe(true)

    expect(matchesSelectedSubregion({
      regionId: 'JP',
      subregionId: 'OSAKA',
      address: {
        city: 'Shibuya',
        state: 'Tokyo'
      },
      data: {
        display_name: 'Shibuya, Tokyo, Japan'
      }
    })).toBe(false)
  })

  it('normalizes accented text when matching Vietnam areas', () => {
    expect(matchesSelectedSubregion({
      regionId: 'VN',
      subregionId: 'DANANG',
      address: {
        city: 'Đà Nẵng'
      },
      data: {
        display_name: 'Hải Châu, Đà Nẵng, Việt Nam'
      }
    })).toBe(true)
  })

  it('matches Hong Kong island names in Chinese', () => {
    expect(matchesSelectedSubregion({
      regionId: 'HK',
      subregionId: 'HKI',
      address: {
        city_district: '香港島',
        suburb: '中環'
      },
      data: {
        display_name: '中環, 中西區, 香港島, 香港'
      }
    })).toBe(true)

    expect(matchesSelectedSubregion({
      regionId: 'HK',
      subregionId: 'KLN',
      address: {
        city_district: '香港島',
        suburb: '中環'
      },
      data: {
        display_name: '中環, 中西區, 香港島, 香港'
      }
    })).toBe(false)
  })

  it('keeps Hangul when matching Korea areas', () => {
    expect(matchesSelectedSubregion({
      regionId: 'KR',
      subregionId: 'SEOUL',
      address: {
        city: '서울특별시',
        borough: '강남구'
      },
      data: {
        display_name: '서초대로, 강남구, 서울특별시, 대한민국'
      }
    })).toBe(true)

    expect(matchesSelectedSubregion({
      regionId: 'KR',
      subregionId: 'BUSAN',
      address: {
        city: '서울특별시',
        borough: '강남구'
      },
      data: {
        display_name: '서초대로, 강남구, 서울특별시, 대한민국'
      }
    })).toBe(false)
  })

  it('keeps Devanagari when matching India cities', () => {
    expect(matchesSelectedSubregion({
      regionId: 'IN',
      subregionId: 'MUMBAI',
      address: {
        city: 'मुंबई',
        state: 'महाराष्ट्र'
      },
      data: {
        display_name: 'Dr. BR Ambedkar Road, खार, मुंबई, महाराष्ट्र, भारत'
      }
    })).toBe(true)

    expect(matchesSelectedSubregion({
      regionId: 'IN',
      subregionId: 'DELHI',
      address: {
        city: 'मुंबई',
        state: 'महाराष्ट्र'
      },
      data: {
        display_name: 'Dr. BR Ambedkar Road, खार, मुंबई, महाराष्ट्र, भारत'
      }
    })).toBe(false)
  })

  it('handles Turkish dotless i and diacritics when matching Türkiye cities', () => {
    expect(matchesSelectedSubregion({
      regionId: 'TR',
      subregionId: 'ISTANBUL',
      address: {
        town: 'Kadıköy',
        province: 'İstanbul',
        'ISO3166-2-lvl4': 'TR-34'
      },
      data: {
        display_name: 'General Asım Gündüz Caddesi, Osmanağa Mahallesi, Kadıköy, İstanbul, 34714, Türkiye'
      }
    })).toBe(true)

    expect(matchesSelectedSubregion({
      regionId: 'TR',
      subregionId: 'IZMIR',
      address: {
        town: 'Kadıköy',
        province: 'İstanbul',
        'ISO3166-2-lvl4': 'TR-34'
      },
      data: {
        display_name: 'General Asım Gündüz Caddesi, Osmanağa Mahallesi, Kadıköy, İstanbul, 34714, Türkiye'
      }
    })).toBe(false)
  })

  it('matches Canadian provinces and German umlaut cities accurately', () => {
    expect(matchesSelectedSubregion({
      regionId: 'CA',
      subregionId: 'QC',
      address: {
        city: 'Montréal',
        state: 'Québec',
        'ISO3166-2-lvl4': 'CA-QC'
      },
      data: {
        display_name: 'Rue Sainte-Catherine, Montréal, Québec, Canada'
      }
    })).toBe(true)

    expect(matchesSelectedSubregion({
      regionId: 'DE',
      subregionId: 'MUNICH',
      address: {
        city: 'München',
        state: 'Bayern'
      },
      data: {
        display_name: 'Leopoldstraße 42, Schwabing, München, Bayern, Deutschland'
      }
    })).toBe(true)
  })
})
