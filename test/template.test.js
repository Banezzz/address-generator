import vm from 'node:vm'
import { describe, expect, it } from 'vitest'
import { getRegionConfig } from '../src/config/regions.js'
import { getClientScript } from '../src/ui/assets/app.js'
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
    expect(html).toContain('最近常用')
    expect(html).toContain('id="presetTabs"')
    expect(html).toContain('id="resetPresetsBtn" data-action="reset-presets" hidden')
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
    expect(html).toContain('UK · 英国')
    expect(html).toContain('DE · 德国')
    expect(html).toContain('BR · 巴西')
    expect(html).toContain('NG · 尼日利亚')
    expect(html).toContain('data-region="UK"')
    expect(html).toContain('data-region="CA"')
    expect(html).toContain('data-region="DE"')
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

describe('client dynamic presets', () => {
  it('ranks presets by localStorage usage, upgrades transient region switches, and resets cleanly', async () => {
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
        familyNameNative: 'Smith',
        familyNameLatin: 'Smith',
        givenNameNative: 'Emma',
        givenNameLatin: 'Emma',
        fullNameNative: 'Emma Smith',
        fullNameLatin: 'Emma Smith',
        gender: 'Female',
        phone: '+1 415 555 0101',
        phoneNational: '4155550101',
        phonePrefix: '+1 415'
      },
      emailEntry: {
        address: 'emma.smith@example.com'
      }
    })

    const payloadJson = html.match(/<script id="appPayload" type="application\/json">([\s\S]*?)<\/script>/)[1]
      .replace(/\\u003c/g, '<')
      .replace(/\\u003e/g, '>')
      .replace(/\\u0026/g, '&')

    const makeEl = (id, initial = {}) => {
      const listeners = new Map()
      const attrs = new Map()
      const classes = new Set()
      return {
        id,
        value: '',
        textContent: '',
        innerHTML: '',
        hidden: Boolean(initial.hidden),
        disabled: false,
        attrs,
        listeners,
        get options () {
          const parsedOptions = []
          const rx = /<option[^>]*value="([^"]*)"[^>]*>([^<]*)<\/option>/g
          let m
          while ((m = rx.exec(this.innerHTML)) !== null) {
            parsedOptions.push({ value: m[1], textContent: m[2] })
          }
          return parsedOptions
        },
        classList: {
          toggle (cls, force) {
            if (force === undefined) {
              if (classes.has(cls)) classes.delete(cls)
              else classes.add(cls)
              return
            }
            if (force) classes.add(cls)
            else classes.delete(cls)
          },
          contains (cls) {
            return classes.has(cls)
          }
        },
        setAttribute (k, v) {
          attrs.set(k, String(v))
          if (k === 'hidden') this.hidden = true
        },
        getAttribute (k) {
          return attrs.has(k) ? attrs.get(k) : null
        },
        hasAttribute (k) {
          return k === 'hidden' ? this.hidden : attrs.has(k)
        },
        removeAttribute (k) {
          attrs.delete(k)
          if (k === 'hidden') this.hidden = false
        },
        addEventListener (type, fn) {
          if (!listeners.has(type)) listeners.set(type, [])
          listeners.get(type).push(fn)
        },
        appendChild () {},
        remove () {}
      }
    }

    const elements = new Map()
    const getEl = id => {
      if (!elements.has(id)) {
        elements.set(id, makeEl(id))
      }
      return elements.get(id)
    }

    getEl('appPayload').textContent = payloadJson
    getEl('region').value = 'US'
    getEl('resetPresetsBtn').setAttribute('hidden', '')

    const parseTabs = () => {
      const markup = getEl('presetTabs').innerHTML
      const buttons = []
      const regex = /<button[^>]*data-region="([^"]*)"[^>]*data-subregion="([^"]*)"[^>]*>([^<]*)<\/button>/g
      let match
      while ((match = regex.exec(markup)) !== null) {
        const el = makeEl('')
        el.setAttribute('data-action', 'select-preset')
        el.setAttribute('data-region', match[1])
        el.setAttribute('data-subregion', match[2])
        el.textContent = match[3]
        buttons.push(el)
      }
      return buttons
    }

    const docListeners = new Map()
    const createMemoryStorage = () => {
      const store = new Map()
      return {
        getItem: k => (store.has(k) ? store.get(k) : null),
        setItem: (k, v) => store.set(k, String(v)),
        removeItem: k => store.delete(k)
      }
    }
    const localStorage = createMemoryStorage()
    const sessionStorage = createMemoryStorage()

    const requestedCids = []
    const fetchMock = async url => {
      const parsed = new URL(url, 'https://example.com')
      requestedCids.push(parsed.searchParams.get('cid') || '')
      const regionId = parsed.searchParams.get('region') || 'US'
      const defaultsByRegion = { SG: 'CENTRAL', US_TAX_FREE: 'DE', JP: 'TOKYO', US: 'CA' }
      const subregionId = parsed.searchParams.get('subregion') || defaultsByRegion[regionId] || ''
      return {
        ok: true,
        status: 200,
        json: async () => ({
          ok: true,
          fromCache: false,
          regionId,
          subregionId,
          regionLabel: regionId,
          regionNativeLabel: regionId,
          address: {
            street: '10 Test Rd',
            city: 'Test City',
            admin: 'Test Admin',
            postalCode: '12345',
            country: 'Test',
            fullAddress: `10 Test Rd, ${regionId} ${subregionId}`,
            coordinates: '0, 0',
            mapEmbedUrl: 'https://www.google.com/maps?q=10',
            mapExternalUrl: 'https://www.google.com/maps?q=10',
            sourceLabel: 'mock'
          },
          profile: {
            familyNameNative: 'Doe',
            givenNameNative: 'Jane',
            familyNameLatin: 'Doe',
            givenNameLatin: 'Jane',
            fullNameNative: 'Jane Doe',
            fullNameLatin: 'Jane Doe',
            gender: 'Female',
            phone: '+1 000 0000',
            phoneNational: '0000000'
          },
          emailEntry: { address: 'jane@example.com' }
        })
      }
    }

    const sandbox = {
      window: {
        location: { href: 'https://example.com/', search: '' },
        history: { replaceState () {} },
        addEventListener () {}
      },
      document: {
        visibilityState: 'visible',
        documentElement: makeEl('html'),
        getElementById: getEl,
        querySelector: s => (s === '.map-frame' ? getEl('mapFrame') : null),
        querySelectorAll: s => (s === '.preset-tab[data-action="select-preset"]' ? parseTabs() : []),
        createElement: tag => makeEl(tag),
        addEventListener (type, fn) {
          if (!docListeners.has(type)) docListeners.set(type, [])
          docListeners.get(type).push(fn)
        }
      },
      localStorage,
      sessionStorage,
      navigator: {},
      fetch: fetchMock,
      URL,
      URLSearchParams,
      AbortController,
      setTimeout: () => 1,
      clearTimeout () {},
      setInterval: () => 1,
      clearInterval () {},
      Date,
      JSON
    }
    vm.runInNewContext(getClientScript(), sandbox)

    const clickAction = (action, attrs = {}) => {
      const target = makeEl('')
      target.setAttribute('data-action', action)
      for (const [k, v] of Object.entries(attrs)) {
        target.setAttribute(k, v)
      }
      target.closest = selector => {
        if (selector === '[data-action]') return target
        return null
      }
      const event = { target, preventDefault () {} }
      for (const fn of docListeners.get('click') || []) {
        fn(event)
      }
    }

    const flush = () => new Promise(resolve => setTimeout(resolve, 10))

    expect(getEl('resetPresetsBtn').hidden).toBe(true)

    await clickAction('select-preset', { 'data-region': 'SG', 'data-subregion': '' })
    await flush()
    await clickAction('select-preset', { 'data-region': 'SG', 'data-subregion': '' })
    await flush()
    await clickAction('select-preset', { 'data-region': 'US_TAX_FREE', 'data-subregion': 'DE' })
    await flush()
    await clickAction('select-preset', { 'data-region': 'US_TAX_FREE', 'data-subregion': 'DE' })
    await flush()
    await clickAction('select-preset', { 'data-region': 'US_TAX_FREE', 'data-subregion': 'DE' })
    await flush()

    let tabs = parseTabs()
    expect(tabs[0].textContent).toBe('免税州 DE')
    expect(tabs[1].textContent).toBe('新加坡')
    expect(getEl('resetPresetsBtn').hidden).toBe(false)

    // Switch region to JP then immediately pick TOKYO: transient JP:'' should upgrade to JP:TOKYO
    const regionSelect = getEl('region')
    const subregionSelect = getEl('subregion')
    regionSelect.value = 'JP'
    for (const fn of regionSelect.listeners.get('change') || []) {
      fn({ target: regionSelect })
    }
    await flush()
    subregionSelect.value = 'TOKYO'
    for (const fn of subregionSelect.listeners.get('change') || []) {
      fn({ target: subregionSelect })
    }
    await flush()

    const stored = JSON.parse(localStorage.getItem('addygen-preset-usage-v1'))
    expect(stored.some(item => item.regionId === 'JP' && item.subregionId === 'TOKYO' && item.count === 1)).toBe(true)
    expect(stored.some(item => item.regionId === 'JP' && item.subregionId === '')).toBe(false)

    tabs = parseTabs()
    expect(tabs[2].textContent).toBe('日本 Tokyo')

    clickAction('reset-presets')
    expect(localStorage.getItem('addygen-preset-usage-v1')).toBeNull()
    expect(getEl('resetPresetsBtn').hidden).toBe(true)
    expect(parseTabs()[0].textContent).toBe('美国')

    const persistedClientId = localStorage.getItem('addygen-client-id-v1')
    expect(persistedClientId).toMatch(/^[0-9a-z]{6,16}$/)
    expect(requestedCids.length).toBeGreaterThanOrEqual(5)
    expect(new Set(requestedCids)).toEqual(new Set([persistedClientId]))
  })
})
