import { getRegionOptions, getSubregionOptions } from '../config/regions.js'
import { escapeHtml } from '../services/formatters.js'
import { getAssetManifest } from './assets/manifest.js'
import { renderInboxPanel, renderInfoRow, renderNotesPanel, renderSavedPanel } from './renderers.js'

const QUICK_PRESETS = [
  { id: 'US_TAX_FREE', subregion: 'DE', label: '🇺🇸 免税州 DE' },
  { id: 'US_TAX_FREE', subregion: 'OR', label: '🇺🇸 免税州 OR' },
  { id: 'TR', subregion: '', label: '🇹🇷 土耳其' },
  { id: 'IN', subregion: '', label: '🇮🇳 印度' },
  { id: 'HK', subregion: '', label: '🇭🇰 香港' },
  { id: 'JP', subregion: '', label: '🇯🇵 日本' },
  { id: 'KR', subregion: '', label: '🇰🇷 韩国' },
  { id: 'SG', subregion: '', label: '🇸🇬 新加坡' }
]

export function renderApp ({ regionConfig, regionId, subregionId, address, profile, emailEntry, fromCache = false }) {
  const regionOptions = getRegionOptions()
  const subregionOptions = getSubregionOptions(regionId)
  const payload = {
    regionId,
    subregionId,
    fromCache: Boolean(fromCache),
    regionConfigs: regionOptions.map(option => ({
      id: option.id,
      label: option.label,
      nativeLabel: option.nativeLabel,
      shortLabel: option.shortLabel || option.label,
      flag: option.flag || '',
      subregionLabel: option.subregionLabel,
      subregionLabelNative: option.subregionLabelNative,
      adminLabel: option.adminLabel,
      adminLabelNative: option.adminLabelNative,
      postalLabel: option.postalLabel,
      postalLabelNative: option.postalLabelNative
    })),
    subregionOptionsByRegion: Object.fromEntries(regionOptions.map(option => [option.id, getSubregionOptions(option.id)])),
    address,
    profile,
    emailEntry,
    regionLabel: regionConfig.label
  }

  const identityRows = buildServerIdentityRows(profile, emailEntry)
  const addressRows = buildServerAddressRows({ regionConfig, address })
  const assets = getAssetManifest()

  return `<!DOCTYPE html>
  <html lang="zh-CN">
    <head>
      <meta charset="UTF-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      <title>Multi-Region Address Generator</title>
      <link rel="icon" type="image/svg+xml" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0%25' y1='0%25' x2='100%25' y2='100%25'%3E%3Cstop offset='0%25' style='stop-color:%230a84ff'/%3E%3Cstop offset='100%25' style='stop-color:%23409cff'/%3E%3C/linearGradient%3E%3C/defs%3E%3Cpath fill='url(%23g)' d='M16 2C10.5 2 6 6.5 6 12c0 7.5 10 18 10 18s10-10.5 10-18c0-5.5-4.5-10-10-10zm0 13.5c-1.9 0-3.5-1.6-3.5-3.5s1.6-3.5 3.5-3.5 3.5 1.6 3.5 3.5-1.6 3.5-3.5 3.5z'/%3E%3C/svg%3E" />
      <link rel="stylesheet" href="${assets.css.path}" />
      <script type="module" src="${assets.js.path}"></script>
    </head>
    <body>
      <script id="appPayload" type="application/json">${serializePayload(payload)}</script>
      <a class="skip-link" href="#generatorForm">跳到生成器 / Skip to generator</a>

      <div class="top-progress" id="topProgress" aria-hidden="true"></div>
      <div class="ambient ambient-left"></div>
      <div class="ambient ambient-right"></div>
      <main class="app-shell">
        <section class="hero-card">
          <div class="hero-copy">
            <span class="eyebrow">Address Generator · 11 Regions</span>
            <h1>真实多地区测试身份</h1>
            <p>生成可上地图的真实地址，搭配地区匹配的姓名、本地手机号与临时收件箱，快速完成注册与账单测试。</p>
          </div>
          <div class="hero-actions">
            <button class="ghost-btn icon-btn" type="button" id="themeToggleBtn" data-action="toggle-theme" aria-label="切换浅色或深色主题">浅色模式 / Light</button>
            <button class="ghost-btn" type="button" data-action="share">分享 / Share</button>
            <button class="primary-btn" type="button" data-action="open-save-dialog">保存 / Save</button>
          </div>
        </section>

        <section class="layout-grid">
          <div class="result-panel">
            <div class="controls-card">
              <div class="preset-strip" role="group" aria-label="快捷地区 / Quick presets">
                ${QUICK_PRESETS.map(preset => {
                  const active = preset.id === regionId && (!preset.subregion || preset.subregion === subregionId)
                  return `<button type="button" class="preset-pill${active ? ' active' : ''}" data-action="select-preset" data-region="${escapeHtml(preset.id)}" data-subregion="${escapeHtml(preset.subregion)}" aria-pressed="${active ? 'true' : 'false'}">${escapeHtml(preset.label)}</button>`
                }).join('')}
              </div>

              <form id="generatorForm" class="toolbar" method="GET" action="/">
                <div class="toolbar-group">
                  <label for="region">地区 / Region</label>
                  <select id="region" name="region" autocomplete="off">
                    ${regionOptions.map(option => {
                      const text = `${option.flag ? `${option.flag} ` : ''}${option.nativeLabel} · ${option.shortLabel || option.label}`
                      return `<option value="${option.id}" ${option.id === regionId ? 'selected' : ''}>${escapeHtml(text)}</option>`
                    }).join('')}
                  </select>
                </div>
                <div class="toolbar-group">
                  <label id="subregionLabel" for="subregion">${escapeHtml(regionConfig.subregionLabelNative)} / ${escapeHtml(regionConfig.subregionLabel)}</label>
                  <select id="subregion" name="subregion" autocomplete="off">
                    <option value="">🎲 随机子区域 / Any</option>
                    ${subregionOptions.map(option => `<option value="${option.id}" ${option.id === subregionId ? 'selected' : ''}>${escapeHtml(option.label)}</option>`).join('')}
                  </select>
                </div>
                <div class="toolbar-actions">
                  <button type="submit" id="generateBtn" class="primary-btn">换一条 / Next</button>
                  <button type="submit" id="refreshBtn" class="ghost-btn" name="refresh" value="1">实时刷新 / Fresh OSM</button>
                </div>
              </form>
            </div>

            <div class="results-card" id="resultsCard">
              <div class="card-heading">
                <div>
                  <span class="section-kicker">生成结果 / Result</span>
                  <h2 id="resultHeading">${escapeHtml(regionConfig.flag ? `${regionConfig.flag} ` : '')}${escapeHtml(regionConfig.nativeLabel)} / ${escapeHtml(regionConfig.label)}</h2>
                </div>
                <div class="card-heading-actions">
                  <button type="button" class="ghost-btn small" data-action="copy-identity">复制身份 / Copy ID</button>
                  <button type="button" class="ghost-btn small" data-action="copy-address">复制地址 / Copy address</button>
                  <span class="status-pill" id="sourceBadge">${fromCache ? '极速池 · Cached' : 'OSM 实时 · Live'}</span>
                </div>
              </div>

              <section class="result-section" aria-labelledby="identityHeading">
                <div class="result-section-head">
                  <h3 id="identityHeading">身份 / Identity</h3>
                  <p class="result-section-hint" id="phoneHint">${escapeHtml(formatPhoneHint(regionConfig, subregionId, profile))}</p>
                </div>
                <div class="info-grid" id="identityGrid">
                  ${identityRows.map(renderInfoRow).join('')}
                </div>
              </section>

              <section class="result-section" aria-labelledby="addressHeading">
                <div class="result-section-head">
                  <h3 id="addressHeading">地址 / Address</h3>
                </div>
                <div class="info-grid" id="addressGrid">
                  ${addressRows.map(renderInfoRow).join('')}
                </div>
              </section>
            </div>

            <div class="map-card">
              <div class="card-heading compact">
                <div>
                  <span class="section-kicker">地理位置 / Map</span>
                  <h3>Location preview</h3>
                </div>
                <a class="link-btn small" id="mapExternalLink" href="${escapeHtml(address.mapExternalUrl)}" target="_blank" rel="noreferrer">打开地图 / Open Map</a>
              </div>
              <div class="map-container">
                <div id="mapLoading" class="map-loading">地图加载中 / Loading map...</div>
                <iframe
                  class="map-frame"
                  id="mapFrame"
                  src="${escapeHtml(address.mapEmbedUrl)}"
                  title="Generated location preview map"
                  loading="lazy"
                  referrerpolicy="no-referrer-when-downgrade"
                ></iframe>
              </div>
            </div>
          </div>

          <aside class="side-panel">
            ${renderInboxPanel()}
            ${renderSavedPanel()}
            ${renderNotesPanel()}
          </aside>
        </section>
      </main>

      <div class="copy-toast" id="copyToast" role="status" aria-live="polite">已复制 / Copied</div>
      <div class="message-host" id="messageHost" aria-live="polite" aria-atomic="false"></div>
      <div class="modal" id="saveDialog" hidden aria-hidden="true">
        <div class="modal-card" role="dialog" aria-modal="true" aria-labelledby="saveDialogTitle">
          <h3 id="saveDialogTitle">保存地址 / Save address</h3>
          <label class="sr-only" for="noteInput">Address note</label>
          <input id="noteInput" type="text" placeholder="添加备注 / Optional note (e.g. Amazon DE)" autocomplete="off" />
          <div class="modal-actions">
            <button class="ghost-btn" type="button" data-action="close-save-dialog">取消 / Cancel</button>
            <button class="primary-btn" type="button" data-action="confirm-save">确认 / Save</button>
          </div>
        </div>
      </div>
    </body>
  </html>`
}

