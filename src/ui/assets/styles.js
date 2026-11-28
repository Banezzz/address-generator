export function getStyles () {
  return String.raw`
    :root {
      color-scheme: dark;

      /* Apple System Dark — background layers */
      --bg:               #000000;
      --surface:          #1c1c1e;
      --surface-elevated: #2c2c2e;
      --surface-tertiary: #3a3a3c;
      --surface-soft:     rgba(118, 118, 128, 0.08);
      --toast-bg:         rgba(44, 44, 46, 0.96);

      /* Text hierarchy — Apple HIG ratios */
      --text:           #ffffff;
      --text-secondary: rgba(235, 235, 245, 0.65);
      --text-tertiary:  rgba(235, 235, 245, 0.38);

      /* Separators */
      --separator:        rgba(84, 84, 88, 0.55);
      --separator-opaque: #38383a;

      /* Accent — Apple Blue (dark) */
      --accent:       #0a84ff;
      --accent-hover: #409cff;
      --accent-soft:  rgba(10, 132, 255, 0.16);

      /* Semantic colours */
      --danger:       #ff453a;
      --danger-soft:  rgba(255, 69, 58, 0.14);
      --warning:      #ff9f0a;
      --warning-soft: rgba(255, 159, 10, 0.14);
      --success:      #30d158;
      --success-soft: rgba(48, 209, 88, 0.14);

      /* Geometry */
      --radius-xl: 16px;
      --radius-lg: 12px;
      --radius-md: 10px;
      --radius-sm:  6px;

      /* Elevation */
      --shadow-sm: 0 1px 4px rgba(0, 0, 0, 0.45);
      --shadow-md: 0 4px 20px rgba(0, 0, 0, 0.55);
    }

    :root[data-theme="light"] {
      color-scheme: light;

      --bg:               #f5f5f7;
      --surface:          #ffffff;
      --surface-elevated: #f2f2f7;
      --surface-tertiary: #e5e5ea;
      --surface-soft:     rgba(120, 120, 128, 0.08);
      --toast-bg:         rgba(255, 255, 255, 0.96);

      --text:           #1d1d1f;
      --text-secondary: rgba(60, 60, 67, 0.72);
      --text-tertiary:  rgba(60, 60, 67, 0.45);

      --separator:        rgba(60, 60, 67, 0.18);
      --separator-opaque: #d1d1d6;

      --accent:       #007aff;
      --accent-hover: #0062cc;
      --accent-soft:  rgba(0, 122, 255, 0.12);

      --danger:       #ff3b30;
      --danger-soft:  rgba(255, 59, 48, 0.12);
      --warning:      #c96a00;
      --warning-soft: rgba(255, 149, 0, 0.14);
      --success:      #1f8f43;
      --success-soft: rgba(40, 205, 65, 0.14);

      --shadow-sm: 0 1px 3px rgba(0, 0, 0, 0.06);
      --shadow-md: 0 8px 24px rgba(0, 0, 0, 0.12);
    }

    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }

    [hidden] {
      display: none !important;
    }

    body {
      font-family: -apple-system, "SF Pro Text", "SF Pro Display",
        BlinkMacSystemFont, "Helvetica Neue",
        "PingFang SC", "Hiragino Sans GB",
        "Noto Sans SC", sans-serif;
      min-height: 100vh;
      background: var(--bg);
      color: var(--text);
      padding: 20px;
      overflow-x: hidden;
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

    code {
      font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      font-size: 0.9em;
      padding: 1px 5px;
      border-radius: 4px;
      background: var(--surface-elevated);
      border: 1px solid var(--separator);
    }

    button,
    select,
    input,
    textarea {
      font: inherit;
    }

    button:disabled,
    [aria-disabled="true"] {
      cursor: not-allowed;
      opacity: 0.45;
      transform: none !important;
    }

    .sr-only {
      position: absolute;
      width: 1px;
      height: 1px;
      padding: 0;
      margin: -1px;
      overflow: hidden;
      clip: rect(0, 0, 0, 0);
      border: 0;
    }

    .skip-link {
      position: absolute;
      left: 16px;
      top: 12px;
      z-index: 120;
      transform: translateY(-140%);
      background: var(--accent);
      color: #ffffff;
      border-radius: var(--radius-md);
      padding: 8px 12px;
      font-size: 0.83rem;
      font-weight: 600;
    }

    .skip-link:focus {
      transform: none;
      text-decoration: none;
    }

    .ambient {
      display: none;
    }

    /* ─── Top Progress Bar (Non-Blocking) ────────────────────── */

    .top-progress {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      height: 3px;
      z-index: 110;
      pointer-events: none;
      opacity: 0;
      overflow: hidden;
      transition: opacity 0.16s ease;
    }

    .top-progress.active {
      opacity: 1;
    }

    .top-progress::after {
      content: '';
      display: block;
      width: 40%;
      height: 100%;
      background: linear-gradient(90deg, transparent, var(--accent), var(--accent-hover), transparent);
      animation: progress-slide 1.1s ease-in-out infinite;
    }

    @keyframes progress-slide {
      0% { transform: translateX(-100%); }
      100% { transform: translateX(350%); }
    }

    /* ─── Shell ──────────────────────────────────────────────── */

    .app-shell {
      position: relative;
      z-index: 1;
      max-width: 1480px;
      margin: 0 auto;
      display: grid;
      gap: 10px;
    }

    /* ─── Card base ──────────────────────────────────────────── */

    .hero-card,
    .controls-card,
    .results-card,
    .map-card,
    .inbox-card,
    .save-card,
    .about-card,
    .error-card {
      background: var(--surface);
      border: 1px solid var(--separator);
      border-radius: var(--radius-xl);
      box-shadow: var(--shadow-sm);
    }

    /* ─── Hero ───────────────────────────────────────────────── */

    .hero-card {
      padding: 20px 24px;
      display: flex;
      justify-content: space-between;
      gap: 20px;
      align-items: center;
    }

    .eyebrow,
    .section-kicker {
      display: block;
      font-size: 0.7rem;
      font-weight: 500;
      color: var(--text-tertiary);
      letter-spacing: 0.01em;
      margin-bottom: 5px;
    }

    .hero-copy h1,
    .error-card h1 {
      font-size: clamp(1.3rem, 2.4vw, 1.85rem);
      font-weight: 700;
      line-height: 1.1;
      letter-spacing: -0.03em;
      margin-bottom: 7px;
    }

    .hero-copy p,
    .error-card p {
      max-width: 640px;
      color: var(--text-secondary);
      font-size: 0.875rem;
      line-height: 1.55;
    }

    .hero-actions {
      display: flex;
      gap: 8px;
      flex-wrap: wrap;
      flex-shrink: 0;
    }

    /* ─── Layout grid ────────────────────────────────────────── */

    .layout-grid {
      display: grid;
      grid-template-columns: minmax(0, 1.6fr) minmax(300px, 0.8fr);
      gap: 10px;
      align-items: start;
    }

    .result-panel,
    .side-panel,
    .error-shell {
      display: grid;
      gap: 10px;
    }

    .error-shell {
      max-width: 720px;
      margin: 8vh auto 0;
    }

    .error-card {
      padding: 32px;
    }

    /* ─── Controls & Quick Presets ───────────────────────────── */

    .controls-card {
      padding: 12px 14px;
      display: grid;
      gap: 10px;
    }

    .preset-strip {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
    }

    .preset-pill {
      border: 1px solid var(--separator);
      background: var(--surface-elevated);
      color: var(--text-secondary);
      border-radius: 999px;
      padding: 5px 11px;
      font-size: 0.78rem;
      font-weight: 500;
      cursor: pointer;
      white-space: nowrap;
      transition: background 0.14s, color 0.14s, border-color 0.14s;
    }

    .preset-pill:hover {
      background: var(--surface-tertiary);
      color: var(--text);
    }

    .preset-pill.active {
      background: var(--accent-soft);
      border-color: var(--accent);
      color: var(--accent);
      font-weight: 600;
    }

    .toolbar {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr)) auto;
      gap: 8px;
      align-items: end;
    }

    .toolbar-group {
      display: grid;
      gap: 5px;
      min-width: 0;
    }

    .toolbar-group label {
      font-size: 0.7rem;
      font-weight: 500;
      color: var(--text-secondary);
      padding-left: 3px;
    }

    .toolbar-actions {
      display: flex;
      gap: 6px;
      align-items: end;
      flex-wrap: wrap;
    }

    /* ─── Form controls ──────────────────────────────────────── */

    select,
    input {
      width: 100%;
      height: 40px;
      border-radius: var(--radius-md);
      border: 1px solid var(--separator);
      background: var(--surface-elevated);
      color: var(--text);
      padding: 0 11px;
      font-size: 0.875rem;
      outline: none;
      transition: border-color 0.15s, box-shadow 0.15s;
    }

    select {
      cursor: pointer;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    select:focus,
    input:focus {
      border-color: var(--accent);
      box-shadow: 0 0 0 3px var(--accent-soft);
    }

    select option {
      background: var(--surface-elevated);
      color: var(--text);
    }

    /* ─── Buttons ────────────────────────────────────────────── */

    .primary-btn,
    .ghost-btn,
    .link-btn,
    .danger-btn {
      border: 1px solid transparent;
      border-radius: var(--radius-md);
      padding: 0 14px;
      height: 40px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      font-size: 0.875rem;
      font-weight: 500;
      white-space: nowrap;
      transition: background 0.14s, opacity 0.14s;
    }

    .primary-btn {
      background: var(--accent);
      color: #ffffff;
      font-weight: 600;
    }

    .primary-btn:hover {
      background: var(--accent-hover);
    }

    .primary-btn:focus-visible,
    .ghost-btn:focus-visible,
    .link-btn:focus-visible,
    .danger-btn:focus-visible,
    .tiny-copy:focus-visible,
    .preset-pill:focus-visible,
    .inline-chip:focus-visible,
    select:focus-visible,
    input:focus-visible {
      outline: 2px solid var(--accent);
      outline-offset: 2px;
    }

    .ghost-btn,
    .link-btn {
      background: var(--surface-elevated);
      border-color: var(--separator);
      color: var(--text);
    }

    .ghost-btn:hover,
    .link-btn:hover {
      background: var(--surface-tertiary);
    }

    .ghost-btn.small,
    .link-btn.small,
    .primary-btn.small {
      height: 28px;
      padding: 0 10px;
      font-size: 0.78rem;
    }

    .danger-btn {
      background: var(--danger-soft);
      color: var(--danger);
      border-color: rgba(255, 69, 58, 0.25);
      height: 28px;
      padding: 0 10px;
      font-size: 0.76rem;
    }

    /* ─── Card content ───────────────────────────────────────── */

    .results-card,
    .map-card,
    .inbox-card,
    .save-card,
    .about-card {
      padding: 16px 20px;
      transition: opacity 0.15s ease;
    }

    .results-card.is-loading {
      opacity: 0.72;
    }

    .card-heading {
      display: flex;
      justify-content: space-between;
      gap: 12px;
      align-items: center;
      margin-bottom: 14px;
      padding-bottom: 12px;
      border-bottom: 1px solid var(--separator);
    }

    .card-heading-actions {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
    }

    .card-heading.compact h3,
    .card-heading h2 {
      font-size: 0.95rem;
      font-weight: 600;
      letter-spacing: -0.02em;
    }

    .status-pill,
    .map-hint {
      padding: 3px 9px;
      border-radius: 999px;
      border: 1px solid var(--separator);
      color: var(--text-secondary);
      font-size: 0.7rem;
      font-weight: 500;
      background: var(--surface-elevated);
      white-space: nowrap;
    }

    .result-section + .result-section {
      margin-top: 16px;
      padding-top: 16px;
      border-top: 1px solid var(--separator);
    }

    .result-section-head {
      display: grid;
      gap: 4px;
      margin-bottom: 10px;
    }

    .result-section-head h3 {
      font-size: 0.82rem;
      font-weight: 600;
      letter-spacing: -0.01em;
    }

    .result-section-hint {
      color: var(--text-secondary);
      font-size: 0.75rem;
      line-height: 1.45;
    }

    /* ─── Info grid ──────────────────────────────────────────── */

    .info-grid {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 6px;
    }

    .info-row {
      display: flex;
      flex-direction: column;
      gap: 4px;
      padding: 10px 12px;
      border-radius: var(--radius-md);
      background: var(--surface-elevated);
      cursor: pointer;
      transition: background 0.12s;
      position: relative;
      min-width: 0;
    }

    .info-row:hover {
      background: var(--surface-tertiary);
    }

    .info-row:focus-visible {
      outline: 2px solid var(--accent);
      outline-offset: 1px;
    }

    .info-row.wide {
      grid-column: span 2;
    }

    .info-row.full {
      grid-column: 1 / -1;
    }

    .info-label {
      font-size: 0.68rem;
      font-weight: 500;
      color: var(--text-secondary);
      line-height: 1;
      user-select: none;
    }

    .info-value {
      width: 100%;
      text-align: left;
      background: transparent;
      border: none;
      padding: 0;
      color: var(--text);
      cursor: pointer;
    }

    .info-value > span {
      display: block;
      font-size: 0.9rem;
      font-weight: 500;
      line-height: 1.4;
      word-break: break-word;
      font-variant-numeric: tabular-nums;
      padding-right: 16px;
    }

    .info-extra {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 6px;
      margin-top: 4px;
    }

    .info-secondary {
      font-size: 0.72rem;
      color: var(--text-secondary);
      font-weight: 400;
      line-height: 1.35;
    }

    .inline-chip {
      border: 1px solid var(--separator);
      background: var(--surface);
      color: var(--text-secondary);
      border-radius: 6px;
      padding: 2px 7px;
      font-size: 0.7rem;
      font-weight: 500;
      cursor: pointer;
      line-height: 1.4;
      font-variant-numeric: tabular-nums;
      transition: background 0.12s, color 0.12s, border-color 0.12s;
    }

    .inline-chip:hover {
      color: var(--text);
      border-color: var(--accent);
    }

    .inline-chip.accent {
      background: var(--accent-soft);
      border-color: var(--accent);
      color: var(--accent);
      font-weight: 600;
    }

    /* Copy affordance — appears on hover */
    .info-row::after {
      content: '';
      position: absolute;
      top: 9px;
      right: 9px;
      width: 13px;
      height: 13px;
      opacity: 0;
      background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Cpath fill='rgba(142%2C142%2C147%2C0.7)' d='M4 2h6a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zm0 1a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V4a1 1 0 0 0-1-1H4zM6 0h6a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2v-1a1 1 0 0 0 1-1V2a1 1 0 0 0-1-1H6a1 1 0 0 0-1 1H4a2 2 0 0 1 2-2z'/%3E%3C/svg%3E");
      background-size: contain;
      background-repeat: no-repeat;
      transition: opacity 0.12s;
      pointer-events: none;
    }

    .info-row:hover::after {
      opacity: 1;
    }

    /* ─── Map ────────────────────────────────────────────────── */

    .map-container {
      position: relative;
      height: 280px;
      overflow: hidden;
      border-radius: var(--radius-md);
      background: var(--surface-elevated);
    }

    .map-loading {
      position: absolute;
      inset: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      color: var(--text-secondary);
      z-index: 1;
      text-align: center;
      padding: 24px;
      font-size: 0.875rem;
    }

    .map-frame {
      width: 100%;
      height: 100%;
      border: 0;
      display: block;
    }

    /* ─── Inbox ──────────────────────────────────────────────── */

    .inbox-meta,
    .inbox-list,
    .inbox-detail {
      border: 1px solid var(--separator);
      border-radius: var(--radius-md);
      background: var(--surface-elevated);
    }

    .inbox-meta {
      padding: 13px 14px;
      margin-bottom: 8px;
    }

    .inbox-actions {
      display: flex;
      gap: 8px;
      margin-bottom: 8px;
      flex-wrap: wrap;
    }

    .full-width {
      width: 100%;
    }

    .inbox-empty {
      display: grid;
      gap: 6px;
      color: var(--text-secondary);
      line-height: 1.55;
      padding: 12px 14px;
      font-size: 0.84rem;
    }

    .inbox-meta .inbox-empty {
      padding: 0;
    }

    .inbox-empty strong {
      color: var(--text);
      font-size: 0.9rem;
    }

    .inbox-alias {
      font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      font-size: 0.76rem;
      color: var(--text-tertiary);
      word-break: break-all;
    }

    .inbox-credentials {
      display: grid;
      gap: 6px;
    }

    .inbox-credentials strong {
      word-break: break-all;
      font-size: 0.88rem;
    }

    .inbox-credentials span,
    .inbox-footnote,
    .mail-from,
    .mail-intro,
    .mail-detail-submeta {
      color: var(--text-secondary);
      font-size: 0.8rem;
    }

    .cred-row {
      display: flex;
      justify-content: space-between;
      gap: 12px;
      align-items: center;
    }

    .tiny-copy {
      background: var(--surface);
      color: var(--text);
      border: 1px solid var(--separator);
      border-radius: var(--radius-sm);
      padding: 3px 9px;
      cursor: pointer;
      font-size: 0.76rem;
      transition: background 0.12s, border-color 0.12s;
    }

    .tiny-copy:hover {
      background: var(--surface-tertiary);
      border-color: var(--accent);
    }

    .inbox-list {
      display: grid;
      max-height: 240px;
      overflow: auto;
      margin-bottom: 8px;
    }

    .mail-item {
      width: 100%;
      padding: 11px 14px;
      text-align: left;
      border: 0;
      border-bottom: 1px solid var(--separator);
      background: transparent;
      color: var(--text);
      cursor: pointer;
      display: grid;
      gap: 3px;
      font-size: 0.875rem;
      transition: background 0.12s;
    }

    .mail-item:last-child {
      border-bottom: 0;
    }

    .mail-item:hover {
      background: var(--surface-tertiary);
    }

    .mail-item-head,
    .mail-detail-head {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
    }

    .mail-subject {
      font-weight: 600;
    }

    .otp-pill {
      background: var(--success-soft);
      color: var(--success);
      border: 1px solid var(--success);
      border-radius: 999px;
      padding: 1px 8px;
      font-size: 0.72rem;
      font-weight: 600;
      font-variant-numeric: tabular-nums;
      white-space: nowrap;
    }

    .inbox-detail {
      min-height: 110px;
      padding: 14px;
    }

    .mail-body {
      margin-top: 10px;
      white-space: pre-wrap;
      word-break: break-word;
      font: inherit;
      font-size: 0.85rem;
      color: var(--text-secondary);
      line-height: 1.6;
    }

    .inbox-attribution {
      margin-top: 8px;
      color: var(--text-tertiary);
      font-size: 0.75rem;
    }

    .inbox-attribution a {
      color: var(--accent);
    }

    /* ─── Saved list ─────────────────────────────────────────── */

    .saved-list {
      display: grid;
      gap: 8px;
    }

    .saved-list .inbox-empty {
      padding: 4px 0;
    }

    .saved-item {
      display: grid;
      gap: 4px;
      padding: 12px 14px;
      border: 1px solid var(--separator);
      border-radius: var(--radius-md);
      background: var(--surface-elevated);
    }

    .saved-item-top {
      display: flex;
      justify-content: space-between;
      gap: 8px;
      align-items: baseline;
    }

    .saved-item-top strong {
      font-size: 0.9rem;
    }

    .saved-item-top span,
    .saved-item-note,
    .saved-item-phone {
      color: var(--text-secondary);
      font-size: 0.75rem;
      word-break: break-all;
    }

    .saved-item-address {
      font-size: 0.83rem;
      line-height: 1.45;
      word-break: break-word;
    }

    .saved-item-actions {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      margin-top: 6px;
    }

    /* ─── Notes ──────────────────────────────────────────────── */

    .about-card ul {
      list-style: none;
      display: grid;
      gap: 8px;
      color: var(--text-secondary);
      line-height: 1.6;
      font-size: 0.82rem;
    }

    .about-card li {
      position: relative;
      padding-left: 14px;
    }

    .about-card li::before {
      content: '';
      width: 5px;
      height: 5px;
      border-radius: 50%;
      background: var(--accent);
      position: absolute;
      left: 0;
      top: 0.58em;
    }

    /* ─── Toast / Flash ──────────────────────────────────────── */

    .copy-toast,
    .flash-message {
      position: fixed;
      left: 50%;
      transform: translateX(-50%);
      border-radius: 999px;
      padding: 9px 16px;
      z-index: 40;
      font-size: 0.83rem;
      font-weight: 500;
      opacity: 0;
      pointer-events: none;
      transition: opacity 0.18s ease;
      box-shadow: var(--shadow-md);
    }

    .copy-toast {
      top: 16px;
      background: var(--toast-bg);
      border: 1px solid var(--separator);
      color: var(--text);
      backdrop-filter: blur(20px);
      -webkit-backdrop-filter: blur(20px);
    }

    .copy-toast.visible {
      opacity: 1;
    }

    .message-host {
      position: fixed;
      left: 50%;
      bottom: 24px;
      transform: translateX(-50%);
      display: grid;
      gap: 8px;
      z-index: 41;
    }

    .flash-message {
      position: relative;
      left: auto;
      bottom: auto;
      transform: none;
      opacity: 1;
      background: var(--toast-bg);
      backdrop-filter: blur(20px);
      -webkit-backdrop-filter: blur(20px);
      color: var(--text);
      border: 1px solid var(--separator);
      padding: 10px 18px;
    }

    .flash-message.warning {
      border-color: var(--warning);
      color: var(--warning);
    }

    .flash-message.error {
      border-color: var(--danger);
      color: var(--danger);
    }

    /* ─── Modal ──────────────────────────────────────────────── */

    .modal {
      position: fixed;
      inset: 0;
      background: rgba(0, 0, 0, 0.56);
      backdrop-filter: blur(12px);
      -webkit-backdrop-filter: blur(12px);
      align-items: center;
      justify-content: center;
      z-index: 60;
      padding: 20px;
      display: flex;
    }

    .modal-card {
      width: min(100%, 400px);
      border-radius: 20px;
      border: 1px solid var(--separator);
      background: var(--surface);
      padding: 24px;
      box-shadow: var(--shadow-md);
    }

    .modal-card h3 {
      margin-bottom: 14px;
      font-size: 1.05rem;
      font-weight: 600;
      letter-spacing: -0.02em;
    }

    .modal-actions {
      display: flex;
      justify-content: end;
      gap: 8px;
      margin-top: 14px;
    }

    /* ─── Responsive ─────────────────────────────────────────── */

    @media (max-width: 1160px) {
      .layout-grid {
        grid-template-columns: 1fr;
      }

      .info-grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
    }

    @media (max-width: 860px) {
      body {
        padding: 12px;
      }

      .hero-card {
        flex-direction: column;
        align-items: start;
        padding: 18px;
      }

      .toolbar {
        grid-template-columns: 1fr;
      }

      .toolbar-actions,
      .hero-actions {
        width: 100%;
      }

      .toolbar-actions > *,
      .hero-actions > * {
        flex: 1;
      }

      .info-grid {
        grid-template-columns: 1fr;
      }

      .info-row.wide,
      .info-row.full {
        grid-column: span 1;
      }

      .map-container {
        height: 220px;
      }

      .card-heading,
      .card-heading-actions {
        align-items: start;
      }

      .card-heading-actions {
        width: 100%;
      }
    }

    @media (prefers-reduced-motion: reduce) {
      *,
      *::before,
      *::after {
        animation-duration: 0.01ms !important;
        animation-iteration-count: 1 !important;
        transition-duration: 0.01ms !important;
        scroll-behavior: auto !important;
      }
    }
  `
}
