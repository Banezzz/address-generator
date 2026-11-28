export function getStyles () {
  return String.raw`
    :root {
      --bg: #0c0d10;
      --surface: #13151a;
      --surface-subtle: #181b21;
      --hover-row: rgba(255, 255, 255, 0.032);
      --line: #23262f;
      --line-strong: #323642;
      --text: #eceef2;
      --muted: #8b919e;
      --faint: #616774;
      --cta-bg: #f4f4f6;
      --cta-text: #0c0d10;
      --cta-hover: #ffffff;
      --accent: #60a5fa;
      --accent-subtle: rgba(96, 165, 250, 0.12);
      --danger: #f87171;
      --warning: #fbbf24;
      --radius: 8px;
      --radius-sm: 6px;
      --font-sans: -apple-system, BlinkMacSystemFont, "SF Pro Text", "Inter", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif;
      --font-mono: ui-monospace, "SF Mono", "JetBrains Mono", Menlo, Monaco, Consolas, monospace;
      color-scheme: dark;
    }

    html[data-theme="light"] {
      --bg: #f7f8fa;
      --surface: #ffffff;
      --surface-subtle: #f1f3f6;
      --hover-row: rgba(15, 23, 42, 0.03);
      --line: #e4e7ec;
      --line-strong: #cdd2dc;
      --text: #111318;
      --muted: #5c6370;
      --faint: #878e9b;
      --cta-bg: #18181b;
      --cta-text: #ffffff;
      --cta-hover: #27272a;
      --accent: #2563eb;
      --accent-subtle: rgba(37, 99, 235, 0.08);
      --danger: #dc2626;
      --warning: #b45309;
      color-scheme: light;
    }

    * {
      box-sizing: border-box;
    }

    html,
    body {
      margin: 0;
      padding: 0;
    }

    body {
      min-height: 100vh;
      font-family: var(--font-sans);
      font-size: 14px;
      line-height: 1.5;
      color: var(--text);
      background: var(--bg);
      -webkit-font-smoothing: antialiased;
      -moz-osx-font-smoothing: grayscale;
    }

    a {
      color: var(--accent);
      text-decoration: none;
    }

    a:hover {
      text-decoration: underline;
    }

    button,
    input,
    select {
      font: inherit;
      color: inherit;
    }

    button {
      cursor: pointer;
    }

    button:focus-visible,
    a:focus-visible,
    select:focus-visible,
    input:focus-visible,
    [tabindex]:focus-visible {
      outline: 2px solid var(--accent);
      outline-offset: 2px;
    }

    .sr-only {
      position: absolute;
      width: 1px;
      height: 1px;
      padding: 0;
      margin: -1px;
      overflow: hidden;
      clip: rect(0, 0, 0, 0);
      white-space: nowrap;
      border: 0;
    }

    .skip-link {
      position: absolute;
      left: 16px;
      top: -48px;
      z-index: 60;
      padding: 6px 12px;
      border-radius: var(--radius-sm);
      background: var(--cta-bg);
      color: var(--cta-text);
      font-size: 12px;
      font-weight: 600;
      text-decoration: none;
      transition: top 120ms ease;
    }

    .skip-link:focus {
      top: 10px;
    }

    .top-progress {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      height: 2px;
      z-index: 70;
      pointer-events: none;
      opacity: 0;
      background: linear-gradient(90deg, transparent 0%, var(--accent) 50%, transparent 100%);
      background-size: 200% 100%;
      transition: opacity 150ms ease;
    }

    .top-progress.active {
      opacity: 1;
      animation: progress-sweep 1s linear infinite;
    }

    @keyframes progress-sweep {
      0% {
        background-position: 100% 0;
      }
      100% {
        background-position: -100% 0;
      }
    }

    .topbar {
      border-bottom: 1px solid var(--line);
      background: var(--bg);
    }

    .topbar-inner {
      max-width: 1120px;
      margin: 0 auto;
      min-height: 48px;
      padding: 0 24px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
    }

    .brand {
      display: flex;
      align-items: center;
      gap: 8px;
      min-width: 0;
    }

    .brand-mark {
      width: 16px;
      height: 16px;
      color: var(--text);
      flex: none;
    }

    .brand-name {
      font-size: 14px;
      font-weight: 600;
      letter-spacing: -0.01em;
    }

    .brand-desc {
      color: var(--muted);
      font-size: 12.5px;
      padding-left: 8px;
      border-left: 1px solid var(--line);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .topbar-actions {
      display: flex;
      align-items: center;
      gap: 6px;
      flex: none;
    }

    .btn-primary,
    .btn-ghost,
    .btn-subtle,
    .btn-link {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      border-radius: var(--radius-sm);
      font-size: 13px;
      font-weight: 500;
      line-height: 1;
      white-space: nowrap;
      text-decoration: none;
      transition: background 120ms ease, border-color 120ms ease, color 120ms ease, opacity 120ms ease;
    }

    .btn-primary {
      height: 32px;
      padding: 0 13px;
      border: 1px solid transparent;
      background: var(--cta-bg);
      color: var(--cta-text);
      font-weight: 600;
    }

    .btn-primary:hover:not(:disabled) {
      background: var(--cta-hover);
      text-decoration: none;
    }

    .btn-primary.small {
      height: 28px;
      padding: 0 10px;
      font-size: 12px;
    }

    .btn-primary.full-width {
      width: 100%;
    }

    .btn-ghost {
      height: 32px;
      padding: 0 11px;
      border: 1px solid var(--line);
      background: transparent;
      color: var(--text);
    }

    .btn-ghost:hover:not(:disabled) {
      background: var(--surface-subtle);
      border-color: var(--line-strong);
      text-decoration: none;
    }

    .btn-ghost.small {
      height: 28px;
      padding: 0 10px;
      font-size: 12px;
    }

    .btn-subtle {
      height: 28px;
      padding: 0 9px;
      border: 1px solid transparent;
      background: transparent;
      color: var(--muted);
      font-size: 12.5px;
    }

    .btn-subtle:hover:not(:disabled) {
      background: var(--surface-subtle);
      color: var(--text);
    }

    .btn-link {
      height: 24px;
      padding: 0 4px;
      border: 0;
      background: transparent;
      color: var(--muted);
      font-size: 12px;
    }

    .btn-link:hover:not(:disabled) {
      color: var(--text);
      text-decoration: underline;
    }

    button:disabled {
      opacity: 0.45;
      cursor: wait;
    }

    kbd {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-width: 18px;
      height: 18px;
      padding: 0 4px;
      border-radius: 4px;
      font-family: var(--font-mono);
      font-size: 11px;
      font-weight: 500;
      line-height: 1;
      border: 1px solid var(--line-strong);
      background: var(--surface-subtle);
      color: var(--muted);
    }

    .btn-primary kbd {
      border-color: rgba(128, 128, 128, 0.35);
      background: rgba(128, 128, 128, 0.16);
      color: inherit;
    }

    .app-shell {
      max-width: 1120px;
      margin: 0 auto;
      padding: 16px 24px 36px;
    }

    .control-bar {
      display: flex;
      flex-direction: column;
      gap: 12px;
      padding-bottom: 16px;
      border-bottom: 1px solid var(--line);
      margin-bottom: 20px;
    }

    .preset-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
    }

    .preset-bar-main {
      display: flex;
      align-items: center;
      gap: 6px;
      flex-wrap: wrap;
      min-width: 0;
    }

    .preset-caption {
      font-size: 11.5px;
      color: var(--faint);
      white-space: nowrap;
      user-select: none;
    }

    .preset-reset {
      flex: none;
    }

    .preset-reset[hidden] {
      display: none;
    }

    .preset-tabs {
      display: flex;
      align-items: center;
      gap: 2px;
      flex-wrap: wrap;
    }

    .preset-tab {
      position: relative;
      height: 28px;
      padding: 0 10px;
      border: 1px solid transparent;
      border-radius: var(--radius-sm);
      background: transparent;
      color: var(--muted);
      font-size: 12.5px;
      font-weight: 500;
      white-space: nowrap;
      transition: color 120ms ease, background 120ms ease;
    }

    .preset-tab:hover {
      color: var(--text);
      background: var(--surface-subtle);
    }

    .preset-tab.active {
      color: var(--text);
      background: var(--surface-subtle);
      border-color: var(--line);
      font-weight: 600;
    }

    .toolbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      flex-wrap: wrap;
    }

    .toolbar-fields {
      display: flex;
      align-items: center;
      gap: 10px;
      flex: 1 1 420px;
      flex-wrap: wrap;
    }

    .field-inline {
      display: flex;
      align-items: center;
      gap: 8px;
      flex: 1 1 200px;
      min-width: 0;
    }

    .field-inline label {
      font-size: 12px;
      color: var(--muted);
      white-space: nowrap;
      flex: none;
    }

    .field-inline select {
      width: 100%;
      min-width: 0;
      height: 32px;
      padding: 0 10px;
      border: 1px solid var(--line);
      border-radius: var(--radius-sm);
      background: var(--surface);
      color: var(--text);
      font-size: 13px;
    }

    .field-inline select:hover {
      border-color: var(--line-strong);
    }

    .toolbar-actions {
      display: flex;
      align-items: center;
      gap: 8px;
      flex: none;
    }

    .workspace {
      display: grid;
      grid-template-columns: minmax(0, 1fr) 340px;
      gap: 28px;
      align-items: start;
    }

    .sheet {
      background: var(--surface);
      border: 1px solid var(--line);
      border-radius: var(--radius);
      overflow: hidden;
      transition: opacity 150ms ease;
    }

    .sheet.is-loading {
      opacity: 0.62;
    }

    .sheet-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      flex-wrap: wrap;
      padding: 14px 18px;
      border-bottom: 1px solid var(--line);
    }

    .sheet-title {
      display: flex;
      align-items: center;
      gap: 10px;
      min-width: 0;
    }

    .sheet-title h1 {
      margin: 0;
      font-size: 16px;
      font-weight: 600;
      letter-spacing: -0.015em;
    }

    .meta-pill {
      display: inline-flex;
      align-items: center;
      height: 20px;
      padding: 0 7px;
      border-radius: 4px;
      border: 1px solid var(--line);
      background: var(--surface-subtle);
      color: var(--muted);
      font-size: 11px;
      font-weight: 500;
      white-space: nowrap;
    }

    .sheet-actions {
      display: flex;
      align-items: center;
      gap: 4px;
      flex-wrap: wrap;
    }

    .sheet-section {
      padding: 0;
    }

    .section-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 9px 18px;
      background: var(--surface-subtle);
      border-bottom: 1px solid var(--line);
    }

    .sheet-section + .sheet-section .section-bar {
      border-top: 1px solid var(--line);
    }

    .section-bar h2 {
      margin: 0;
      font-size: 12px;
      font-weight: 600;
      color: var(--muted);
      letter-spacing: 0.01em;
    }

    .section-hint {
      font-size: 11.5px;
      color: var(--faint);
      font-variant-numeric: tabular-nums;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .kv-table {
      display: flex;
      flex-direction: column;
    }

    .kv-row {
      display: grid;
      grid-template-columns: 88px minmax(0, 1fr) auto;
      align-items: baseline;
      gap: 14px;
      padding: 9px 18px;
      border-bottom: 1px solid var(--line);
      cursor: pointer;
      transition: background 100ms ease;
    }

    .kv-row:last-child {
      border-bottom: 0;
    }

    .kv-row:hover {
      background: var(--hover-row);
    }

    .kv-key {
      font-size: 12.5px;
      color: var(--muted);
      white-space: nowrap;
    }

    .kv-main {
      min-width: 0;
      display: flex;
      flex-direction: column;
      gap: 2px;
    }

    .kv-val {
      font-size: 13.5px;
      font-weight: 500;
      color: var(--text);
      overflow-wrap: anywhere;
      word-break: break-word;
    }

    .kv-val.mono {
      font-family: var(--font-mono);
      font-size: 13px;
      font-variant-numeric: tabular-nums;
    }

    .kv-sub {
      font-size: 12px;
      color: var(--faint);
      overflow-wrap: anywhere;
    }

    .kv-tail {
      display: flex;
      align-items: center;
      gap: 8px;
      flex: none;
    }

    .kv-copy-hint {
      font-size: 11px;
      color: var(--faint);
      opacity: 0;
      transition: opacity 100ms ease;
      pointer-events: none;
    }

    .kv-row:hover .kv-copy-hint,
    .kv-row:focus-visible .kv-copy-hint {
      opacity: 1;
    }

    .inline-chip {
      height: 22px;
      padding: 0 8px;
      border-radius: 4px;
      border: 1px solid var(--line);
      background: var(--surface-subtle);
      color: var(--muted);
      font-size: 11.5px;
      font-weight: 500;
      white-space: nowrap;
    }

    .inline-chip:hover {
      border-color: var(--line-strong);
      color: var(--text);
    }

    .inline-chip.accent {
      border-color: transparent;
      background: var(--accent-subtle);
      color: var(--accent);
    }

    .inline-chip.accent:hover {
      border-color: var(--accent);
    }

    .map-strip {
      border-top: 1px solid var(--line);
    }

    .map-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 9px 18px;
      background: var(--surface-subtle);
      border-bottom: 1px solid var(--line);
      font-size: 12px;
      font-weight: 600;
      color: var(--muted);
    }

    .map-frame-wrap {
      position: relative;
      height: 196px;
      background: var(--surface-subtle);
    }

    .map-frame {
      width: 100%;
      height: 100%;
      border: 0;
      display: block;
    }

    .map-loading {
      position: absolute;
      inset: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 12px;
      color: var(--muted);
      background: var(--surface-subtle);
      pointer-events: none;
    }

    .map-loading[hidden] {
      display: none;
    }

    .sidebar {
      display: flex;
      flex-direction: column;
      gap: 24px;
      min-width: 0;
    }

    .side-block {
      display: flex;
      flex-direction: column;
      gap: 10px;
      min-width: 0;
    }

    .side-block + .side-block {
      padding-top: 20px;
      border-top: 1px solid var(--line);
    }

    .side-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }

    .side-head h2 {
      margin: 0;
      font-size: 13px;
      font-weight: 600;
      color: var(--text);
    }

    .side-actions {
      display: flex;
      align-items: center;
      gap: 6px;
    }

    .inbox-empty {
      margin: 0;
      font-size: 12.5px;
      line-height: 1.55;
      color: var(--muted);
    }

    .inbox-alias {
      display: block;
      margin-top: 4px;
      font-family: var(--font-mono);
      font-size: 11.5px;
      color: var(--faint);
      overflow-wrap: anywhere;
    }

    .inbox-cred {
      border-top: 1px solid var(--line);
      border-bottom: 1px solid var(--line);
    }

    .cred-line {
      display: grid;
      grid-template-columns: 44px minmax(0, 1fr) auto;
      align-items: baseline;
      gap: 10px;
      padding: 7px 0;
    }

    .cred-line + .cred-line {
      border-top: 1px solid var(--line);
    }

    .cred-label {
      font-size: 11.5px;
      color: var(--muted);
    }

    .cred-value {
      font-family: var(--font-mono);
      font-size: 0.78rem;
      font-weight: 500;
      color: var(--text);
      overflow-wrap: anywhere;
      word-break: break-word;
    }

    .inbox-footnote {
      margin-top: 6px;
      font-size: 11.5px;
      color: var(--faint);
      font-variant-numeric: tabular-nums;
    }

    .inbox-actions {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .inbox-list {
      border-top: 1px solid var(--line);
    }

    .inbox-list[hidden],
    .inbox-detail[hidden] {
      display: none;
    }

    .mail-item {
      display: flex;
      flex-direction: column;
      gap: 3px;
      padding: 9px 4px;
      border-bottom: 1px solid var(--line);
      cursor: pointer;
      transition: background 100ms ease;
    }

    .mail-item:hover {
      background: var(--hover-row);
    }

    .mail-item-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }

    .mail-subject {
      font-size: 12.5px;
      font-weight: 600;
      color: var(--text);
      overflow-wrap: anywhere;
    }

    .mail-from {
      font-size: 11.5px;
      color: var(--muted);
      overflow-wrap: anywhere;
    }

    .mail-intro {
      font-size: 12px;
      color: var(--faint);
      overflow: hidden;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
    }

    .otp-pill {
      flex: none;
      padding: 2px 7px;
      border-radius: 4px;
      font-family: var(--font-mono);
      font-size: 11px;
      font-weight: 600;
      color: var(--accent);
      background: var(--accent-subtle);
    }

    .mail-detail {
      padding: 10px 0 4px;
      border-bottom: 1px solid var(--line);
    }

    .mail-detail-head {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 8px;
      margin-bottom: 4px;
    }

    .mail-detail-head strong {
      font-size: 13px;
      overflow-wrap: anywhere;
    }

    .mail-detail-submeta {
      font-size: 11.5px;
      color: var(--muted);
      overflow-wrap: anywhere;
    }

    .mail-body {
      margin: 8px 0 0;
      padding: 10px;
      border: 1px solid var(--line);
      border-radius: var(--radius-sm);
      background: var(--surface);
      font-family: var(--font-mono);
      font-size: 12px;
      line-height: 1.5;
      white-space: pre-wrap;
      overflow-wrap: anywhere;
      max-height: 220px;
      overflow-y: auto;
    }

    .inbox-attribution {
      font-size: 11.5px;
      color: var(--faint);
    }

    .saved-list {
      border-top: 1px solid var(--line);
    }

    .saved-empty {
      padding-top: 10px;
      font-size: 12.5px;
      color: var(--muted);
    }

    .saved-row {
      padding: 10px 0;
      border-bottom: 1px solid var(--line);
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .saved-row-head {
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      gap: 8px;
    }

    .saved-row-head strong {
      font-size: 13px;
      font-weight: 600;
    }

    .saved-region {
      font-family: var(--font-mono);
      font-size: 11px;
      color: var(--faint);
    }

    .saved-note {
      margin: 0;
      font-size: 12px;
      color: var(--accent);
    }

    .saved-address {
      margin: 0;
      font-size: 12px;
      color: var(--muted);
      overflow-wrap: anywhere;
    }

    .saved-meta {
      margin: 0;
      font-family: var(--font-mono);
      font-size: 11.5px;
      color: var(--faint);
      overflow-wrap: anywhere;
    }

    .saved-actions {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 8px;
      margin-top: 2px;
    }

    .tiny-link {
      padding: 0;
      border: 0;
      background: transparent;
      color: var(--muted);
      font-size: 11.5px;
    }

    .tiny-link:hover {
      color: var(--text);
      text-decoration: underline;
    }

    .tiny-link.danger:hover {
      color: var(--danger);
    }

    .app-footer {
      margin-top: 24px;
      padding-top: 14px;
      border-top: 1px solid var(--line);
      font-size: 12px;
      color: var(--faint);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
    }

    .copy-toast {
      position: fixed;
      left: 50%;
      bottom: 20px;
      transform: translate(-50%, 8px);
      padding: 7px 12px;
      border-radius: var(--radius-sm);
      border: 1px solid var(--line-strong);
      background: var(--surface);
      color: var(--text);
      font-size: 12.5px;
      font-weight: 500;
      opacity: 0;
      pointer-events: none;
      transition: opacity 120ms ease, transform 120ms ease;
      z-index: 80;
    }

    .copy-toast.visible {
      opacity: 1;
      transform: translate(-50%, 0);
    }

    .message-host {
      position: fixed;
      top: 58px;
      right: 20px;
      z-index: 80;
      display: flex;
      flex-direction: column;
      gap: 8px;
      max-width: 340px;
      pointer-events: none;
    }

    .flash-message {
      padding: 8px 12px;
      border-radius: var(--radius-sm);
      border: 1px solid var(--line-strong);
      background: var(--surface);
      color: var(--text);
      font-size: 12.5px;
      pointer-events: auto;
    }

    .flash-message.error {
      border-color: var(--danger);
      color: var(--danger);
    }

    .flash-message.warning {
      border-color: var(--warning);
      color: var(--warning);
    }

    .modal {
      position: fixed;
      inset: 0;
      z-index: 90;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 20px;
      background: rgba(0, 0, 0, 0.56);
    }

    .modal[hidden] {
      display: none;
    }

    .modal-sheet {
      width: 100%;
      max-width: 380px;
      padding: 18px;
      border-radius: var(--radius);
      border: 1px solid var(--line-strong);
      background: var(--surface);
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .modal-sheet h3 {
      margin: 0;
      font-size: 15px;
      font-weight: 600;
    }

    .modal-sheet input {
      width: 100%;
      height: 34px;
      padding: 0 10px;
      border-radius: var(--radius-sm);
      border: 1px solid var(--line-strong);
      background: var(--bg);
      color: var(--text);
      font-size: 13px;
    }

    .modal-actions {
      display: flex;
      justify-content: flex-end;
      gap: 8px;
    }

    .error-shell {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 24px;
    }

    .error-sheet {
      width: 100%;
      max-width: 440px;
      padding: 24px;
      border-radius: var(--radius);
      border: 1px solid var(--line);
      background: var(--surface);
    }

    .error-sheet h1 {
      margin: 0 0 8px;
      font-size: 18px;
      font-weight: 600;
    }

    .error-sheet p {
      margin: 0 0 18px;
      font-size: 13.5px;
      color: var(--muted);
    }

    .error-actions {
      display: flex;
      gap: 8px;
    }

    @media (max-width: 860px) {
      .topbar-inner {
        padding: 0 16px;
      }

      .brand-desc {
        display: none;
      }

      .app-shell {
        padding: 14px 16px 28px;
      }

      .workspace {
        grid-template-columns: 1fr;
        gap: 24px;
      }

      .toolbar-fields {
        flex-basis: 100%;
      }

      .toolbar-actions {
        width: 100%;
        justify-content: flex-end;
      }
    }

    @media (max-width: 560px) {
      .kv-row {
        grid-template-columns: 1fr auto;
        gap: 4px 10px;
        padding: 10px 14px;
      }

      .kv-key {
        grid-column: 1 / -1;
        font-size: 11.5px;
      }

      .kv-main {
        grid-column: 1;
      }

      .kv-tail {
        grid-column: 2;
        align-self: center;
      }

      .sheet-header,
      .section-bar,
      .map-bar {
        padding-left: 14px;
        padding-right: 14px;
      }
    }
  `
}