function buildServerIdentityRows (profile, emailEntry) {
  const hasDistinctNative = Boolean(profile.fullNameNative && profile.fullNameNative !== profile.fullNameLatin)
  const nameRows = hasDistinctNative
    ? [
        { label: '本地姓名 / Native', value: profile.fullNameNative, secondary: null, span: 'compact' },
        { label: '英文姓名 / Romanized', value: profile.fullNameLatin, secondary: null, span: 'compact' }
      ]
    : [
        { label: '全名 / Full Name', value: profile.fullNameLatin || profile.fullNameNative, secondary: null, span: 'compact' }
      ]

  const nationalDigits = profile.phoneNational || ''

  return [
    { label: '姓 / Family', value: profile.familyNameNative, secondary: profile.familyNameLatin, span: 'compact' },
    { label: '名 / Given', value: profile.givenNameNative, secondary: profile.givenNameLatin, span: 'compact' },
    ...nameRows,
    { label: '性别 / Gender', value: profile.gender, secondary: null, span: 'compact' },
    {
      label: '电话 / Phone',
      value: profile.phone,
      secondary: profile.phonePrefix ? `Prefix ${profile.phonePrefix}` : null,
      chipValue: nationalDigits && nationalDigits !== profile.phone ? nationalDigits : '',
      chipLabel: nationalDigits ? `纯数字 ${nationalDigits}` : '',
      chipCopyLabel: '纯数字电话 / National phone',
      span: 'compact'
    },
    {
      label: '邮箱 / Email',
      value: emailEntry?.address || '',
      secondary: '示例格式邮箱 · Form-valid placeholder',
      actionName: 'create-inbox',
      actionLabel: '创建真实收件箱',
      span: hasDistinctNative ? 'full' : 'compact'
    }
  ]
}

