export function getClientScript () {
  return String.raw`
const SAVED_ADDRESSES_KEY = 'saved-addresses-v2';
const LIVE_INBOX_KEY = 'live-temp-inbox-v2';
const SEEN_HISTORY_KEY = 'seen-history-v1';
const THEME_KEY = 'addygen-theme';
const MAX_SEEN_PER_BUCKET = 10;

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
  lastFullName: payload.profile && payload.profile.fullNameLatin ? payload.profile.fullNameLatin : ''
};

init();

function init() {
  initTheme();
  recordInitialHistory();
  syncSelectionControlsFromUrl();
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
  updatePresetActiveState();

  window.addEventListener('pageshow', function () {
    setGeneratingState(false);
    syncSelectionControlsFromUrl();
    updatePresetActiveState();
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
    btn.textContent = next === 'light' ? '深色模式 / Dark' : '浅色模式 / Light';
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
}

function getSeenStore() {
  try {
    var raw = sessionStorage.getItem(SEEN_HISTORY_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch (error) {
    return {};
  }
}

function setSeenStore(store) {
  try {
    sessionStorage.setItem(SEEN_HISTORY_KEY, JSON.stringify(store));
  } catch (error) {}
}

function pushToBucket(store, key, fullAddress) {
  var list = Array.isArray(store[key]) ? store[key] : [];
  var next = [fullAddress].concat(list.filter(function (item) {
    return item !== fullAddress;
  })).slice(0, MAX_SEEN_PER_BUCKET);
  store[key] = next;
}

function recordSeenAddress(regionId, subregionId, fullAddress) {
  if (!regionId || !fullAddress) {
    return;
  }

  var store = getSeenStore();
  if (subregionId) {
    pushToBucket(store, regionId + ':' + subregionId, fullAddress);
  }
  pushToBucket(store, regionId + ':any', fullAddress);
  setSeenStore(store);
}

function getSeenAddresses(regionId, subregionId) {
  var store = getSeenStore();
  var key = regionId + ':' + (subregionId || 'any');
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
    generateBtn.textContent = busy ? '生成中...' : '换一条 / Next';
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
    subregionLabel.textContent = regionConfig.subregionLabelNative + ' / ' + regionConfig.subregionLabel;
  }

  if (!subregionSelect) {
    return preferredSubregion || '';
  }

  var anyMarkup = '<option value="">🎲 随机子区域 / Any</option>';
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

function updatePresetActiveState() {
  var selection = getCurrentSelection();
  var buttons = document.querySelectorAll('.preset-pill[data-action="select-preset"]');
  buttons.forEach(function (btn) {
    var presetRegion = btn.getAttribute('data-region') || '';
    var presetSubregion = btn.getAttribute('data-subregion') || '';
    var active = presetRegion === selection.regionId && (!presetSubregion || presetSubregion === selection.subregionId);
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-pressed', active ? 'true' : 'false');
  });
}

function selectPreset(regionId, subregionId) {
  applySelection(regionId, subregionId || '');
  syncSelectionUrl(regionId, subregionId || '');
  updatePresetActiveState();
  generateCurrent(false);
}

async function generateCurrent(forceRefresh) {
  ensureSubregionSync();
  var selection = getCurrentSelection();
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

    var seen = getSeenAddresses(selection.regionId || 'US', selection.subregionId);
    seen.forEach(function (addr) {
      query.append('exclude', addr);
    });
    if (state.lastFullName) {
      query.set('excludeName', state.lastFullName);
    }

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
    return '地理编码超时 / Geocoding timed out';
  }
  if (code === 'rate_limit') {
    return '请求太频繁 / Rate limited, try again shortly';
  }
  if (code === 'sparse') {
    return '这个区域结果太少 / Not enough complete OSM results';
  }
  if (code === 'unknown_region') {
    return '未知地区 / Unknown region';
  }
  if (code === 'nominatim') {
    return '上游地理编码失败 / Nominatim is unavailable';
  }
  return '生成失败 / ' + ((error && error.message) || 'Generate failed');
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

  var regionConfig = regionConfigMap[data.regionId] || {};
  var flagPrefix = (data.regionFlag || regionConfig.flag || '') ? ((data.regionFlag || regionConfig.flag) + ' ') : '';

  var heading = document.getElementById('resultHeading');
  if (heading) {
    heading.textContent = flagPrefix + (data.regionNativeLabel || '') + ' / ' + (data.regionLabel || '');
  }

  var sourceBadge = document.getElementById('sourceBadge');
  if (sourceBadge) {
    sourceBadge.textContent = data.fromCache ? '极速池 · Cached' : 'OSM 实时 · Live';
  }

  var phoneHint = document.getElementById('phoneHint');
  if (phoneHint && data.profile) {
    var areaPrefix = data.profile.phonePrefix ? ('区号/号段 ' + data.profile.phonePrefix) : '';
    var regionText = data.regionNativeLabel || data.regionLabel || '';
    phoneHint.textContent = areaPrefix
      ? ('已按 ' + regionText + (data.subregionId ? (' (' + data.subregionId + ')') : '') + ' 匹配本地号码格式（' + areaPrefix + '），可单独复制纯数字本地号。')
      : (data.profile.phoneExplanation || '');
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
      mapLoading.textContent = '地图加载中 / Loading map...';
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
        { label: '本地姓名 / Native', value: profile.fullNameNative, secondary: null, span: 'compact' },
        { label: '英文姓名 / Romanized', value: profile.fullNameLatin, secondary: null, span: 'compact' }
      ]
    : [
        { label: '全名 / Full Name', value: profile.fullNameLatin || profile.fullNameNative, secondary: null, span: 'compact' }
      ];

  var nationalDigits = profile.phoneNational || '';
  var hasLiveInbox = Boolean(activeInbox && activeInbox.address);
  var emailRow = {
    label: '邮箱 / Email',
    value: hasLiveInbox ? activeInbox.address : ((emailEntry && emailEntry.address) || ''),
    secondary: hasLiveInbox
      ? ('已绑定实时收件箱 · ' + (activeInbox.provider || 'Live'))
      : '示例格式邮箱 · Form-valid placeholder',
    actionName: hasLiveInbox ? '' : 'create-inbox',
    actionLabel: hasLiveInbox ? '' : '创建真实收件箱',
    span: hasDistinctNative ? 'full' : 'compact'
  };

  return [
    { label: '姓 / Family', value: profile.familyNameNative, secondary: profile.familyNameLatin, span: 'compact' },
    { label: '名 / Given', value: profile.givenNameNative, secondary: profile.givenNameLatin, span: 'compact' }
  ].concat(nameRows, [
    { label: '性别 / Gender', value: profile.gender, secondary: null, span: 'compact' },
    {
      label: '电话 / Phone',
      value: profile.phone,
      secondary: profile.phonePrefix ? ('Prefix ' + profile.phonePrefix) : '',
      chipValue: nationalDigits && nationalDigits !== profile.phone ? nationalDigits : '',
      chipLabel: nationalDigits ? ('纯数字 ' + nationalDigits) : '',
      chipCopyLabel: '纯数字电话 / National phone',
      span: 'compact'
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
  var flag = data.regionFlag || regionConfig.flag || '';
  var shortLabel = data.regionShortLabel || regionConfig.shortLabel || data.regionLabel || regionConfig.label || '';
  var regionDisplay = (flag ? (flag + ' ') : '') + (data.regionNativeLabel || regionConfig.nativeLabel || '') + ' / ' + shortLabel;

  return [
    { label: '街道 / Street', value: address.street, secondary: null, span: 'wide' },
    { label: '城市 / City', value: address.city, secondary: districtHint, span: 'compact' },
    { label: (regionConfig.adminLabelNative || 'Admin') + ' / ' + (regionConfig.adminLabel || 'Admin'), value: address.admin, secondary: null, span: 'compact' },
    { label: (regionConfig.postalLabelNative || 'Postal') + ' / ' + (regionConfig.postalLabel || 'Postal'), value: address.postalCode, secondary: null, span: 'compact' },
    { label: '国家 / Region', value: regionDisplay, secondary: null, span: 'compact' },
    { label: '完整地址 / Full', value: address.fullAddress, secondary: null, span: 'full' },
    { label: '经纬度 / Coordinates', value: address.coordinates, secondary: address.sourceLabel, span: 'full' }
  ];
}

function renderClientInfoRow(row) {
  var secondary = row.secondary && row.secondary !== row.value
    ? '<div class="info-secondary">' + escapeForHtml(row.secondary) + '</div>'
    : '';
  var chip = row.chipValue
    ? '<button type="button" class="inline-chip" data-copy-value="' + escapeForHtml(row.chipValue) + '" data-copy-label="' + escapeForHtml(row.chipCopyLabel || row.label || '') + '">' + escapeForHtml(row.chipLabel || row.chipValue) + '</button>'
    : '';
  var actionChip = row.actionName
    ? '<button type="button" class="inline-chip accent" data-action="' + escapeForHtml(row.actionName) + '">' + escapeForHtml(row.actionLabel || '') + '</button>'
    : '';
  var footer = (secondary || chip || actionChip)
    ? '<div class="info-extra">' + secondary + chip + actionChip + '</div>'
    : '';
  var spanClass = row.span ? ' ' + escapeForHtml(row.span) : '';

  return '<article class="info-row copy-card' + spanClass + '" role="button" tabindex="0" aria-label="Copy ' + escapeForHtml(row.label || '') + '" data-copy-value="' + escapeForHtml(row.value || '') + '" data-copy-label="' + escapeForHtml(row.label || '') + '">' +
    '<div class="info-meta"><span class="info-label">' + escapeForHtml(row.label || '') + '</span></div>' +
    '<div class="info-value"><span>' + escapeForHtml(row.value || '') + '</span>' + footer + '</div>' +
  '</article>';
}

function syncSelectionUrl(regionId, subregionId) {
  window.history.replaceState({}, '', buildQuery(regionId, subregionId, false));
}

function changeRegion(regionId) {
  var nextSubregion = renderSubregionOptions(regionId, '');
  syncSelectionUrl(regionId, nextSubregion);
  updatePresetActiveState();
  generateCurrent(false);
}

function changeSubregion(subregionId) {
  var selection = getCurrentSelection();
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
    showMessage('复制失败 / Copy failed', 'error');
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
  if (profile.phone) {
    lines.push(profile.phone);
  }
  if (email) {
    lines.push(email);
  }
  if (address.fullAddress) {
    lines.push(address.fullAddress);
  }

  copyToClipboard(lines.filter(Boolean).join('\n'), '身份信息 / identity');
}

function copyAddressOnly() {
  copyToClipboard((payload.address && payload.address.fullAddress) || '', '地址 / address');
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

  toast.textContent = label ? ('已复制 / Copied · ' + label) : '已复制 / Copied';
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
    showMessage('正在创建真实邮箱 / Creating inbox');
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
    showMessage('邮箱已创建 / Inbox ready (' + (data.provider || 'Live') + ')');
  }).catch(function (error) {
    showMessage('创建邮箱失败 / ' + error.message, 'error');
  });
}

function clearLiveInbox() {
  setLiveInbox(null);
  syncInboxPolling();
  renderIdentityGrid();
  renderInbox();
  showMessage('已清除当前标签页的邮箱会话 / Inbox session cleared', 'warning');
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
      showMessage('收到新邮件 / New email received');
      if (!inbox.selectedMessage && nextMessages[0] && nextMessages[0].id) {
        state.inboxBusy = false;
        await openInboxMessage(nextMessages[0].id);
        return;
      }
    }
  } catch (error) {
    if (!silent) {
      showMessage('收件箱刷新失败 / ' + error.message, 'error');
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
    showMessage('读取邮件失败 / ' + error.message, 'error');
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
        '<strong>还没有实时收件箱 / No live inbox yet</strong>' +
        '<span>左侧 @example.com 仅用于通过表单格式校验；点击下方按钮即可创建可收验证码的真实临时邮箱（每 12 秒自动查信）。</span>' +
        '<span class="inbox-alias">Placeholder: ' + escapeForHtml(emailEntry.address) + '</span>' +
      '</div>';
    inboxActions.innerHTML =
      '<button class="primary-btn full-width" type="button" data-action="create-inbox"' + disabledAttr(state.inboxBusy) + '>' +
        (state.inboxBusy ? '创建中 / Creating...' : '创建真实临时邮箱 / Create live inbox') +
      '</button>';
    inboxList.innerHTML = '';
    inboxList.hidden = true;
    inboxDetail.innerHTML = '';
    inboxDetail.hidden = true;
    if (inboxAttribution) {
      inboxAttribution.innerHTML = 'Inbox provider: <a href="https://mail.tm" target="_blank" rel="noreferrer">mail.tm</a> · fallback Guerrilla Mail';
    }
    return;
  }

  if (inboxAttribution) {
    inboxAttribution.innerHTML = 'Active provider: <a href="' + escapeForHtml(inbox.providerUrl || 'https://mail.tm') + '" target="_blank" rel="noreferrer">' + escapeForHtml(inbox.provider || 'mail.tm') + '</a> · auto-checking every 12s';
  }

  var refreshedText = inbox.refreshedAt ? new Date(inbox.refreshedAt).toLocaleTimeString() : 'Not refreshed yet';
  var passwordMarkup = inbox.password
    ? '<div class="cred-row"><span>Password</span><button class="tiny-copy" type="button" data-copy-value="' + escapeForHtml(inbox.password) + '" data-copy-label="邮箱密码 / Password">复制</button></div><strong>' + escapeForHtml(inbox.password) + '</strong>'
    : '';

  inboxMeta.innerHTML =
    '<div class="inbox-credentials">' +
      '<div class="cred-row"><span>Address · ' + escapeForHtml(inbox.provider || 'Live') + '</span><button class="tiny-copy" type="button" data-copy-value="' + escapeForHtml(inbox.address) + '" data-copy-label="收件箱地址 / Inbox">复制</button></div>' +
      '<strong>' + escapeForHtml(inbox.address) + '</strong>' +
      passwordMarkup +
      '<div class="inbox-footnote">Updated ' + escapeForHtml(refreshedText) + ' · session-only</div>' +
    '</div>';

  inboxActions.innerHTML =
    '<button class="ghost-btn small" type="button" data-action="refresh-inbox"' + disabledAttr(state.inboxBusy) + '>' + (state.inboxBusy ? '刷新中...' : '刷新邮件') + '</button>' +
    '<button class="ghost-btn small" type="button" data-action="clear-inbox"' + disabledAttr(state.inboxBusy) + '>清除会话</button>';

  inboxList.hidden = false;
  if (!inbox.messages || inbox.messages.length === 0) {
    inboxList.innerHTML = '<div class="inbox-empty">暂无邮件。将上方地址填入注册表单后，系统会自动检查新邮件。</div>';
  } else {
    inboxList.innerHTML = inbox.messages.map(function (message) {
      var otp = extractOtpCode((message.subject || '') + ' ' + (message.intro || ''));
      var otpChip = otp
        ? '<span class="otp-pill" role="button" tabindex="0" data-copy-value="' + escapeForHtml(otp) + '" data-copy-label="验证码 / OTP">OTP · ' + escapeForHtml(otp) + '</span>'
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
    ? '<button class="primary-btn small otp-copy-btn" type="button" data-copy-value="' + escapeForHtml(detailOtp) + '" data-copy-label="验证码 / OTP">复制验证码 · ' + escapeForHtml(detailOtp) + '</button>'
    : '';

  inboxDetail.innerHTML =
    '<div class="mail-detail-card">' +
      '<div class="mail-detail-head"><div class="mail-detail-meta"><strong>' + escapeForHtml(inbox.selectedMessage.subject) + '</strong></div>' + detailOtpBtn + '</div>' +
      '<div class="mail-detail-submeta">From: ' + escapeForHtml(inbox.selectedMessage.from) + '</div>' +
      '<div class="mail-detail-submeta">To: ' + escapeForHtml(inbox.selectedMessage.to || inbox.address) + '</div>' +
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
    showMessage('已存在相同地址 / Duplicate address', 'warning');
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
  showMessage('保存成功 / Saved');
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
    list.innerHTML = '<div class="inbox-empty">还没有保存的地址。生成一条后点右上角保存。</div>';
    return;
  }

  list.innerHTML = rows.map(function (row, index) {
    var chips = [
      row.name ? '<button class="tiny-copy" type="button" data-copy-value="' + escapeForHtml(row.name) + '" data-copy-label="姓名 / Name">姓名</button>' : '',
      row.phone ? '<button class="tiny-copy" type="button" data-copy-value="' + escapeForHtml(row.phone) + '" data-copy-label="电话 / Phone">电话</button>' : '',
      row.email ? '<button class="tiny-copy" type="button" data-copy-value="' + escapeForHtml(row.email) + '" data-copy-label="邮箱 / Email">邮箱</button>' : '',
      row.postalCode && row.postalCode !== 'N/A' ? '<button class="tiny-copy" type="button" data-copy-value="' + escapeForHtml(row.postalCode) + '" data-copy-label="邮编 / ZIP">邮编</button>' : '',
      '<button class="tiny-copy" type="button" data-copy-value="' + escapeForHtml(row.fullAddress) + '" data-copy-label="地址 / address">复制地址</button>'
    ].filter(Boolean).join('');

    return '<article class="saved-item">' +
      '<div class="saved-item-top">' +
        '<strong>' + escapeForHtml(row.name) + '</strong>' +
        '<span>' + escapeForHtml(row.region) + '</span>' +
      '</div>' +
      '<p class="saved-item-note">' + escapeForHtml(row.note) + '</p>' +
      '<p class="saved-item-address">' + escapeForHtml(row.fullAddress) + '</p>' +
      '<p class="saved-item-phone">' + escapeForHtml(row.phone) + (row.email ? (' · ' + escapeForHtml(row.email)) : '') + '</p>' +
      '<div class="saved-item-actions">' +
        chips +
        '<button class="danger-btn" type="button" data-action="delete-saved" data-index="' + String(index) + '">删除</button>' +
      '</div>' +
    '</article>';
  }).join('');
}

function exportToCSV() {
  var rows = getSavedAddresses();
  if (!rows.length) {
    showMessage('没有可导出的地址 / Nothing to export', 'warning');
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
    showMessage('没有可导出的地址 / Nothing to export', 'warning');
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
    loadingNode.textContent = '地图加载失败 / Map failed to load';
  }
}

async function shareResult() {
  var shareData = {
    title: 'Multi-Region Address Generator',
    text: payload.address.fullAddress,
    url: window.location.href
  };

  if (navigator.share) {
    try {
      await navigator.share(shareData);
      return;
    } catch (error) {}
  }

  await copyToClipboard(window.location.href);
  showMessage('链接已复制 / Link copied');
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
