import { getRegionOptions, getSubregionOptions } from '../config/regions.js'
import { escapeHtml } from '../services/formatters.js'
import { getAssetManifest } from './assets/manifest.js'
import { renderFooter, renderInboxPanel, renderKvRow, renderSavedPanel } from './renderers.js'

const QUICK_PRESETS = [
  { id: 'US', subregion: '', label: '美国' },
  { id: 'US_TAX_FREE', subregion: 'DE', label: '免税州 DE' },
  { id: 'US_TAX_FREE', subregion: 'OR', label: '免税州 OR' },
  { id: 'UK', subregion: '', label: '英国' },
  { id: 'CA', subregion: '', label: '加拿大' },
  { id: 'DE', subregion: '', label: '德国' },
  { id: 'AU', subregion: '', label: '澳大利亚' },
  { id: 'HK', subregion: '', label: '香港' },
  { id: 'SG', subregion: '', label: '新加坡' },
  { id: 'JP', subregion: '', label: '日本' },
  { id: 'KR', subregion: '', label: '韩国' },
  { id: 'TR', subregion: '', label: '土耳其' }
]

const FAVICON_SVG = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%2318181b' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Crect width='24' height='24' rx='5' fill='%23f4f4f6' stroke='none'/%3E%3Cpath d='M12 20s6-5.2 6-10a6 6 0 1 0-12 0c0 4.8 6 10 6 10z'/%3E%3Ccircle cx='12' cy='10' r='2'/%3E%3C/svg%3E"

