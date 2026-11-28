export function getClientScript () {
  return String.raw`
const SAVED_ADDRESSES_KEY = 'saved-addresses-v2';
const LIVE_INBOX_KEY = 'live-temp-inbox-v2';
const SEEN_HISTORY_KEY = 'seen-history-v2';
const PRESET_USAGE_KEY = 'addygen-preset-usage-v1';
const CLIENT_ID_KEY = 'addygen-client-id-v1';
const THEME_KEY = 'addygen-theme';
const MAX_SEEN_PER_BUCKET = 36;
const MAX_SEEN_NAMES = 24;
const MAX_STORED_PRESETS = 32;
const MAX_VISIBLE_PRESETS = 12;
const TRANSIENT_REGION_UPGRADE_MS = 8000;
const DEFAULT_PRESETS = [
  { regionId: 'US', subregionId: '', label: '美国' },
  { regionId: 'US_TAX_FREE', subregionId: 'DE', label: '免税州 DE' },
  { regionId: 'US_TAX_FREE', subregionId: 'OR', label: '免税州 OR' },
  { regionId: 'UK', subregionId: '', label: '英国' },
  { regionId: 'CA', subregionId: '', label: '加拿大' },
  { regionId: 'DE', subregionId: '', label: '德国' },
  { regionId: 'AU', subregionId: '', label: '澳大利亚' },
  { regionId: 'HK', subregionId: '', label: '香港' },
  { regionId: 'SG', subregionId: '', label: '新加坡' },
  { regionId: 'JP', subregionId: '', label: '日本' },
  { regionId: 'KR', subregionId: '', label: '韩国' },
  { regionId: 'TR', subregionId: '', label: '土耳其' },
  { regionId: 'TW', subregionId: '', label: '台湾' },
  { regionId: 'TH', subregionId: '', label: '泰国' },
  { regionId: 'VN', subregionId: '', label: '越南' },
  { regionId: 'IN', subregionId: '', label: '印度' },
  { regionId: 'BR', subregionId: '', label: '巴西' },
  { regionId: 'NG', subregionId: '', label: '尼日利亚' }
];

const payload = readPayload();
const regionConfigMap = Object.fromEntries((payload.regionConfigs || []).map(function (region) {
  return [region.id, region];
}));

const state = {
  inboxBusy: false,
  volatileInboxPassword: '',
  copyToastTimerId: null,
  generateController: null,
  inboxPollTimerId: null,
  transientRegionTouch: null,
  pendingSubregionUpgrade: false,
  lastFullName: payload.profile && payload.profile.fullNameLatin ? payload.profile.fullNameLatin : ''
};

init();

function init() {
  initTheme();
  recordInitialHistory();
  syncSelectionControlsFromUrl();
  recordInitialPresetFromUrl();
  bindSelectionControls();
  bindFormSubmit();
  bindDocumentActions();
  bindDialog();
  bindMapFrame();
  bindNoteInput();
  bindVisibilityPolling();
  renderIdentityGrid();
  renderSavedAddresses();
  renderInbox();
  renderPresetTabs();

  window.addEventListener('pageshow', function () {
    setGeneratingState(false);
    syncSelectionControlsFromUrl();
    renderPresetTabs();
  });

  window.addEventListener('storage', function (event) {
    if (!event || event.key === PRESET_USAGE_KEY) {
      renderPresetTabs();
    }
  });
}

function readPayload() {
  var node = document.getElementById('appPayload');
  if (!node) {
    return {};
  }

  try {
    var source = node.textContent || node.innerHTML || '{}';
    return JSON.parse(source);
  } catch (error) {
    return {};
  }
}

function initTheme() {
  var saved = 'dark';
  try {
    saved = localStorage.getItem(THEME_KEY) === 'light' ? 'light' : 'dark';
  } catch (error) {}
  applyTheme(saved);
}

function applyTheme(theme) {
  var next = theme === 'light' ? 'light' : 'dark';
  if (next === 'light') {
    document.documentElement.setAttribute('data-theme', 'light');
  } else {
    document.documentElement.removeAttribute('data-theme');
  }

  var btn = document.getElementById('themeToggleBtn');
  if (btn) {
    btn.textContent = next === 'light' ? '深色' : '浅色';
  }

  try {
    localStorage.setItem(THEME_KEY, next);
  } catch (error) {}
}

function toggleTheme() {
  var isLight = document.documentElement.getAttribute('data-theme') === 'light';
  applyTheme(isLight ? 'dark' : 'light');
}

function recordInitialHistory() {
  if (payload.address && payload.address.fullAddress && payload.regionId) {
    recordSeenAddress(payload.regionId, payload.subregionId, payload.address.fullAddress);
  }
  if (payload.profile && payload.regionId) {
    recordSeenName(payload.regionId, payload.profile.fullNameLatin || payload.profile.fullNameNative || '');
  }
}

function getOrCreateClientId() {
  try {
    var existing = localStorage.getItem(CLIENT_ID_KEY);
    if (existing && /^[0-9a-z]{6,16}$/.test(existing)) {
      return existing;
    }
  } catch (error) {}

  var token = '';
  try {
    if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
      var buf = new Uint32Array(2);
      crypto.getRandomValues(buf);
      var a = (buf[0] % 60466176).toString(36).padStart(5, '0');
      var b = (buf[1] % 60466176).toString(36).padStart(5, '0');
      token = (a + b).slice(0, 10);
    }
  } catch (error) {}

  if (!token || !/^[0-9a-z]{6,16}$/.test(token)) {
    var rA = Math.floor(Math.random() * 60466176).toString(36).padStart(5, '0');
    var rB = Math.floor(Math.random() * 60466176).toString(36).padStart(5, '0');
    token = (rA + rB).slice(0, 10);
  }

  try {
    localStorage.setItem(CLIENT_ID_KEY, token);
  } catch (error) {}

  return token;
}

function getSeenStore() {
  try {
    var raw = localStorage.getItem(SEEN_HISTORY_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch (error) {
    return {};
  }
}

function setSeenStore(store) {
  try {
    localStorage.setItem(SEEN_HISTORY_KEY, JSON.stringify(store));
  } catch (error) {}
}

function pushToBucket(store, key, value, limit) {
  var maxItems = limit || MAX_SEEN_PER_BUCKET;
  var list = Array.isArray(store[key]) ? store[key] : [];
  var next = [value].concat(list.filter(function (item) {
    return item !== value;
  })).slice(0, maxItems);
  store[key] = next;
}

function recordSeenAddress(regionId, subregionId, fullAddress) {
  if (!regionId || !fullAddress) {
    return;
  }

  var store = getSeenStore();
  if (subregionId) {
    pushToBucket(store, regionId + ':' + subregionId, fullAddress, MAX_SEEN_PER_BUCKET);
  }
  pushToBucket(store, regionId + ':any', fullAddress, MAX_SEEN_PER_BUCKET);
  setSeenStore(store);
}

function getSeenAddresses(regionId, subregionId) {
  var store = getSeenStore();
  var key = regionId + ':' + (subregionId || 'any');
  return Array.isArray(store[key]) ? store[key] : [];
}

function recordSeenName(regionId, fullName) {
  if (!regionId || !fullName) {
    return;
  }

  var store = getSeenStore();
  pushToBucket(store, 'names:' + regionId, fullName, MAX_SEEN_NAMES);
  setSeenStore(store);
}

function getSeenNames(regionId) {
  var store = getSeenStore();
  var key = 'names:' + (regionId || 'US');
  return Array.isArray(store[key]) ? store[key] : [];
}

function bindDocumentActions() {
  document.addEventListener('click', function (event) {
    var actionTarget = event.target.closest('[data-action]');
    var copyTarget = event.target.closest('[data-copy-value]');

    if (copyTarget && (!actionTarget || (actionTarget.contains(copyTarget) && actionTarget !== copyTarget))) {
      if (!event.target.closest('a, input, select, textarea')) {
        event.preventDefault();
        copyToClipboard(
          copyTarget.getAttribute('data-copy-value') || '',
          copyTarget.getAttribute('data-copy-label') || ''
        );
        return;
      }
    }

    if (actionTarget) {
      handleAction(event, actionTarget);
    }
  });

  document.addEventListener('keydown', function (event) {
    var actionTarget = event.target.closest('.mail-item[data-action="open-message"]');
    if (actionTarget && !event.target.closest('.otp-pill') && (event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault();
      openInboxMessage(actionTarget.getAttribute('data-message-id') || '');
      return;
    }

    var copyTarget = event.target.closest('[data-copy-value]');
    if (copyTarget && !event.target.closest('button') && (event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault();
      copyToClipboard(
        copyTarget.getAttribute('data-copy-value') || '',
        copyTarget.getAttribute('data-copy-label') || ''
      );
      return;
    }

    if (event.key === 'Escape') {
      closeSaveDialog();
      return;
    }

    if (
      (event.key === 'r' || event.key === 'R') &&
      !event.metaKey &&
      !event.ctrlKey &&
      !event.altKey &&
      !event.shiftKey
    ) {
      var activeTag = event.target && event.target.tagName ? event.target.tagName.toUpperCase() : '';
      var dialog = document.getElementById('saveDialog');
      var dialogOpen = dialog && !dialog.hidden;
      if (!dialogOpen && activeTag !== 'INPUT' && activeTag !== 'TEXTAREA' && activeTag !== 'SELECT' && !(event.target && event.target.isContentEditable)) {
        event.preventDefault();
        generateCurrent(false);
      }
    }
  });
}

function bindDialog() {
  var dialog = document.getElementById('saveDialog');
  if (!dialog) {
    return;
  }

  dialog.addEventListener('click', function (event) {
    if (event.target === dialog) {
      closeSaveDialog();
    }
  });
}

function bindNoteInput() {
  var noteInput = document.getElementById('noteInput');
  if (!noteInput) {
    return;
  }

  noteInput.addEventListener('keydown', function (event) {
    if (event.key === 'Enter') {
      event.preventDefault();
      saveAddress();
    }
  });
}

function bindMapFrame() {
  var mapFrame = document.querySelector('.map-frame');
  if (!mapFrame) {
    handleMapError();
    return;
  }

  mapFrame.addEventListener('load', handleMapLoad);
  mapFrame.addEventListener('error', handleMapError);
  setTimeout(function () {
    var loadingNode = document.getElementById('mapLoading');
    if (loadingNode && !loadingNode.hasAttribute('hidden')) {
      handleMapError();
    }
  }, 8000);
}

function bindSelectionControls() {
  var regionSelect = document.getElementById('region');
  var subregionSelect = document.getElementById('subregion');

  if (regionSelect) {
    regionSelect.addEventListener('change', function (event) {
      changeRegion(event.target.value);
    });
  }

  if (subregionSelect) {
    subregionSelect.addEventListener('focus', function () {
      ensureSubregionSync();
    });
    subregionSelect.addEventListener('pointerdown', function () {
      ensureSubregionSync();
    });
    subregionSelect.addEventListener('change', function (event) {
      changeSubregion(event.target.value);
    });
  }
}

function bindFormSubmit() {
  var form = document.getElementById('generatorForm');
  if (!form) {
    return;
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    var forceRefresh = Boolean(event.submitter && event.submitter.getAttribute('name') === 'refresh');
    generateCurrent(forceRefresh);
  });
}

function bindVisibilityPolling() {
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'visible') {
      var inbox = getLiveInbox();
      if (inbox && inbox.token && !state.inboxBusy) {
        refreshInboxMessages({ silent: true });
      }
    }
  });
}

function handleAction(event, target) {
  var action = target.getAttribute('data-action');

  if (action === 'toggle-theme') {
    event.preventDefault();
    toggleTheme();
    return;
  }

  if (action === 'select-preset') {
    event.preventDefault();
    selectPreset(target.getAttribute('data-region') || 'US', target.getAttribute('data-subregion') || '');
    return;
  }

  if (action === 'reset-presets') {
    event.preventDefault();
    resetPresetUsage();
    return;
  }

  if (action === 'share') {
    event.preventDefault();
    shareResult();
    return;
  }

  if (action === 'copy-identity') {
    event.preventDefault();
    copyIdentityPack();
    return;
  }

  if (action === 'copy-address') {
    event.preventDefault();
    copyAddressOnly();
    return;
  }

  if (action === 'open-save-dialog') {
    event.preventDefault();
    showSaveDialog();
    return;
  }

  if (action === 'close-save-dialog') {
    event.preventDefault();
    closeSaveDialog();
    return;
  }

  if (action === 'confirm-save') {
    event.preventDefault();
    saveAddress();
    return;
  }

  if (action === 'delete-saved') {
    event.preventDefault();
    deleteAddress(Number(target.getAttribute('data-index')));
    return;
  }

  if (action === 'export-csv') {
    event.preventDefault();
    exportToCSV();
    return;
  }

  if (action === 'export-json') {
    event.preventDefault();
    exportToJSON();
    return;
  }

  if (action === 'create-inbox') {
    event.preventDefault();
    createLiveInbox();
    return;
  }

  if (action === 'refresh-inbox') {
    event.preventDefault();
    refreshInboxMessages({ silent: false });
    return;
  }

  if (action === 'clear-inbox') {
    event.preventDefault();
    clearLiveInbox();
    return;
  }

  if (action === 'open-message') {
    event.preventDefault();
    openInboxMessage(target.getAttribute('data-message-id') || '');
    return;
  }
}

function setGeneratingState(busy) {
  var progress = document.getElementById('topProgress');
  var resultsCard = document.getElementById('resultsCard');
  var generateBtn = document.getElementById('generateBtn');
  var refreshBtn = document.getElementById('refreshBtn');

  if (progress) {
    progress.classList.toggle('active', Boolean(busy));
  }
  if (resultsCard) {
    resultsCard.setAttribute('aria-busy', busy ? 'true' : 'false');
    resultsCard.classList.toggle('is-loading', Boolean(busy));
  }
  if (generateBtn) {
    generateBtn.disabled = Boolean(busy);
    generateBtn.innerHTML = busy ? '生成中…' : '换一条 <kbd>R</kbd>';
  }
  if (refreshBtn) {
    refreshBtn.disabled = Boolean(busy);
  }
}

function getSavedAddresses() {
  try {
    var raw = localStorage.getItem(SAVED_ADDRESSES_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (error) {
    return [];
  }
}

function setSavedAddresses(addresses) {
  try {
    localStorage.setItem(SAVED_ADDRESSES_KEY, JSON.stringify(addresses));
  } catch (error) {}
}

function getLiveInbox() {
  try {
    var raw = sessionStorage.getItem(LIVE_INBOX_KEY);
    if (!raw) {
      return null;
    }

    var inbox = JSON.parse(raw);
    if (!inbox) {
      return null;
    }

    return {
      address: inbox.address || '',
      createdAt: inbox.createdAt || '',
      provider: inbox.provider || 'mail.tm',
      providerUrl: inbox.providerUrl || 'https://mail.tm',
      attributionUrl: inbox.attributionUrl || 'https://mail.tm',
      token: inbox.token || '',
      refreshedAt: inbox.refreshedAt || '',
      messages: Array.isArray(inbox.messages) ? inbox.messages : [],
      selectedMessage: inbox.selectedMessage || null,
      password: state.volatileInboxPassword || ''
    };
  } catch (error) {
    return null;
  }
}

function setLiveInbox(inbox) {
  if (!inbox) {
    state.volatileInboxPassword = '';
    try {
      sessionStorage.removeItem(LIVE_INBOX_KEY);
    } catch (error) {}
    return;
  }

  if (Object.prototype.hasOwnProperty.call(inbox, 'password')) {
    state.volatileInboxPassword = inbox.password || '';
  }

  try {
    sessionStorage.setItem(LIVE_INBOX_KEY, JSON.stringify({
      address: inbox.address || '',
      createdAt: inbox.createdAt || '',
      provider: inbox.provider || 'mail.tm',
      providerUrl: inbox.providerUrl || 'https://mail.tm',
      attributionUrl: inbox.attributionUrl || 'https://mail.tm',
      token: inbox.token || '',
      refreshedAt: inbox.refreshedAt || '',
      messages: Array.isArray(inbox.messages) ? inbox.messages : [],
      selectedMessage: inbox.selectedMessage || null
    }));
  } catch (error) {}
}

function buildQuery(regionId, subregionId, forceRefresh) {
  var url = new URL(window.location.href);
  url.searchParams.set('region', regionId);

  if (subregionId) {
    url.searchParams.set('subregion', subregionId);
  } else {
    url.searchParams.delete('subregion');
  }

  if (forceRefresh) {
    url.searchParams.set('refresh', String(Date.now()));
  } else {
    url.searchParams.delete('refresh');
  }

  return url.toString();
}

function getCurrentSelection() {
  var regionSelect = document.getElementById('region');
  var subregionSelect = document.getElementById('subregion');

  return {
    regionId: regionSelect && regionSelect.value ? regionSelect.value : payload.regionId,
    subregionId: subregionSelect ? subregionSelect.value : (payload.subregionId || '')
  };
}

function getSubregionOptionsForRegion(regionId) {
  return payload.subregionOptionsByRegion && payload.subregionOptionsByRegion[regionId]
    ? payload.subregionOptionsByRegion[regionId]
    : [];
}

function areSubregionOptionsInSync(regionId) {
  var subregionSelect = document.getElementById('subregion');
  var expectedOptions = getSubregionOptionsForRegion(regionId);

  if (!subregionSelect) {
    return true;
  }

  if (subregionSelect.options.length !== expectedOptions.length + 1) {
    return false;
  }

  return expectedOptions.every(function (option, index) {
    var renderedOption = subregionSelect.options[index + 1];
    return renderedOption && renderedOption.value === option.id && renderedOption.textContent === option.label;
  });
}

function renderSubregionOptions(regionId, preferredSubregion) {
  var subregionSelect = document.getElementById('subregion');
  var subregionLabel = document.getElementById('subregionLabel');
  var regionConfig = regionConfigMap[regionId] || regionConfigMap[payload.regionId];
  var options = getSubregionOptionsForRegion(regionId);

  if (subregionLabel && regionConfig) {
    subregionLabel.textContent = regionConfig.subregionLabelNative || regionConfig.subregionLabel;
  }

  if (!subregionSelect) {
    return preferredSubregion || '';
  }

  var anyMarkup = '<option value="">全部随机</option>';
  subregionSelect.innerHTML = anyMarkup + options.map(function (option) {
    return '<option value="' + escapeForHtml(option.id) + '">' + escapeForHtml(option.label) + '</option>';
  }).join('');

  var hasPreferred = preferredSubregion && options.some(function (option) {
    return option.id === preferredSubregion;
  });
  var nextSubregion = hasPreferred ? preferredSubregion : '';
  subregionSelect.value = nextSubregion;
  return nextSubregion;
}

function applySelection(regionId, preferredSubregion) {
  var regionSelect = document.getElementById('region');
  if (regionSelect) {
    regionSelect.value = regionId;
  }

  return renderSubregionOptions(regionId, preferredSubregion || '');
}

function syncSelectionControlsFromUrl() {
  var urlParams = new URLSearchParams(window.location.search);
  var urlSubregion = urlParams.has('subregion') ? (urlParams.get('subregion') || '') : '';
  applySelection(payload.regionId, urlSubregion);
}

function ensureSubregionSync(preferredSubregion) {
  var selection = getCurrentSelection();
  var options = getSubregionOptionsForRegion(selection.regionId);
  var candidateSubregion = preferredSubregion !== undefined ? preferredSubregion : selection.subregionId;
  var isValidCandidate = candidateSubregion === '' || options.some(function (option) {
    return option.id === candidateSubregion;
  });

  if (areSubregionOptionsInSync(selection.regionId) && isValidCandidate) {
    return candidateSubregion;
  }

  var nextSubregion = renderSubregionOptions(selection.regionId, isValidCandidate ? candidateSubregion : '');
  syncSelectionUrl(selection.regionId, nextSubregion);
  return nextSubregion;
}

function isValidPresetSubregion(regionId, subregionId) {
  if (!subregionId) {
    return true;
  }
  return getSubregionOptionsForRegion(regionId).some(function (option) {
    return option.id === subregionId;
  });
}

function sortPresetUsageList(list) {
  return list.slice().sort(function (a, b) {
    return (b.count - a.count) || (b.lastUsedAt - a.lastUsedAt);
  });
}

function getPresetUsageList() {
  try {
    var raw = localStorage.getItem(PRESET_USAGE_KEY);
    if (!raw) {
      return [];
    }
    var parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }
    var byKey = {};
    var normalized = [];
    parsed.forEach(function (entry) {
      if (!entry || typeof entry !== 'object') {
        return;
      }
      var regionId = entry.regionId || '';
      if (!regionConfigMap[regionId]) {
        return;
      }
      var subregionId = entry.subregionId || '';
      if (!isValidPresetSubregion(regionId, subregionId)) {
        return;
      }
      var key = regionId + ':' + subregionId;
      if (byKey[key]) {
        return;
      }
      byKey[key] = true;
      var rawCount = Math.floor(Number(entry.count) || 1);
      var count = Math.max(1, Math.min(999999, rawCount));
      var lastUsedAt = Number(entry.lastUsedAt) || 0;
      normalized.push({
        regionId: regionId,
        subregionId: subregionId,
        count: count,
        lastUsedAt: lastUsedAt
      });
    });
    return sortPresetUsageList(normalized).slice(0, MAX_STORED_PRESETS);
  } catch (error) {
    return [];
  }
}

function setPresetUsageList(list) {
  try {
    localStorage.setItem(PRESET_USAGE_KEY, JSON.stringify(list));
  } catch (error) {}
}

function recordPresetUsage(regionId, subregionId, options) {
  if (!regionId || !regionConfigMap[regionId]) {
    return;
  }

  var subId = isValidPresetSubregion(regionId, subregionId) ? (subregionId || '') : '';
  var list = getPresetUsageList();
  var now = Date.now();

  if (subId && options && options.upgradeFromEmptySubregion) {
    list = list.reduce(function (acc, entry) {
      if (entry.regionId === regionId && entry.subregionId === '') {
        var remaining = entry.count - 1;
        if (remaining > 0) {
          acc.push({
            regionId: entry.regionId,
            subregionId: '',
            count: remaining,
            lastUsedAt: entry.lastUsedAt
          });
        }
        return acc;
      }
      acc.push(entry);
      return acc;
    }, []);
  }

  var found = false;
  list = list.map(function (entry) {
    if (entry.regionId === regionId && entry.subregionId === subId) {
      found = true;
      return {
        regionId: regionId,
        subregionId: subId,
        count: Math.min(999999, entry.count + 1),
        lastUsedAt: now
      };
    }
    return entry;
  });

  if (!found) {
    list.push({
      regionId: regionId,
      subregionId: subId,
      count: 1,
      lastUsedAt: now
    });
  }

  setPresetUsageList(sortPresetUsageList(list).slice(0, MAX_STORED_PRESETS));
  renderPresetTabs();
}

function recordInitialPresetFromUrl() {
  var urlParams = new URLSearchParams(window.location.search);
  if (!urlParams.has('region') || !payload.regionId) {
    return;
  }
  var requestedSub = urlParams.has('subregion') ? (urlParams.get('subregion') || '') : '';
  recordPresetUsage(payload.regionId, requestedSub);
}

function resetPresetUsage() {
  try {
    localStorage.removeItem(PRESET_USAGE_KEY);
  } catch (error) {}
  state.transientRegionTouch = null;
  state.pendingSubregionUpgrade = false;
  renderPresetTabs();
  showMessage('已重置常用快捷栏');
}

function formatPresetLabel(regionId, subregionId) {
  var baseName = regionId === 'US_TAX_FREE'
    ? '免税州'
    : ((regionConfigMap[regionId] && regionConfigMap[regionId].nativeLabel) || regionId);
  if (!subregionId) {
    return baseName;
  }
  if (subregionId.length <= 3) {
    return baseName + ' ' + subregionId;
  }

  var options = getSubregionOptionsForRegion(regionId);
  var matched = null;
  for (var i = 0; i < options.length; i += 1) {
    if (options[i].id === subregionId) {
      matched = options[i];
      break;
    }
  }
  var shortSub = matched && matched.label
    ? matched.label.split('/')[0].trim().replace(/\s+Area$/i, '')
    : subregionId;
  return baseName + ' ' + shortSub;
}

function buildVisiblePresets(usedList) {
  var result = [];
  var seen = {};

  usedList.forEach(function (entry) {
    var key = entry.regionId + ':' + entry.subregionId;
    if (seen[key] || result.length >= MAX_VISIBLE_PRESETS) {
      return;
    }
    seen[key] = true;
    result.push({
      regionId: entry.regionId,
      subregionId: entry.subregionId,
      label: formatPresetLabel(entry.regionId, entry.subregionId),
      count: entry.count
    });
  });

  DEFAULT_PRESETS.forEach(function (entry) {
    var key = entry.regionId + ':' + entry.subregionId;
    if (seen[key] || result.length >= MAX_VISIBLE_PRESETS) {
      return;
    }
    seen[key] = true;
    result.push({
      regionId: entry.regionId,
      subregionId: entry.subregionId,
      label: entry.label,
      count: 0
    });
  });

  return result;
}

function renderPresetTabs() {
  var container = document.getElementById('presetTabs');
  var usedList = getPresetUsageList();
  var resetBtn = document.getElementById('resetPresetsBtn');

  if (resetBtn) {
    if (usedList.length === 0) {
      resetBtn.hidden = true;
      resetBtn.setAttribute('hidden', '');
    } else {
      resetBtn.hidden = false;
      resetBtn.removeAttribute('hidden');
    }
  }

  if (!container) {
    return;
  }

  var presets = buildVisiblePresets(usedList);
  container.innerHTML = presets.map(function (entry) {
    var titleAttr = entry.count ? (' title="已使用 ' + String(entry.count) + ' 次"') : '';
    return '<button type="button" class="preset-tab" data-action="select-preset" data-region="' +
      escapeForHtml(entry.regionId) + '" data-subregion="' + escapeForHtml(entry.subregionId) +
      '" aria-pressed="false"' + titleAttr + '>' + escapeForHtml(entry.label) + '</button>';
  }).join('');

  updatePresetActiveState();
}

function updatePresetActiveState() {
  var selection = getCurrentSelection();
  var buttons = document.querySelectorAll('.preset-tab[data-action="select-preset"]');
  var currentSub = selection.subregionId || '';
  var hasExact = false;

  buttons.forEach(function (btn) {
    var presetRegion = btn.getAttribute('data-region') || '';
    var presetSubregion = btn.getAttribute('data-subregion') || '';
    if (presetRegion === selection.regionId && presetSubregion === currentSub) {
      hasExact = true;
    }
  });

  buttons.forEach(function (btn) {
    var presetRegion = btn.getAttribute('data-region') || '';
    var presetSubregion = btn.getAttribute('data-subregion') || '';
    var active = presetRegion === selection.regionId &&
      (hasExact ? presetSubregion === currentSub : presetSubregion === '');
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-pressed', active ? 'true' : 'false');
  });
}

function selectPreset(regionId, subregionId) {
  state.transientRegionTouch = null;
  state.pendingSubregionUpgrade = false;
  applySelection(regionId, subregionId || '');
  syncSelectionUrl(regionId, subregionId || '');
  updatePresetActiveState();
  generateCurrent(false);
}

async function generateCurrent(forceRefresh) {
  ensureSubregionSync();
  var selection = getCurrentSelection();
  var upgradeEmpty = Boolean(state.pendingSubregionUpgrade);
  state.pendingSubregionUpgrade = false;
  recordPresetUsage(selection.regionId || 'US', selection.subregionId || '', {
    upgradeFromEmptySubregion: upgradeEmpty
  });
  syncSelectionUrl(selection.regionId, selection.subregionId);
  updatePresetActiveState();

  if (state.generateController) {
    state.generateController.abort();
  }
  var controller = typeof AbortController === 'function' ? new AbortController() : null;
  state.generateController = controller;

  setGeneratingState(true);

  try {
    var query = new URLSearchParams();
    query.set('region', selection.regionId || 'US');
    if (selection.subregionId) {
      query.set('subregion', selection.subregionId);
    }
    if (forceRefresh) {
      query.set('refresh', '1');
    }
    var clientId = getOrCreateClientId();
    if (clientId) {
      query.set('cid', clientId);
    }

    var seen = getSeenAddresses(selection.regionId || 'US', selection.subregionId).slice(0, 16);
    seen.forEach(function (addr) {
      query.append('exclude', addr);
    });
    var seenNames = getSeenNames(selection.regionId || 'US').slice(0, 10);
    if (state.lastFullName && seenNames.indexOf(state.lastFullName) === -1) {
      seenNames.unshift(state.lastFullName);
    }
    seenNames.slice(0, 10).forEach(function (name) {
      query.append('excludeName', name);
    });

    var data = await fetchJson('/api/generate?' + query.toString(), {
      signal: controller ? controller.signal : undefined
    });
    if (state.generateController === controller) {
      state.generateController = null;
    }
    applyGeneratedResult(data, selection.subregionId);
    setGeneratingState(false);
  } catch (error) {
    if (error && error.name === 'AbortError') {
      return;
    }
    if (state.generateController === controller) {
      state.generateController = null;
    }
    setGeneratingState(false);
    showMessage(generateErrorMessage(error), 'error');
  }
}

function generateErrorMessage(error) {
  var code = error && error.code ? error.code : '';
  if (code === 'timeout') {
    return '地理编码超时，请稍后再试';
  }
  if (code === 'rate_limit') {
    return '请求过于频繁，请一分钟后再试';
  }
  if (code === 'sparse') {
    return '当前子区域结果太少，请切换子区域或重试';
  }
  if (code === 'unknown_region') {
    return '未知地区参数';
  }
  if (code === 'nominatim') {
    return '上游地理编码服务暂不可用';
  }
  return '生成失败：' + ((error && error.message) || '请重试');
}

function formatRegionCodeClient(regionId) {
  return regionId === 'US_TAX_FREE' ? 'US-TF' : regionId;
}

function applyGeneratedResult(data, requestedSubregion) {
  payload.regionId = data.regionId;
  payload.subregionId = data.subregionId;
  payload.fromCache = Boolean(data.fromCache);
  payload.address = data.address;
  payload.profile = data.profile;
  payload.emailEntry = data.emailEntry;
  payload.regionLabel = data.regionLabel;
  state.lastFullName = data.profile && data.profile.fullNameLatin ? data.profile.fullNameLatin : '';

  if (data.address && data.address.fullAddress) {
    recordSeenAddress(data.regionId, data.subregionId, data.address.fullAddress);
  }
  if (data.profile && data.regionId) {
    recordSeenName(data.regionId, data.profile.fullNameLatin || data.profile.fullNameNative || '');
  }

  var payloadNode = document.getElementById('appPayload');
  if (payloadNode) {
    payloadNode.textContent = JSON.stringify({
      regionId: payload.regionId,
      subregionId: payload.subregionId,
      fromCache: payload.fromCache,
      regionConfigs: payload.regionConfigs,
      subregionOptionsByRegion: payload.subregionOptionsByRegion,
      address: payload.address,
      profile: payload.profile,
      emailEntry: payload.emailEntry,
      regionLabel: payload.regionLabel
    });
  }

  var keepSubregion = requestedSubregion === '' ? '' : data.subregionId;
  applySelection(data.regionId, keepSubregion);
  updatePresetActiveState();

  var heading = document.getElementById('resultHeading');
  if (heading) {
    var baseTitle = data.regionNativeLabel || data.regionLabel || '';
    heading.textContent = baseTitle + (data.subregionId ? (' · ' + data.subregionId) : '');
  }

  var sourceBadge = document.getElementById('sourceBadge');
  if (sourceBadge) {
    sourceBadge.textContent = data.fromCache ? '缓存池' : '实时定位';
  }

  var phoneHint = document.getElementById('phoneHint');
  if (phoneHint && data.profile) {
    var regionText = data.regionNativeLabel || data.regionLabel || '';
    phoneHint.textContent = data.profile.phonePrefix
      ? ('号段 ' + data.profile.phonePrefix)
      : (data.subregionId ? (regionText + ' · ' + data.subregionId) : (data.profile.phoneExplanation || regionText));
  }

  renderIdentityGrid();

  var addressGrid = document.getElementById('addressGrid');
  if (addressGrid && data.address) {
    addressGrid.innerHTML = buildAddressRows(data).map(renderClientInfoRow).join('');
  }

  var mapLink = document.getElementById('mapExternalLink');
  if (mapLink && data.address && data.address.mapExternalUrl) {
    mapLink.setAttribute('href', data.address.mapExternalUrl);
  }

  var mapFrame = document.getElementById('mapFrame');
  var mapLoading = document.getElementById('mapLoading');
  if (mapFrame && data.address && data.address.mapEmbedUrl) {
    if (mapLoading) {
      mapLoading.hidden = false;
      mapLoading.textContent = '加载地图…';
    }
    mapFrame.src = data.address.mapEmbedUrl;
  }

  renderInbox();
}

function renderIdentityGrid() {
  var identityGrid = document.getElementById('identityGrid');
  if (!identityGrid || !payload.profile) {
    return;
  }

  identityGrid.innerHTML = buildIdentityRows(payload.profile, payload.emailEntry, getLiveInbox())
    .map(renderClientInfoRow)
    .join('');
}

function buildIdentityRows(profile, emailEntry, activeInbox) {
  var hasDistinctNative = Boolean(profile.fullNameNative && profile.fullNameNative !== profile.fullNameLatin);
  var nameRows = hasDistinctNative
    ? [
        { label: '本地名', value: profile.fullNameNative, secondary: null },
        { label: '罗马字名', value: profile.fullNameLatin, secondary: null }
      ]
    : [
        { label: '全名', value: profile.fullNameLatin || profile.fullNameNative, secondary: null }
      ];

  var nationalDigits = profile.phoneNational || '';
  var hasLiveInbox = Boolean(activeInbox && activeInbox.address);
  var emailRow = {
    label: '邮箱',
    value: hasLiveInbox ? activeInbox.address : ((emailEntry && emailEntry.address) || ''),
    secondary: hasLiveInbox
      ? ('实时收件箱 · ' + (activeInbox.provider || 'Live'))
      : '格式占位 · 非真实收信',
    actionName: hasLiveInbox ? '' : 'create-inbox',
    actionLabel: hasLiveInbox ? '' : '启用临时收件箱',
    mono: true
  };

  var birthRows = profile.birthDate
    ? [{
        label: '生日',
        value: profile.birthDate,
        secondary: null,
        chipValue: profile.birthDateAlt || '',
        chipLabel: profile.birthDateAlt || '',
        chipCopyLabel: '生日',
        mono: true
      }]
    : [];

  return [
    { label: '姓', value: profile.familyNameNative, secondary: profile.familyNameLatin },
    { label: '名', value: profile.givenNameNative, secondary: profile.givenNameLatin }
  ].concat(nameRows, [
    { label: '性别', value: profile.gender, secondary: null }
  ], birthRows, [
    {
      label: '电话',
      value: profile.phone,
      secondary: profile.phonePrefix ? ('号段 ' + profile.phonePrefix) : '',
      chipValue: nationalDigits && nationalDigits !== profile.phone ? nationalDigits : '',
      chipLabel: nationalDigits ? ('纯数字 ' + nationalDigits) : '',
      chipCopyLabel: '纯数字电话',
      mono: true
    },
    emailRow
  ]);
}

function buildAddressRows(data) {
  var address = data.address || {};
  var regionConfig = regionConfigMap[data.regionId] || {};
  var districtHint = address.district && address.district !== 'N/A' && address.district !== address.city
    ? address.district
    : null;
  var regionDisplay = (data.regionNativeLabel || regionConfig.nativeLabel || data.regionLabel || regionConfig.label || '') +
    ' · ' + formatRegionCodeClient(data.regionId);
  var hasNumberUpgrade = Boolean(address.streetWithNumber && address.streetWithNumber !== address.street);
  var numberedStreetChip = hasNumberUpgrade
    ? (address.streetWithNumberAscii || address.streetWithNumber)
    : '';
  var asciiStreetChip = !hasNumberUpgrade && address.streetAscii && address.streetAscii !== address.street
    ? address.streetAscii
    : '';
  var line2Rows = address.addressLine2
    ? [{ label: '单元 / 楼层', value: address.addressLine2, secondary: '可选 · Line 2', mono: true }]
    : [];
  var asciiCityChip = address.cityAscii && address.cityAscii !== address.city ? address.cityAscii : '';
  var compactPostalChip = address.postalCodeCompact && address.postalCodeCompact !== address.postalCode
    ? address.postalCodeCompact
    : '';
  var asciiFullChip = address.fullAddressAscii && address.fullAddressAscii !== address.fullAddress
    ? address.fullAddressAscii
    : '';

  return [
    {
      label: '街道',
      value: address.street,
      secondary: null,
      chipValue: numberedStreetChip || asciiStreetChip,
      chipLabel: numberedStreetChip ? ('补门牌 ' + numberedStreetChip) : (asciiStreetChip ? 'ASCII 街道' : ''),
      chipCopyLabel: numberedStreetChip ? '含门牌街道' : 'ASCII 街道'
    }
  ].concat(line2Rows, [
    {
      label: '城市',
      value: address.city,
      secondary: districtHint,
      chipValue: asciiCityChip,
      chipLabel: asciiCityChip ? ('ASCII ' + asciiCityChip) : '',
      chipCopyLabel: 'ASCII 城市'
    },
    { label: regionConfig.adminLabelNative || regionConfig.adminLabel || '州/省', value: address.admin, secondary: null },
    {
      label: regionConfig.postalLabelNative || regionConfig.postalLabel || '邮编',
      value: address.postalCode,
      secondary: null,
      chipValue: compactPostalChip,
      chipLabel: compactPostalChip ? ('纯字符 ' + compactPostalChip) : '',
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
  ]);
}

function renderClientInfoRow(row) {
  var secondary = row.secondary && row.secondary !== row.value
    ? '<span class="kv-sub">' + escapeForHtml(row.secondary) + '</span>'
    : '';
  var chip = row.chipValue
    ? '<button type="button" class="inline-chip" data-copy-value="' + escapeForHtml(row.chipValue) + '" data-copy-label="' + escapeForHtml(row.chipCopyLabel || row.label || '') + '">' + escapeForHtml(row.chipLabel || row.chipValue) + '</button>'
    : '';
  var actionChip = row.actionName
    ? '<button type="button" class="inline-chip accent" data-action="' + escapeForHtml(row.actionName) + '">' + escapeForHtml(row.actionLabel || '') + '</button>'
    : '';
  var label = row.label || '';
  var valueClass = row.mono ? 'kv-val mono' : 'kv-val';

  return '<div class="kv-row copy-card" role="button" tabindex="0" aria-label="复制 ' + escapeForHtml(label) + '" data-copy-value="' + escapeForHtml(row.value || '') + '" data-copy-label="' + escapeForHtml(label) + '">' +
    '<div class="kv-key">' + escapeForHtml(label) + '</div>' +
    '<div class="kv-main"><span class="' + valueClass + '">' + escapeForHtml(row.value || '') + '</span>' + secondary + '</div>' +
    '<div class="kv-tail">' + chip + actionChip + '<span class="kv-copy-hint" aria-hidden="true">复制</span></div>' +
  '</div>';
}

function syncSelectionUrl(regionId, subregionId) {
  window.history.replaceState({}, '', buildQuery(regionId, subregionId, false));
}

function changeRegion(regionId) {
  var nextSubregion = renderSubregionOptions(regionId, '');
  state.transientRegionTouch = nextSubregion === ''
    ? { regionId: regionId, at: Date.now() }
    : null;
  state.pendingSubregionUpgrade = false;
  syncSelectionUrl(regionId, nextSubregion);
  updatePresetActiveState();
  generateCurrent(false);
}

function changeSubregion(subregionId) {
  var selection = getCurrentSelection();
  state.pendingSubregionUpgrade = Boolean(
    subregionId &&
    state.transientRegionTouch &&
    state.transientRegionTouch.regionId === selection.regionId &&
    (Date.now() - state.transientRegionTouch.at) <= TRANSIENT_REGION_UPGRADE_MS
  );
  state.transientRegionTouch = null;
  syncSelectionUrl(selection.regionId, subregionId);
  updatePresetActiveState();
  generateCurrent(false);
}

async function copyToClipboard(text, label) {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
    } else {
      fallbackCopy(text);
    }

    showCopyToast(label);
  } catch (error) {
    showMessage('复制失败，请手动复制', 'error');
  }
}

function copyIdentityPack() {
  var profile = payload.profile || {};
  var address = payload.address || {};
  var inbox = getLiveInbox();
  var email = inbox && inbox.address ? inbox.address : ((payload.emailEntry && payload.emailEntry.address) || '');
  var lines = [];

  if (profile.fullNameNative && profile.fullNameNative !== profile.fullNameLatin) {
    lines.push(profile.fullNameNative);
  }
  if (profile.fullNameLatin) {
    lines.push(profile.fullNameLatin);
  }
  if (profile.birthDate) {
    lines.push(profile.birthDate);
  }
  if (profile.phone) {
    lines.push(profile.phone);
  }
  if (email) {
    lines.push(email);
  }
  if (address.fullAddress) {
    lines.push(address.fullAddress);
  }

  copyToClipboard(lines.filter(Boolean).join('\n'), '整套身份');
}

function copyAddressOnly() {
  copyToClipboard((payload.address && payload.address.fullAddress) || '', '完整地址');
}

function fallbackCopy(text) {
  var input = document.createElement('textarea');
  input.value = text;
  input.setAttribute('readonly', '');
  input.style.position = 'absolute';
  input.style.left = '-9999px';
  document.body.appendChild(input);
  input.select();
  document.execCommand('copy');
  document.body.removeChild(input);
}

function showCopyToast(label) {
  var toast = document.getElementById('copyToast');
  if (!toast) {
    return;
  }

  toast.textContent = label ? ('已复制 · ' + label) : '已复制';
  toast.classList.add('visible');
  if (state.copyToastTimerId) {
    clearTimeout(state.copyToastTimerId);
  }

  state.copyToastTimerId = setTimeout(function () {
    toast.classList.remove('visible');
  }, 1200);
}

function getInboxHint() {
  var fullName = payload.profile && payload.profile.fullNameLatin ? payload.profile.fullNameLatin : 'address-user';
  return (fullName + '-' + payload.regionId).toLowerCase().replace(/[^a-z0-9]+/g, '-');
}

async function withInboxBusy(task) {
  if (state.inboxBusy) {
    return;
  }

  state.inboxBusy = true;
  renderInbox();

  try {
    return await task();
  } finally {
    state.inboxBusy = false;
    renderInbox();
  }
}

async function createLiveInbox() {
  return withInboxBusy(async function () {
    showMessage('正在创建临时收件箱…');
    var data = await fetchJson('/api/inbox/create', {
      method: 'POST',
      headers: {
        'content-type': 'application/json'
      },
      body: JSON.stringify({ hint: getInboxHint() })
    });

    setLiveInbox({
      provider: data.provider,
      providerUrl: data.providerUrl,
      attributionUrl: data.attributionUrl,
      address: data.address,
      password: data.password,
      token: data.token,
      createdAt: data.createdAt,
      refreshedAt: new Date().toISOString(),
      messages: [],
      selectedMessage: null
    });
    renderIdentityGrid();
    renderInbox();
    showMessage('收件箱已就绪（' + (data.provider || 'Live') + '）');
  }).catch(function (error) {
    showMessage('创建收件箱失败：' + error.message, 'error');
  });
}

function clearLiveInbox() {
  setLiveInbox(null);
  syncInboxPolling();
  renderIdentityGrid();
  renderInbox();
  showMessage('已清除当前标签页的收件箱会话', 'warning');
}

async function refreshInboxMessages(options) {
  var silent = Boolean(options && options.silent);
  var inbox = getLiveInbox();
  if (!inbox || !inbox.token) {
    renderInbox();
    return;
  }

  if (state.inboxBusy) {
    return;
  }

  var previousCount = Array.isArray(inbox.messages) ? inbox.messages.length : 0;
  var previousTopId = previousCount > 0 ? inbox.messages[0].id : '';

  if (!silent) {
    state.inboxBusy = true;
    renderInbox();
  }

  try {
    var data = await fetchJson('/api/inbox/messages', {
      headers: {
        Authorization: 'Bearer ' + inbox.token
      }
    });

    var nextMessages = data.messages || [];
    var hasNewMail = nextMessages.length > previousCount || (nextMessages.length > 0 && nextMessages[0].id !== previousTopId);

    setLiveInbox({
      address: inbox.address,
      password: inbox.password,
      token: inbox.token,
      provider: inbox.provider,
      providerUrl: inbox.providerUrl,
      attributionUrl: inbox.attributionUrl,
      createdAt: inbox.createdAt,
      refreshedAt: new Date().toISOString(),
      messages: nextMessages,
      selectedMessage: inbox.selectedMessage
    });

    if (hasNewMail) {
      showMessage('收到新邮件');
      if (!inbox.selectedMessage && nextMessages[0] && nextMessages[0].id) {
        state.inboxBusy = false;
        await openInboxMessage(nextMessages[0].id);
        return;
      }
    }
  } catch (error) {
    if (!silent) {
      showMessage('收件箱刷新失败：' + error.message, 'error');
    }
  } finally {
    state.inboxBusy = false;
    if (!silent || document.visibilityState === 'visible') {
      renderInbox();
    }
  }
}

async function openInboxMessage(messageId) {
  var inbox = getLiveInbox();
  if (!inbox || !inbox.token || !messageId) {
    return;
  }

  return withInboxBusy(async function () {
    var data = await fetchJson('/api/inbox/message?id=' + encodeURIComponent(messageId), {
      headers: {
        Authorization: 'Bearer ' + inbox.token
      }
    });

    setLiveInbox({
      address: inbox.address,
      password: inbox.password,
      token: inbox.token,
      provider: inbox.provider,
      providerUrl: inbox.providerUrl,
      attributionUrl: inbox.attributionUrl,
      createdAt: inbox.createdAt,
      refreshedAt: inbox.refreshedAt,
      messages: inbox.messages,
      selectedMessage: data.message || null
    });
  }).catch(function (error) {
    showMessage('读取邮件失败：' + error.message, 'error');
  });
}

function syncInboxPolling() {
  var inbox = getLiveInbox();
  if (inbox && inbox.token) {
    if (!state.inboxPollTimerId) {
      state.inboxPollTimerId = setInterval(function () {
        if (document.visibilityState === 'visible' && !state.inboxBusy) {
          refreshInboxMessages({ silent: true });
        }
      }, 12000);
    }
    return;
  }

  if (state.inboxPollTimerId) {
    clearInterval(state.inboxPollTimerId);
    state.inboxPollTimerId = null;
  }
}

function extractOtpCode(text) {
  var source = String(text || '');
  var keywordMatch = source.match(/(?:code|otp|pin|passcode|verification|verify|token|验证码|动态码|校验码)[^\dA-Z]{0,24}(\d{4,8})\b/i);
  if (keywordMatch && keywordMatch[1]) {
    return keywordMatch[1];
  }

  var sixDigit = source.match(/\b(\d{6})\b/);
  if (sixDigit && sixDigit[1]) {
    return sixDigit[1];
  }

  var tokenMatch = source.match(/(?:^|\s)(\d{4,8})(?:\s|$)/m);
  if (tokenMatch && tokenMatch[1] && !/^(19|20)\d{2}$/.test(tokenMatch[1])) {
    return tokenMatch[1];
  }

  return '';
}

function renderInbox() {
  var inboxMeta = document.getElementById('inboxMeta');
  var inboxActions = document.getElementById('inboxActions');
  var inboxList = document.getElementById('inboxList');
  var inboxDetail = document.getElementById('inboxDetail');
  var inboxAttribution = document.getElementById('inboxAttribution');
  var inbox = getLiveInbox();
  var emailEntry = payload.emailEntry || {
    address: '',
    helperText: 'Suggested alias unavailable'
  };

  if (!inboxMeta || !inboxActions || !inboxList || !inboxDetail) {
    return;
  }

  syncInboxPolling();

  if (!inbox || !inbox.address) {
    inboxMeta.innerHTML =
      '<div class="inbox-empty">' +
        '当前为格式占位邮箱。开启后可实时接收验证码，每 12 秒自动查信。' +
        '<span class="inbox-alias">' + escapeForHtml(emailEntry.address) + '</span>' +
      '</div>';
    inboxActions.innerHTML =
      '<button class="btn-primary full-width" type="button" data-action="create-inbox"' + disabledAttr(state.inboxBusy) + '>' +
        (state.inboxBusy ? '创建中…' : '创建真实临时邮箱') +
      '</button>';
    inboxList.innerHTML = '';
    inboxList.hidden = true;
    inboxDetail.innerHTML = '';
    inboxDetail.hidden = true;
    if (inboxAttribution) {
      inboxAttribution.innerHTML = '服务商：<a href="https://mail.tm" target="_blank" rel="noreferrer">mail.tm</a>（受限自动切换 Guerrilla Mail）';
    }
    return;
  }

  if (inboxAttribution) {
    inboxAttribution.innerHTML = '当前服务：<a href="' + escapeForHtml(inbox.providerUrl || 'https://mail.tm') + '" target="_blank" rel="noreferrer">' + escapeForHtml(inbox.provider || 'mail.tm') + '</a> · 每 12 秒查信';
  }

  var refreshedText = inbox.refreshedAt ? new Date(inbox.refreshedAt).toLocaleTimeString() : '尚未刷新';
  var passwordMarkup = inbox.password
    ? '<div class="cred-line"><span class="cred-label">密码</span><span class="cred-value">' + escapeForHtml(inbox.password) + '</span><button class="btn-link" type="button" data-copy-value="' + escapeForHtml(inbox.password) + '" data-copy-label="收件箱密码">复制</button></div>'
    : '';

  inboxMeta.innerHTML =
    '<div class="inbox-cred">' +
      '<div class="cred-line"><span class="cred-label">地址</span><span class="cred-value">' + escapeForHtml(inbox.address) + '</span><button class="btn-link" type="button" data-copy-value="' + escapeForHtml(inbox.address) + '" data-copy-label="收件箱地址">复制</button></div>' +
      passwordMarkup +
    '</div>' +
    '<div class="inbox-footnote">' + escapeForHtml(inbox.provider || 'Live') + ' · 更新于 ' + escapeForHtml(refreshedText) + '</div>';

  inboxActions.innerHTML =
    '<button class="btn-ghost small" type="button" data-action="refresh-inbox"' + disabledAttr(state.inboxBusy) + '>' + (state.inboxBusy ? '刷新中…' : '刷新邮件') + '</button>' +
    '<button class="btn-subtle" type="button" data-action="clear-inbox"' + disabledAttr(state.inboxBusy) + '>清除会话</button>';

  inboxList.hidden = false;
  if (!inbox.messages || inbox.messages.length === 0) {
    inboxList.innerHTML = '<div class="inbox-empty">暂无邮件。将上方地址填入注册表单后会自动拉取。</div>';
  } else {
    inboxList.innerHTML = inbox.messages.map(function (message) {
      var otp = extractOtpCode((message.subject || '') + ' ' + (message.intro || ''));
      var otpChip = otp
        ? '<span class="otp-pill" role="button" tabindex="0" data-copy-value="' + escapeForHtml(otp) + '" data-copy-label="验证码">' + escapeForHtml(otp) + '</span>'
        : '';
      return '<div class="mail-item" role="button" tabindex="0" data-action="open-message" data-message-id="' + escapeForHtml(message.id) + '"' + disabledAttr(state.inboxBusy) + '>' +
        '<div class="mail-item-head"><span class="mail-subject">' + escapeForHtml(message.subject) + '</span>' + otpChip + '</div>' +
        '<span class="mail-from">' + escapeForHtml(message.from) + '</span>' +
        '<span class="mail-intro">' + escapeForHtml(message.intro || '') + '</span>' +
      '</div>';
    }).join('');
  }

  if (!inbox.selectedMessage) {
    inboxDetail.innerHTML = '';
    inboxDetail.hidden = true;
    return;
  }

  inboxDetail.hidden = false;
  var detailOtp = extractOtpCode((inbox.selectedMessage.subject || '') + '\n' + (inbox.selectedMessage.body || inbox.selectedMessage.intro || ''));
  var detailOtpBtn = detailOtp
    ? '<button class="btn-primary small" type="button" data-copy-value="' + escapeForHtml(detailOtp) + '" data-copy-label="验证码">复制验证码 · ' + escapeForHtml(detailOtp) + '</button>'
    : '';

  inboxDetail.innerHTML =
    '<div class="mail-detail">' +
      '<div class="mail-detail-head"><strong>' + escapeForHtml(inbox.selectedMessage.subject) + '</strong>' + detailOtpBtn + '</div>' +
      '<div class="mail-detail-submeta">发件人：' + escapeForHtml(inbox.selectedMessage.from) + '</div>' +
      '<div class="mail-detail-submeta">收件人：' + escapeForHtml(inbox.selectedMessage.to || inbox.address) + '</div>' +
      '<pre class="mail-body">' + escapeForHtml(inbox.selectedMessage.body || inbox.selectedMessage.intro || '') + '</pre>' +
    '</div>';
}

function showSaveDialog() {
  var dialog = document.getElementById('saveDialog');
  var noteInput = document.getElementById('noteInput');
  if (!dialog) {
    return;
  }

  dialog.hidden = false;
  dialog.setAttribute('aria-hidden', 'false');
  if (noteInput) {
    noteInput.value = '';
    noteInput.focus();
  }
}

function closeSaveDialog() {
  var dialog = document.getElementById('saveDialog');
  if (!dialog) {
    return;
  }

  dialog.hidden = true;
  dialog.setAttribute('aria-hidden', 'true');
}

function showMessage(text, tone) {
  var host = document.getElementById('messageHost');
  if (!host) {
    return;
  }

  var node = document.createElement('div');
  node.className = 'flash-message ' + (tone || 'success');
  node.textContent = text;
  node.setAttribute('role', tone === 'error' ? 'alert' : 'status');
  host.appendChild(node);
  setTimeout(function () {
    node.remove();
  }, 2400);
}

function saveAddress() {
  var noteInput = document.getElementById('noteInput');
  var note = noteInput && noteInput.value.trim() ? noteInput.value.trim() : '无备注';
  var addresses = getSavedAddresses();
  var exists = addresses.some(function (entry) {
    return entry.fullAddress === payload.address.fullAddress;
  });

  if (exists) {
    showMessage('已保存过相同地址', 'warning');
    return;
  }

  var inbox = getLiveInbox();
  var activeEmail = inbox && inbox.address ? inbox.address : ((payload.emailEntry && payload.emailEntry.address) || '');

  addresses.unshift({
    note: note,
    region: payload.regionLabel,
    name: payload.profile.fullNameLatin,
    nativeName: payload.profile.fullNameNative,
    phone: payload.profile.phone,
    phoneNational: payload.profile.phoneNational || '',
    email: activeEmail,
    street: payload.address.street,
    city: payload.address.city,
    admin: payload.address.admin,
    postalCode: payload.address.postalCode,
    fullAddress: payload.address.fullAddress,
    savedAt: new Date().toISOString()
  });
  setSavedAddresses(addresses);
  renderSavedAddresses();
  closeSaveDialog();
  showMessage('已保存到本地记录');
}

function deleteAddress(index) {
  var addresses = getSavedAddresses();
  if (!Number.isInteger(index) || index < 0 || index >= addresses.length) {
    return;
  }

  addresses.splice(index, 1);
  setSavedAddresses(addresses);
  renderSavedAddresses();
}

function renderSavedAddresses() {
  var rows = getSavedAddresses();
  var list = document.getElementById('savedAddressesList');
  if (!list) {
    return;
  }

  if (!rows.length) {
    list.innerHTML = '<div class="saved-empty">暂无已存记录。点击右上角「保存」归档当前身份。</div>';
    return;
  }

  list.innerHTML = rows.map(function (row, index) {
    var chips = [
      row.name ? '<button class="tiny-link" type="button" data-copy-value="' + escapeForHtml(row.name) + '" data-copy-label="姓名">复制姓名</button>' : '',
      row.phone ? '<button class="tiny-link" type="button" data-copy-value="' + escapeForHtml(row.phone) + '" data-copy-label="电话">复制电话</button>' : '',
      row.email ? '<button class="tiny-link" type="button" data-copy-value="' + escapeForHtml(row.email) + '" data-copy-label="邮箱">复制邮箱</button>' : '',
      row.postalCode && row.postalCode !== 'N/A' ? '<button class="tiny-link" type="button" data-copy-value="' + escapeForHtml(row.postalCode) + '" data-copy-label="邮编">复制邮编</button>' : '',
      '<button class="tiny-link" type="button" data-copy-value="' + escapeForHtml(row.fullAddress) + '" data-copy-label="地址">复制地址</button>'
    ].filter(Boolean).join('');

    var noteHtml = row.note && row.note !== '无备注'
      ? '<p class="saved-note">' + escapeForHtml(row.note) + '</p>'
      : '';

    return '<div class="saved-row">' +
      '<div class="saved-row-head">' +
        '<strong>' + escapeForHtml(row.name) + '</strong>' +
        '<span class="saved-region">' + escapeForHtml(row.region) + '</span>' +
      '</div>' +
      noteHtml +
      '<p class="saved-address">' + escapeForHtml(row.fullAddress) + '</p>' +
      '<p class="saved-meta">' + escapeForHtml(row.phone) + (row.email ? (' · ' + escapeForHtml(row.email)) : '') + '</p>' +
      '<div class="saved-actions">' +
        chips +
        '<button class="tiny-link danger" type="button" data-action="delete-saved" data-index="' + String(index) + '">删除</button>' +
      '</div>' +
    '</div>';
  }).join('');
}

function exportToCSV() {
  var rows = getSavedAddresses();
  if (!rows.length) {
    showMessage('没有可导出的记录', 'warning');
    return;
  }

  var headers = ['备注', '地区', '姓名', '电话', '纯数字电话', '邮箱', '街道', '城市', '州/省', '邮编', '完整地址'];
  var content = [headers.join(',')].concat(rows.map(function (row) {
    return [
      row.note || '',
      row.region || '',
      row.name || '',
      row.phone || '',
      row.phoneNational || '',
      row.email || '',
      row.street || '',
      row.city || '',
      row.admin || '',
      row.postalCode || '',
      row.fullAddress || ''
    ]
      .map(function (field) {
        return '"' + String(field).replace(/"/g, '""') + '"';
      })
      .join(',');
  })).join('\n');

  downloadBlob(new Blob([new Uint8Array([0xEF, 0xBB, 0xBF]), content], { type: 'text/csv;charset=utf-8;' }), 'saved-addresses.csv');
}

function exportToJSON() {
  var rows = getSavedAddresses();
  if (!rows.length) {
    showMessage('没有可导出的记录', 'warning');
    return;
  }

  downloadBlob(new Blob([JSON.stringify(rows, null, 2)], { type: 'application/json;charset=utf-8;' }), 'saved-addresses.json');
}

function downloadBlob(blob, filename) {
  var link = document.createElement('a');
  var objectUrl = URL.createObjectURL(blob);
  link.href = objectUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(objectUrl);
}

function handleMapLoad() {
  var loadingNode = document.getElementById('mapLoading');
  if (loadingNode) {
    loadingNode.hidden = true;
  }
}

function handleMapError() {
  var loadingNode = document.getElementById('mapLoading');
  if (loadingNode) {
    loadingNode.hidden = false;
    loadingNode.textContent = '地图加载失败';
  }
}

async function shareResult() {
  var shareData = {
    title: 'AddyGen · 测试身份与地址',
    text: payload.address.fullAddress,
    url: window.location.href
  };

  if (navigator.share) {
    try {
      await navigator.share(shareData);
      return;
    } catch (error) {}
  }

  await copyToClipboard(window.location.href, '页面链接');
}

async function fetchJson(url, init) {
  var response = await fetch(url, init);
  var data = {};

  try {
    data = await response.json();
  } catch (error) {}

  if (!response.ok) {
    var message = data && data.error && data.error.message
      ? data.error.message
      : data.message || data.detail || 'Request failed';
    var error = new Error(message);
    error.code = data && data.error && data.error.code ? data.error.code : '';
    error.status = response.status;
    throw error;
  }

  return data;
}

function escapeForHtml(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function disabledAttr(disabled) {
  return disabled ? ' disabled aria-disabled="true"' : '';
}
`
}
