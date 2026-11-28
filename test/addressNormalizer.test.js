import { describe, expect, it } from 'vitest'
import { getRegionConfig } from '../src/config/regions.js'
import { normalizeGeocodeResult } from '../src/services/address/addressNormalizer.js'
import { formatAddressByRegion } from '../src/services/address/addressFormatter.js'

describe('normalizeGeocodeResult', () => {
  it('accepts Hong Kong results that OSM tags as China', () => {
    const result = normalizeGeocodeResult({
      regionId: 'HK',
      regionConfig: getRegionConfig('HK'),
      subregionId: 'HKI',
      location: { lat: 22.2819, lng: 114.1586 },
      stage: 'relaxed',
      data: {
        lat: '22.2819',
        lon: '114.1586',
        display_name: '中環, 遮打道, 中西區, 香港島, 香港, 中国',
        address: {
          country_code: 'cn',
          country: '中国',
          region: '香港',
          city: '香港',
          city_district: '香港島',
          suburb: '中環',
          road: '遮打道'
        }
      }
    })

    expect(result).not.toBeNull()
    expect(result.country).toBe('中国')
    expect(result.street).toBe('遮打道')
  })

  it('rejects a China result that is not Hong Kong', () => {
    const result = normalizeGeocodeResult({
      regionId: 'HK',
      regionConfig: getRegionConfig('HK'),
      subregionId: 'HKI',
      location: { lat: 31.23, lng: 121.47 },
      stage: 'relaxed',
      data: {
        lat: '31.23',
        lon: '121.47',
        display_name: 'Nanjing Road, Huangpu, Shanghai, China',
        address: {
          country_code: 'cn',
          country: 'China',
          city: 'Shanghai',
          road: 'Nanjing Road'
        }
      }
    })

    expect(result).toBeNull()
  })

  it('recovers Japanese prefecture from ISO3166 when state is missing', () => {
    const result = normalizeGeocodeResult({
      regionId: 'JP',
      regionConfig: getRegionConfig('JP'),
      subregionId: 'TOKYO',
      location: { lat: 35.6595, lng: 139.7005 },
      stage: 'strict',
      data: {
        lat: '35.6595',
        lon: '139.7005',
        display_name: '神宮通り, 渋谷区, 東京都, 150-0043, 日本',
        address: {
          country_code: 'jp',
          country: '日本',
          city: '渋谷区',
          road: '神宮通り',
          postcode: '150-0043',
          'ISO3166-2-lvl4': 'JP-13'
        }
      }
    })

    expect(result).not.toBeNull()
    expect(result.admin).toBe('東京都')
    expect(result.city).toBe('渋谷区')
  })

  it('uses city as Thai admin when province fields are absent', () => {
    const result = normalizeGeocodeResult({
      regionId: 'TH',
      regionConfig: getRegionConfig('TH'),
      subregionId: 'BANGKOK',
      location: { lat: 13.7308, lng: 100.5418 },
      stage: 'relaxed',
      data: {
        lat: '13.7308',
        lon: '100.5418',
        display_name: 'แขวงลุมพินี, เขตปทุมวัน, กรุงเทพมหานคร, 10330, ประเทศไทย',
        address: {
          country_code: 'th',
          country: 'ประเทศไทย',
          city: 'กรุงเทพมหานคร',
          suburb: 'เขตปทุมวัน',
          road: 'Wireless Road',
          postcode: '10330'
        }
      }
    })

    expect(result).not.toBeNull()
    expect(result.admin).toBe('กรุงเทพมหานคร')
    expect(result.district).toBe('เขตปทุมวัน')
  })

  it('normalizes Korean metro-city addresses from borough and city fields', () => {
    const result = normalizeGeocodeResult({
      regionId: 'KR',
      regionConfig: getRegionConfig('KR'),
      subregionId: 'SEOUL',
      location: { lat: 37.4979, lng: 127.0276 },
      stage: 'strict',
      data: {
        lat: '37.4979',
        lon: '127.0276',
        display_name: '서초대로, 역삼1동, 강남구, 서울특별시, 06620, 대한민국',
        address: {
          country_code: 'kr',
          country: '대한민국',
          city: '서울특별시',
          borough: '강남구',
          suburb: '역삼1동',
          road: '서초대로',
          postcode: '06620',
          'ISO3166-2-lvl4': 'KR-11'
        }
      }
    })

    expect(result).not.toBeNull()
    expect(result.admin).toBe('서울특별시')
    expect(result.district).toBe('강남구')
    expect(result.city).toBe('역삼1동')
    expect(result.postalCode).toBe('06620')
    expect(result.fullAddress).toContain('서초대로')
    expect(result.fullAddress).toContain('강남구')
    expect(result.fullAddress).toContain('서울특별시')
  })

  it('normalizes Indian city addresses from state, city, and PIN fields', () => {
    const result = normalizeGeocodeResult({
      regionId: 'IN',
      regionConfig: getRegionConfig('IN'),
      subregionId: 'MUMBAI',
      location: { lat: 19.0596, lng: 72.8295 },
      stage: 'strict',
      data: {
        lat: '19.0596',
        lon: '72.8295',
        display_name: '23, Dr. BR Ambedkar Road, Adarsh Nagar, खार, मुंबई, महाराष्ट्र, 400050, भारत',
        address: {
          country_code: 'in',
          country: 'भारत',
          state: 'महाराष्ट्र',
          city: 'मुंबई',
          suburb: 'खार',
          neighbourhood: 'Adarsh Nagar',
          road: 'Dr. BR Ambedkar Road',
          house_number: '23',
          postcode: '400050',
          'ISO3166-2-lvl4': 'IN-MH'
        }
      }
    })

    expect(result).not.toBeNull()
    expect(result.admin).toBe('महाराष्ट्र')
    expect(result.city).toBe('मुंबई')
    expect(result.district).toBe('Adarsh Nagar')
    expect(result.postalCode).toBe('400050')
    expect(result.fullAddress).toContain('Dr. BR Ambedkar Road')
    expect(result.fullAddress).toContain('मुंबई')
  })

  it('falls back to Devanagari district when no Latin district field exists in India', () => {
    const result = normalizeGeocodeResult({
      regionId: 'IN',
      regionConfig: getRegionConfig('IN'),
      subregionId: 'MUMBAI',
      location: { lat: 19.0596, lng: 72.8295 },
      stage: 'strict',
      data: {
        lat: '19.0596',
        lon: '72.8295',
        display_name: '23, Dr. BR Ambedkar Road, खार, मुंबई, महाराष्ट्र, 400050, भारत',
        address: {
          country_code: 'in',
          country: 'India',
          state: 'Maharashtra',
          city: 'Mumbai',
          suburb: 'खार',
          road: 'Dr. BR Ambedkar Road',
          house_number: '23',
          postcode: '400050'
        }
      }
    })

    expect(result).not.toBeNull()
    expect(result.district).toBe('खार')
  })

  it('normalizes Turkish addresses where province and town omit city', () => {
    const result = normalizeGeocodeResult({
      regionId: 'TR',
      regionConfig: getRegionConfig('TR'),
      subregionId: 'ISTANBUL',
      location: { lat: 40.9903, lng: 29.0291 },
      stage: 'strict',
      data: {
        lat: '40.9903',
        lon: '29.0291',
        display_name: '16/A, General Asım Gündüz Caddesi, Osmanağa Mahallesi, Kadıköy, İstanbul, 34714, Türkiye',
        address: {
          country_code: 'tr',
          country: 'Türkiye',
          province: 'İstanbul',
          town: 'Kadıköy',
          suburb: 'Osmanağa Mahallesi',
          road: 'General Asım Gündüz Caddesi',
          house_number: '16/A',
          postcode: '34714',
          'ISO3166-2-lvl4': 'TR-34'
        }
      }
    })

    expect(result).not.toBeNull()
    expect(result.street).toBe('General Asım Gündüz Caddesi No:16/A')
    expect(result.city).toBe('Kadıköy')
    expect(result.district).toBe('Osmanağa Mahallesi')
    expect(result.admin).toBe('İstanbul')
    expect(result.postalCode).toBe('34714')
    expect(result.fullAddress).toBe('Osmanağa Mahallesi, General Asım Gündüz Caddesi No:16/A, 34714 Kadıköy/İstanbul, Türkiye')
    expect(result.streetAscii).toBe('General Asim Gunduz Caddesi No:16/A')
    expect(result.cityAscii).toBe('Kadikoy')
    expect(result.adminAscii).toBe('Istanbul')
    expect(result.fullAddressAscii).toBe('Osmanaga Mahallesi, General Asim Gunduz Caddesi No:16/A, 34714 Kadikoy/Istanbul, Turkiye')
    expect(result.addressLine2).toMatch(/^Daire \d+$/)
  })

  it('normalizes Singapore English addresses without Chinese fallback', () => {
    const result = normalizeGeocodeResult({
      regionId: 'SG',
      regionConfig: getRegionConfig('SG'),
      subregionId: 'CENTRAL',
      location: { lat: 1.3048, lng: 103.8318 },
      stage: 'strict',
      data: {
        lat: '1.3048',
        lon: '103.8318',
        display_name: 'Orchard Promenade, Boulevard, Orchard, Central Region, Singapore, 238882, Singapore',
        address: {
          country_code: 'sg',
          country: 'Singapore',
          city: 'Singapore',
          suburb: 'Orchard',
          borough: 'Central Region',
          road: 'Orchard Promenade',
          postcode: '238882'
        }
      }
    })

    expect(result).not.toBeNull()
    expect(result.street).toBe('Orchard Promenade')
    expect(result.streetWithNumber).toMatch(/^\d+ Orchard Promenade$/)
    expect(result.addressLine2).toMatch(/^#0\d-\d{2}$/)
    expect(result.fullAddress).toBe('Orchard Promenade, Orchard, Singapore 238882')
  })

  it('normalizes Hong Kong English China responses without repeating Hong Kong', () => {
    const result = normalizeGeocodeResult({
      regionId: 'HK',
      regionConfig: getRegionConfig('HK'),
      subregionId: 'HKI',
      location: { lat: 22.2798, lng: 114.1839 },
      stage: 'strict',
      data: {
        lat: '22.2798',
        lon: '114.1839',
        display_name: '500, Kai Chiu Road, Causeway Bay, Wan Chai District, Hong Kong Island, Hong Kong, China',
        address: {
          country_code: 'cn',
          country: 'China',
          city: 'Hong Kong',
          region: 'Hong Kong',
          city_district: 'Hong Kong Island',
          suburb: 'Causeway Bay',
          road: 'Kai Chiu Road',
          house_number: '500'
        }
      }
    })

    expect(result).not.toBeNull()
    expect(result.country).toBe('Hong Kong')
    expect(result.fullAddress).toBe('500 Kai Chiu Road, Hong Kong Island, Hong Kong')
  })

  it('uses English prefecture names and comma formatting for English Japan responses', () => {
    const result = normalizeGeocodeResult({
      regionId: 'JP',
      regionConfig: getRegionConfig('JP'),
      subregionId: 'TOKYO',
      location: { lat: 35.6595, lng: 139.7005 },
      stage: 'strict',
      data: {
        lat: '35.6595',
        lon: '139.7005',
        display_name: 'Jingu-dori Street, Shibuya, Tokyo, 150-0043, Japan',
        address: {
          country_code: 'jp',
          country: 'Japan',
          city: 'Shibuya',
          road: 'Jingu-dori Street',
          postcode: '150-0043',
          'ISO3166-2-lvl4': 'JP-13'
        }
      }
    })

    expect(result).not.toBeNull()
    expect(result.admin).toBe('Tokyo')
    expect(result.fullAddress).toBe('Jingu-dori Street, Shibuya, Tokyo 150-0043, Japan')
  })

  it('formats German street-first house numbers and ASCII equivalents', () => {
    const result = normalizeGeocodeResult({
      regionId: 'DE',
      regionConfig: getRegionConfig('DE'),
      subregionId: 'BERLIN',
      location: { lat: 52.5244, lng: 13.3892 },
      stage: 'strict',
      data: {
        lat: '52.5244',
        lon: '13.3892',
        display_name: '123, Friedrichstraße, Mitte, Berlin, 10117, Germany',
        address: {
          country_code: 'de',
          country: 'Germany',
          city: 'Berlin',
          suburb: 'Mitte',
          state: 'Berlin',
          road: 'Friedrichstraße',
          house_number: '123',
          postcode: '10117'
        }
      }
    })

    expect(result).not.toBeNull()
    expect(result.street).toBe('Friedrichstraße 123')
    expect(result.streetAscii).toBe('Friedrichstrasse 123')
    expect(result.fullAddress).toBe('Friedrichstraße 123, 10117 Berlin, Germany')
    expect(result.fullAddressAscii).toBe('Friedrichstrasse 123, 10117 Berlin, Germany')
    expect(result.addressLine2).toMatch(/^\d+\. OG$/)
  })

  it('supplies official NIPOST urban postcode fallback when OSM Nigeria omits postcode', () => {
    const result = normalizeGeocodeResult({
      regionId: 'NG',
      regionConfig: getRegionConfig('NG'),
      subregionId: 'LAGOS',
      location: { lat: 6.4281, lng: 3.4219 },
      stage: 'strict',
      data: {
        lat: '6.4281',
        lon: '3.4219',
        display_name: 'Adeola Odeku Street, Victoria Island, Lagos, Lagos State, Nigeria',
        address: {
          country_code: 'ng',
          country: 'Nigeria',
          city: 'Lagos',
          suburb: 'Victoria Island',
          state: 'Lagos State',
          road: 'Adeola Odeku Street'
        }
      }
    })

    expect(result).not.toBeNull()
    expect(result.postalCode).toBe('101241')
    expect(result.fullAddress).toContain('101241')
  })
})

describe('formatAddressByRegion', () => {
  it('formats Korean addresses as street, district, city, postal, country', () => {
    expect(formatAddressByRegion('KR', {
      street: '110 Sejong-daero',
      locality: 'Myeong-dong',
      district: 'Jung-gu',
      admin: 'Seoul',
      postalCode: '04520',
      country: 'South Korea'
    })).toBe('110 Sejong-daero, Jung-gu, Seoul, 04520, South Korea')
  })

  it('formats Indian addresses as street, city, locality, state, PIN, country', () => {
    expect(formatAddressByRegion('IN', {
      street: '23 Dr. BR Ambedkar Road',
      locality: 'Mumbai',
      district: 'Khar',
      admin: 'Maharashtra',
      postalCode: '400050',
      country: 'India'
    })).toBe('23 Dr. BR Ambedkar Road, Mumbai, Khar, Maharashtra, 400050, India')
  })

  it('formats English Taiwan addresses with comma separation', () => {
    expect(formatAddressByRegion('TW', {
      street: '7 Songzhi Road',
      district: 'Xinyi District',
      admin: 'Taipei',
      postalCode: '110',
      country: 'Taiwan'
    })).toBe('7 Songzhi Road, Xinyi District, Taipei 110, Taiwan')
  })
})
