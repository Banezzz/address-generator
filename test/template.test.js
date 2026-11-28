import { describe, expect, it } from 'vitest'
import { getRegionConfig } from '../src/config/regions.js'
import { renderApp, renderErrorPage } from '../src/ui/template.js'

describe('renderApp', () => {
  it('renders external assets and accessible UI hooks', () => {
    const html = renderApp({
      regionConfig: getRegionConfig('US'),
      regionId: 'US',
      subregionId: 'CA',
      address: {
        street: '1 Market St',
        city: 'San Francisco',
        district: 'Financial District',
        admin: 'California',
        postalCode: '94105',
        country: 'United States',
        fullAddress: '1 Market St, San Francisco, CA 94105, United States',
        coordinates: '37.774900, -122.419400',
        mapEmbedUrl: 'https://www.google.com/maps?q=1%20Market%20St&output=embed',
        mapExternalUrl: 'https://www.google.com/maps/search/?api=1&query=1%20Market%20St',
        sourceLabel: 'OpenStreetMap reverse geocoding'
      },
      profile: {
        familyNameNative: '王',
        familyNameLatin: 'Wang',
        givenNameNative: '小明',
        givenNameLatin: 'Xiaoming',
        fullNameNative: '王小明',
        fullNameLatin: 'Xiaoming Wang',
        gender: 'Male',
        phone: '+1 415 555 0101',
        phoneNational: '4155550101',
        phonePrefix: '+1 415',
        phoneExplanation: 'Uses a California-style area code.'
      },
      emailEntry: {
        address: 'xiaoming.wang@example.com',
        helperText: 'Suggested alias'
      }
    })

    expect(html).toContain('lang="zh-CN"')
    expect(html).toMatch(/\/assets\/app\.[a-z0-9]+\.js/)
    expect(html).toMatch(/\/assets\/app\.[a-z0-9]+\.css/)
    expect(html).toContain('id="appPayload"')
    expect(html).toContain('type="application/json"')
    expect(html).toContain('aria-live="polite"')
    expect(html).toContain('title="Generated location preview map"')
    expect(html).toContain('class="skip-link"')
    expect(html).toContain('data-action="copy-identity"')
    expect(html).toContain('data-action="copy-address"')
    expect(html).toContain('data-action="select-preset"')
    expect(html).toContain('data-action="toggle-theme"')
    expect(html).toContain('data-copy-value="4155550101"')
    expect(html).toContain('id="inboxList" hidden')
    expect(html).toContain('id="inboxDetail" hidden')
    expect(html).toContain('id="identityHeading"')
    expect(html).toContain('id="addressHeading"')
    expect(html).toContain('id="savedAddressesList"')
    expect(html).not.toContain('onclick=')
    expect(html).not.toContain('<style>')
    expect(html).not.toContain('<template id="appPayload">')
    expect(html).not.toContain('Cascade Geo Identity Lab')
  })

  it('avoids duplicate native/romanized cards for identical Latin names', () => {
    const html = renderApp({
      regionConfig: getRegionConfig('US_TAX_FREE'),
      regionId: 'US_TAX_FREE',
      subregionId: 'DE',
      address: {
        street: '100 Market St',
        city: 'Wilmington',
        district: 'New Castle County',
        admin: 'Delaware',
        postalCode: '19801',
        country: 'United States',
        fullAddress: '100 Market St, Wilmington, DE 19801, United States',
        coordinates: '39.739072, -75.539787',
        mapEmbedUrl: 'https://www.google.com/maps?q=100%20Market%20St&output=embed',
        mapExternalUrl: 'https://www.google.com/maps/search/?api=1&query=100%20Market%20St',
        sourceLabel: 'OpenStreetMap reverse geocoding'
      },
      profile: {
        familyNameNative: 'Dawson',
        familyNameLatin: 'Dawson',
        givenNameNative: 'Claire',
        givenNameLatin: 'Claire',
        fullNameNative: 'Claire Dawson',
        fullNameLatin: 'Claire Dawson',
        gender: 'Female',
        phone: '+1 (302) 555-0199',
        phoneNational: '3025550199',
        phonePrefix: '302',
        phoneExplanation: 'Delaware area code'
      },
      emailEntry: {
        address: 'claire-dawson.1024@example.com'
      }
    })

    expect(html).toContain('全名')
    expect(html).not.toContain('本地名')
    expect(html).not.toContain('全名 / Full Name')
    expect(html).toContain('TR · 土耳其')
    expect(html).toContain('IN · 印度')
    expect(html).toContain('data-region="TW"')
    expect(html).toContain('data-region="TH"')
    expect(html).toContain('data-region="VN"')
    expect(html).toContain('class="kv-row copy-card"')
    expect(html).not.toContain('class="hero-card"')
  })

  it('renders a bilingual error page with a retry link', () => {
    const html = renderErrorPage({ regionId: 'KR', subregionId: 'SEOUL' })

    expect(html).toContain('这次没生成出地址')
    expect(html).toContain('Try again')
    expect(html).toContain('/?region=KR&amp;subregion=SEOUL')
  })

  it('distinguishes timeout, rate limit, and unknown-region errors', () => {
    expect(renderErrorPage({ code: 'timeout' })).toContain('地理编码超时了')
    expect(renderErrorPage({ code: 'rate_limit' })).toContain('请求太频繁')
    expect(renderErrorPage({ code: 'sparse' })).toContain('这个区域结果太少')
    expect(renderErrorPage({ code: 'nominatim' })).toContain('上游地理编码失败')
    expect(renderErrorPage({ regionId: 'ZZ', code: 'unknown_region' })).toContain('未知地区')
    expect(renderErrorPage({ regionId: 'ZZ', code: 'unknown_region' })).toContain('/?region=US')
  })
})