function buildServerAddressRows ({ regionConfig, address }) {
  const districtHint = address.district && address.district !== 'N/A' && address.district !== address.city
    ? address.district
    : null
  const regionDisplay = `${regionConfig.flag ? `${regionConfig.flag} ` : ''}${regionConfig.nativeLabel} / ${regionConfig.shortLabel || regionConfig.label}`

  return [
    { label: '街道 / Street', value: address.street, secondary: null, span: 'wide' },
    { label: '城市 / City', value: address.city, secondary: districtHint, span: 'compact' },
    { label: `${regionConfig.adminLabelNative} / ${regionConfig.adminLabel}`, value: address.admin, secondary: null, span: 'compact' },
    { label: `${regionConfig.postalLabelNative} / ${regionConfig.postalLabel}`, value: address.postalCode, secondary: null, span: 'compact' },
    { label: '国家 / Region', value: regionDisplay, secondary: null, span: 'compact' },
    { label: '完整地址 / Full', value: address.fullAddress, secondary: null, span: 'full' },
    { label: '经纬度 / Coordinates', value: address.coordinates, secondary: address.sourceLabel, span: 'full' }
  ]
}

function formatPhoneHint (regionConfig, subregionId, profile) {
  const areaPrefix = profile?.phonePrefix ? `区号/号段 ${profile.phonePrefix}` : ''
  const regionText = regionConfig?.nativeLabel || regionConfig?.label || ''
  return areaPrefix
    ? `已按 ${regionText}${subregionId ? ` (${subregionId})` : ''} 匹配本地号码格式（${areaPrefix}），可单独复制纯数字本地号。`
    : (profile?.phoneExplanation || '')
}

