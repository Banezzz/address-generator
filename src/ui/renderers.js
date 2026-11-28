import { escapeHtml } from '../services/formatters.js'

export function renderKvRow (row) {
  const secondary = row.secondary && row.secondary !== row.value
    ? `<span class="kv-sub">${escapeHtml(row.secondary)}</span>`
    : ''
  const chip = row.chipValue
    ? `<button type="button" class="inline-chip" data-copy-value="${escapeHtml(row.chipValue)}" data-copy-label="${escapeHtml(row.chipCopyLabel || row.label || '')}">${escapeHtml(row.chipLabel || row.chipValue)}</button>`
    : ''
  const actionChip = row.actionName
    ? `<button type="button" class="inline-chip accent" data-action="${escapeHtml(row.actionName)}">${escapeHtml(row.actionLabel || '')}</button>`
    : ''
  const label = row.label || ''
  const valueClass = row.mono ? 'kv-val mono' : 'kv-val'

  return `<div class="kv-row copy-card" role="button" tabindex="0" aria-label="复制 ${escapeHtml(label)}" data-copy-value="${escapeHtml(row.value || '')}" data-copy-label="${escapeHtml(label)}">
    <div class="kv-key">${escapeHtml(label)}</div>
    <div class="kv-main">
      <span class="${valueClass}">${escapeHtml(row.value || '')}</span>
      ${secondary}
    </div>
    <div class="kv-tail">
      ${chip}${actionChip}<span class="kv-copy-hint" aria-hidden="true">复制</span>
    </div>
  </div>`
}

export { renderKvRow as renderInfoRow }

export function renderInboxPanel () {
  return `<section class="side-block" aria-labelledby="inboxHeading">
    <div class="side-head">
      <h2 id="inboxHeading">临时收件箱</h2>
      <button class="btn-link" type="button" data-action="refresh-inbox">刷新</button>
    </div>
    <div class="inbox-meta" id="inboxMeta" aria-live="polite"></div>
    <div class="inbox-actions" id="inboxActions"></div>
    <div class="inbox-list" id="inboxList" hidden></div>
    <div class="inbox-detail" id="inboxDetail" hidden></div>
    <div class="inbox-attribution" id="inboxAttribution">服务商：<a href="https://mail.tm" target="_blank" rel="noreferrer">mail.tm</a>（受限自动切换 Guerrilla Mail）</div>
  </section>`
}

export function renderSavedPanel () {
  return `<section class="side-block" aria-labelledby="savedHeading">
    <div class="side-head">
      <h2 id="savedHeading">已存记录</h2>
      <div class="side-actions">
        <button class="btn-link" type="button" data-action="export-json">JSON</button>
        <button class="btn-link" type="button" data-action="export-csv">CSV</button>
      </div>
    </div>
    <div class="saved-list" id="savedAddressesList"></div>
  </section>`
}

export function renderFooter () {
  return `<footer class="app-footer">
    <span>数据源自 OpenStreetMap · 仅用于测试与表单验证 · 按 <kbd>R</kbd> 换一条</span>
  </footer>`
}