export function formatRegionCode (regionId) {
  return regionId === 'US_TAX_FREE' ? 'US-TF' : regionId
}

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
  const headingSuffix = subregionId ? ` · ${subregionId}` : ''
  const currentSubregion = subregionId || ''
  const hasExactPreset = QUICK_PRESETS.some(preset => preset.id === regionId && preset.subregion === currentSubregion)

  return `<!DOCTYPE html>
  <html lang="zh-CN">
    <head>
      <meta charset="UTF-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      <title>AddyGen · 多地区测试身份生成器</title>
      <link rel="icon" type="image/svg+xml" href="${FAVICON_SVG}" />
      <link rel="stylesheet" href="${assets.css.path}" />
      <script type="module" src="${assets.js.path}"></script>
    </head>
    <body>
      <script id="appPayload" type="application/json">${serializePayload(payload)}</script>
      <a class="skip-link" href="#generatorForm">跳至生成器</a>

      <div class="top-progress" id="topProgress" aria-hidden="true"></div>

      <header class="topbar">
        <div class="topbar-inner">
          <div class="brand">
            <svg class="brand-mark" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M12 21s7-5.8 7-11a7 7 0 1 0-14 0c0 5.2 7 11 7 11z" />
              <circle cx="12" cy="10" r="2.2" />
            </svg>
            <strong class="brand-name">AddyGen</strong>
            <span class="brand-desc">多地区测试身份与地址</span>
          </div>
          <div class="topbar-actions">
            <button class="btn-subtle" type="button" data-action="open-save-dialog">保存</button>
            <button class="btn-subtle" type="button" data-action="share">分享</button>
            <button class="btn-subtle" type="button" id="themeToggleBtn" data-action="toggle-theme" aria-label="切换浅色或深色主题">浅色</button>
          </div>
        </div>
      </header>

      <main class="app-shell">
        <section class="control-bar" aria-label="地区选择与生成控制">
          <div class="preset-bar">
            <div class="preset-bar-main">
              <span class="preset-caption">最近常用</span>
              <div class="preset-tabs" id="presetTabs" role="group" aria-label="最近常用地区">
                ${QUICK_PRESETS.map(preset => {
                  const active = preset.id === regionId && (hasExactPreset ? preset.subregion === currentSubregion : preset.subregion === '')
                  return `<button type="button" class="preset-tab${active ? ' active' : ''}" data-action="select-preset" data-region="${escapeHtml(preset.id)}" data-subregion="${escapeHtml(preset.subregion)}" aria-pressed="${active ? 'true' : 'false'}">${escapeHtml(preset.label)}</button>`
                }).join('')}
              </div>
            </div>
            <button class="btn-link preset-reset" type="button" id="resetPresetsBtn" data-action="reset-presets" hidden>重置</button>
          </div>

          <form id="generatorForm" class="toolbar" method="GET" action="/">
            <div class="toolbar-fields">
              <div class="field-inline">
                <label for="region">地区</label>
                <select id="region" name="region" autocomplete="off">
                  ${regionOptions.map(option => {
                    const text = `${formatRegionCode(option.id)} · ${option.nativeLabel}`
                    return `<option value="${option.id}" ${option.id === regionId ? 'selected' : ''}>${escapeHtml(text)}</option>`
                  }).join('')}
                </select>
              </div>
              <div class="field-inline">
                <label id="subregionLabel" for="subregion">${escapeHtml(regionConfig.subregionLabelNative || regionConfig.subregionLabel)}</label>
                <select id="subregion" name="subregion" autocomplete="off">
                  <option value="">全部随机</option>
                  ${subregionOptions.map(option => `<option value="${option.id}" ${option.id === subregionId ? 'selected' : ''}>${escapeHtml(option.label)}</option>`).join('')}
                </select>
              </div>
            </div>
            <div class="toolbar-actions">
              <button type="submit" id="refreshBtn" class="btn-ghost" name="refresh" value="1">重抓点位</button>
              <button type="submit" id="generateBtn" class="btn-primary">换一条 <kbd>R</kbd></button>
            </div>
          </form>
        </section>

        <section class="workspace">
          <article class="sheet" id="resultsCard">
            <div class="sheet-header">
              <div class="sheet-title">
                <h1 id="resultHeading">${escapeHtml(regionConfig.nativeLabel)}${escapeHtml(headingSuffix)}</h1>
                <span class="meta-pill" id="sourceBadge">${fromCache ? '缓存池' : '实时定位'}</span>
              </div>
              <div class="sheet-actions">
                <button type="button" class="btn-subtle" data-action="copy-identity">复制整套身份</button>
                <button type="button" class="btn-subtle" data-action="copy-address">复制完整地址</button>
              </div>
            </div>

            <section class="sheet-section" aria-labelledby="identityHeading">
              <div class="section-bar">
                <h2 id="identityHeading">身份</h2>
                <span class="section-hint" id="phoneHint">${escapeHtml(formatPhoneHint(regionConfig, subregionId, profile))}</span>
              </div>
              <div class="kv-table" id="identityGrid">
                ${identityRows.map(renderKvRow).join('')}
              </div>
            </section>

            <section class="sheet-section" aria-labelledby="addressHeading">
              <div class="section-bar">
                <h2 id="addressHeading">地址</h2>
                <span class="section-hint">点击任意字段复制</span>
              </div>
              <div class="kv-table" id="addressGrid">
                ${addressRows.map(renderKvRow).join('')}
              </div>
            </section>

            <section class="map-strip" aria-label="地理位置预览">
              <div class="map-bar">
                <span>地图点位</span>
                <a class="btn-link" id="mapExternalLink" href="${escapeHtml(address.mapExternalUrl)}" target="_blank" rel="noreferrer">在地图中打开 ↗</a>
              </div>
              <div class="map-frame-wrap">
                <div id="mapLoading" class="map-loading">加载地图…</div>
                <iframe
                  class="map-frame"
                  id="mapFrame"
                  src="${escapeHtml(address.mapEmbedUrl)}"
                  title="Generated location preview map"
                  loading="lazy"
                  referrerpolicy="no-referrer-when-downgrade"
                ></iframe>
              </div>
            </section>
          </article>

          <aside class="sidebar">
            ${renderInboxPanel()}
            ${renderSavedPanel()}
          </aside>
        </section>

        ${renderFooter()}
      </main>

      <div class="copy-toast" id="copyToast" role="status" aria-live="polite">已复制</div>
      <div class="message-host" id="messageHost" aria-live="polite" aria-atomic="false"></div>

      <div class="modal" id="saveDialog" hidden aria-hidden="true">
        <div class="modal-sheet" role="dialog" aria-modal="true" aria-labelledby="saveDialogTitle">
          <h3 id="saveDialogTitle">保存当前记录</h3>
          <label class="sr-only" for="noteInput">备注</label>
          <input id="noteInput" type="text" placeholder="备注（可选，例如 Amazon DE）" autocomplete="off" />
          <div class="modal-actions">
            <button class="btn-ghost" type="button" data-action="close-save-dialog">取消</button>
            <button class="btn-primary" type="button" data-action="confirm-save">保存</button>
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
        { label: '本地名', value: profile.fullNameNative, secondary: null },
        { label: '罗马字名', value: profile.fullNameLatin, secondary: null }
      ]
    : [
        { label: '全名', value: profile.fullNameLatin || profile.fullNameNative, secondary: null }
      ]

  const nationalDigits = profile.phoneNational || ''
  const birthRows = profile.birthDate
    ? [{
        label: '生日',
        value: profile.birthDate,
        secondary: null,
        chipValue: profile.birthDateAlt || '',
        chipLabel: profile.birthDateAlt || '',
        chipCopyLabel: '生日',
        mono: true
      }]
    : []

  return [
    { label: '姓', value: profile.familyNameNative, secondary: profile.familyNameLatin },
    { label: '名', value: profile.givenNameNative, secondary: profile.givenNameLatin },
    ...nameRows,
    { label: '性别', value: profile.gender, secondary: null },
    ...birthRows,
    {
      label: '电话',
      value: profile.phone,
      secondary: profile.phonePrefix ? `号段 ${profile.phonePrefix}` : null,
      chipValue: nationalDigits && nationalDigits !== profile.phone ? nationalDigits : '',
      chipLabel: nationalDigits ? `纯数字 ${nationalDigits}` : '',
      chipCopyLabel: '纯数字电话',
      mono: true
    },
    {
      label: '邮箱',
      value: emailEntry?.address || '',
      secondary: '格式占位 · 非真实收信',
      actionName: 'create-inbox',
      actionLabel: '启用临时收件箱',
      mono: true
    }
  ]
}

function buildServerAddressRows ({ regionConfig, address }) {
  const districtHint = address.district && address.district !== 'N/A' && address.district !== address.city
    ? address.district
    : null
  const regionDisplay = `${regionConfig.nativeLabel} · ${formatRegionCode(regionConfig.id)}`
  const hasNumberUpgrade = Boolean(address.streetWithNumber && address.streetWithNumber !== address.street)
  const numberedStreetChip = hasNumberUpgrade
    ? (address.streetWithNumberAscii || address.streetWithNumber)
    : ''
  const asciiStreetChip = !hasNumberUpgrade && address.streetAscii && address.streetAscii !== address.street
    ? address.streetAscii
    : ''
  const line2Rows = address.addressLine2
    ? [{ label: '单元 / 楼层', value: address.addressLine2, secondary: '可选 · Line 2', mono: true }]
    : []
  const asciiCityChip = address.cityAscii && address.cityAscii !== address.city ? address.cityAscii : ''
  const compactPostalChip = address.postalCodeCompact && address.postalCodeCompact !== address.postalCode
    ? address.postalCodeCompact
    : ''
  const asciiFullChip = address.fullAddressAscii && address.fullAddressAscii !== address.fullAddress
    ? address.fullAddressAscii
    : ''

  return [
    {
      label: '街道',
      value: address.street,
      secondary: null,
      chipValue: numberedStreetChip || asciiStreetChip,
      chipLabel: numberedStreetChip ? `补门牌 ${numberedStreetChip}` : (asciiStreetChip ? 'ASCII 街道' : ''),
      chipCopyLabel: numberedStreetChip ? '含门牌街道' : 'ASCII 街道'
    },
    ...line2Rows,
    {
      label: '城市',
      value: address.city,
      secondary: districtHint,
      chipValue: asciiCityChip,
      chipLabel: asciiCityChip ? `ASCII ${asciiCityChip}` : '',
      chipCopyLabel: 'ASCII 城市'
    },
    { label: regionConfig.adminLabelNative || regionConfig.adminLabel, value: address.admin, secondary: null },
    {
      label: regionConfig.postalLabelNative || regionConfig.postalLabel,
      value: address.postalCode,
      secondary: null,
      chipValue: compactPostalChip,
      chipLabel: compactPostalChip ? `纯字符 ${compactPostalChip}` : '',
      chipCopyLabel: '纯字符邮编',
      mono: true
    },
    { label: '地区', value: regionDisplay, secondary: null },
    {
      label: '完整地址',
      value: address.fullAddress,
      secondary: null,
      chipValue: asciiFullChip,
      chipLabel: asciiFullChip ? 'ASCII 地址' : '',
      chipCopyLabel: 'ASCII 完整地址'
    },
    { label: '经纬度', value: address.coordinates, secondary: address.sourceLabel, mono: true }
  ]
}

function formatPhoneHint (regionConfig, subregionId, profile) {
  if (profile?.phonePrefix) {
    return `号段 ${profile.phonePrefix}`
  }
  const regionText = regionConfig?.nativeLabel || regionConfig?.label || ''
  return subregionId ? `${regionText} · ${subregionId}` : (profile?.phoneExplanation || regionText)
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
      <title>AddyGen · 生成出错</title>
      <link rel="icon" type="image/svg+xml" href="${FAVICON_SVG}" />
      <link rel="stylesheet" href="${assets.css.path}" />
    </head>
    <body>
      <main class="error-shell">
        <article class="error-sheet">
          <h1>${escapeHtml(copy.title)}</h1>
          <p>${escapeHtml(copy.body)}</p>
          <div class="error-actions">
            <a class="btn-primary" href="${escapeHtml(backHref)}">返回生成器 · Try again</a>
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