const ERROR_COPY = {
  timeout: {
    title: '地理编码超时了',
    body: 'OpenStreetMap 这次响应太慢。稍等几秒再试，或换一个子区域。'
  },
  rate_limit: {
    title: '请求太频繁',
    body: '生成接口有每分钟次数限制。请等一分钟后再试。'
  },
  sparse: {
    title: '这个区域结果太少',
    body: '当前子区域没有足够完整的 OSM 地址。换一个子区域，或再试一次同一地区。'
  },
  nominatim: {
    title: '上游地理编码失败',
    body: 'Nominatim 暂时不可用或拒绝了请求。稍后重试即可。'
  },
  unknown_region: {
    title: '未知地区',
    body: '这个 region 参数不受支持，没有回退到美国。请从下拉列表里选一个已发布的地区。'
  },
  unknown: {
    title: '这次没生成出地址',
    body: '上游地理编码超时或当前地区没有足够完整的结果。换一个子区域，或再试一次同一地区。'
  }
}

export function renderErrorPage ({ regionId = 'US', subregionId = '', code = 'unknown' } = {}) {
  const backHref = `/?region=${encodeURIComponent(hasKnownRegion(regionId) ? regionId : 'US')}${subregionId ? `&subregion=${encodeURIComponent(subregionId)}` : ''}`
  const copy = ERROR_COPY[code] || ERROR_COPY.unknown
  const assets = getAssetManifest()

  return `<!DOCTYPE html>
  <html lang="zh-CN">
    <head>
      <meta charset="UTF-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      <title>Address Generator Error</title>
      <link rel="stylesheet" href="${assets.css.path}" />
    </head>
    <body>
      <div class="ambient ambient-left"></div>
      <div class="ambient ambient-right"></div>
      <main class="error-shell">
        <article class="error-card">
          <span class="eyebrow">Generator Error</span>
          <h1>${escapeHtml(copy.title)}</h1>
          <p>${escapeHtml(copy.body)}</p>
          <div class="hero-actions">
            <a class="primary-btn" href="${escapeHtml(backHref)}">返回生成器 / Try again</a>
          </div>
        </article>
      </main>
    </body>
  </html>`
}

function hasKnownRegion (regionId) {
  return getRegionOptions().some(option => option.id === regionId)
}

function serializePayload (value) {
  return JSON.stringify(value)
    .replace(/[<>&]/g, char => {
      if (char === '<') return '\\u003c'
      if (char === '>') return '\\u003e'
      return '\\u0026'
    })
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029')
}
