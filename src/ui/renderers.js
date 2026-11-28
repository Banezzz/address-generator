import { escapeHtml } from '../services/formatters.js'

export function renderInfoRow (row) {
  const secondary = row.secondary && row.secondary !== row.value
    ? `<div class="info-secondary">${escapeHtml(row.secondary)}</div>`
    : ''
  const chip = row.chipValue
    ? `<button type="button" class="inline-chip" data-copy-value="${escapeHtml(row.chipValue)}" data-copy-label="${escapeHtml(row.chipCopyLabel || row.label || '')}">${escapeHtml(row.chipLabel || row.chipValue)}</button>`
    : ''
  const actionChip = row.actionName
    ? `<button type="button" class="inline-chip accent" data-action="${escapeHtml(row.actionName)}">${escapeHtml(row.actionLabel || '')}</button>`
    : ''
  const footer = (secondary || chip || actionChip)
    ? `<div class="info-extra">${secondary}${chip}${actionChip}</div>`
    : ''
  const spanClass = row.span ? ` ${escapeHtml(row.span)}` : ''
  const label = row.label || ''

  return `<article class="info-row copy-card${spanClass}" role="button" tabindex="0" aria-label="Copy ${escapeHtml(label)}" data-copy-value="${escapeHtml(row.value || '')}" data-copy-label="${escapeHtml(label)}">
    <div class="info-meta">
      <span class="info-label">${escapeHtml(label)}</span>
    </div>
    <div class="info-value">
      <span>${escapeHtml(row.value || '')}</span>
      ${footer}
    </div>
  </article>`
}

export function renderInboxPanel () {
  return `<div class="inbox-card">
    <div class="card-heading compact">
      <div>
        <span class="section-kicker">临时收件箱 / Live Inbox</span>
        <h3>Disposable mailbox</h3>
      </div>
      <button class="ghost-btn small" type="button" data-action="refresh-inbox">刷新 / Refresh</button>
    </div>
    <div class="inbox-meta" id="inboxMeta" aria-live="polite"></div>
    <div class="inbox-actions" id="inboxActions"></div>
    <div class="inbox-list" id="inboxList" hidden></div>
    <div class="inbox-detail" id="inboxDetail" hidden></div>
    <div class="inbox-attribution" id="inboxAttribution">Inbox provider: <a href="https://mail.tm" target="_blank" rel="noreferrer">mail.tm</a> · fallback Guerrilla Mail</div>
  </div>`
}

export function renderSavedPanel () {
  return `<div class="save-card">
    <div class="card-heading compact">
      <div>
        <span class="section-kicker">本地保存 / Local Vault</span>
        <h3>Saved addresses</h3>
      </div>
      <div class="card-heading-actions">
        <button class="ghost-btn small" type="button" data-action="export-json">JSON</button>
        <button class="ghost-btn small" type="button" data-action="export-csv">CSV</button>
      </div>
    </div>
    <div class="saved-list" id="savedAddressesList"></div>
  </div>`
}

export function renderNotesPanel () {
  return `<div class="about-card">
    <span class="section-kicker">说明 / Notes</span>
    <ul>
      <li>切换国家/子区域或点击上方快捷标签会立即生成新地址，按键盘 <code>R</code> 键可快速换一条。</li>
      <li>默认自动过滤本标签页最近已生成的地址与姓名，避免重复；点击「实时刷新」可直接向 OSM 请求最新点位。</li>
      <li>点击任意字段卡片即可复制；电话支持单独复制「纯数字」本地号码以适配带区号前缀的表单。</li>
      <li>默认 <code>@example.com</code> 邮箱用于通过格式校验；点击「创建真实临时邮箱」可真实接收验证码并自动提取 OTP。</li>
      <li>临时收件箱使用同源 Worker 代理请求（优先 <code>mail.tm</code>，受限时自动切换 <code>Guerrilla Mail</code>），关闭标签页后自动销毁。</li>
    </ul>
  </div>`
}
