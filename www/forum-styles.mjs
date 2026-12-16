const forumStyles = new CSSStyleSheet()
forumStyles.replaceSync(`
  :host {
    display: block;
    min-width: 0;
    color: var(--text-primary);
  }

  .forum-page {
    display: grid;
    gap: 16px;
    min-width: 0;
    max-width: 1600px;
    margin: 0 auto;
    padding: 20px;
  }

  .forum-page-header {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 16px;
    min-width: 0;
  }

  .forum-page-heading { min-width: 0; }
  .forum-eyebrow {
    display: block;
    margin-bottom: 5px;
    color: var(--accent-color-light);
    font-size: .72rem;
    font-weight: 700;
    letter-spacing: .1em;
    text-transform: uppercase;
  }
  .forum-title {
    margin: 0;
    color: var(--text-primary);
    font-size: clamp(1.55rem, 3vw, 2rem);
    font-weight: 600;
    letter-spacing: -.035em;
    line-height: 1.18;
    overflow-wrap: anywhere;
  }
  .forum-description {
    max-width: 72ch;
    margin: 7px 0 0;
    color: var(--text-secondary);
  }

  .forum-panel {
    min-width: 0;
    overflow: hidden;
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-md);
    background: rgba(21, 25, 28, .82);
    box-shadow: var(--shadow-card);
  }
  .forum-panel-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    min-width: 0;
    padding: 12px 16px;
    border-bottom: 1px solid var(--border-subtle);
    background: rgba(27, 32, 35, .68);
  }
  .forum-panel-title {
    margin: 0;
    color: var(--text-primary);
    font-size: 1rem;
    font-weight: 600;
    letter-spacing: -.015em;
  }
  .forum-panel-body { min-width: 0; padding: 16px; }

  .forum-table-wrap { display: block; min-width: 0; max-width: 100%; overflow-x: auto; }
  .forum-table {
    width: 100%;
    min-width: 600px;
    border-collapse: separate;
    border-spacing: 0;
    color: var(--text-primary);
  }
  .forum-table th {
    padding: 10px 12px;
    color: var(--text-secondary);
    background: rgba(27, 32, 35, .72);
    border-bottom: 1px solid var(--border-subtle);
    font-size: .74rem;
    font-weight: 650;
    letter-spacing: .065em;
    text-align: left;
    text-transform: uppercase;
    white-space: nowrap;
  }
  .forum-table td {
    padding: 11px 12px;
    color: var(--text-primary);
    border-bottom: 1px solid var(--border-subtle);
    vertical-align: middle;
  }
  .forum-table tbody tr:last-child td { border-bottom: 0; }
  .forum-table tbody tr { transition: background-color 130ms ease; }
  .forum-table tbody tr:hover { background: var(--table-hover); }
  .forum-table tbody tr.selected { background: var(--accent-back) !important; }
  .forum-table a, .forum-table field-ref { color: var(--link); }
  .forum-table td:first-child { color: var(--text-secondary); }

  .forum-count, .forum-result-count {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-height: 26px;
    padding: 3px 9px;
    border: 1px solid var(--border-subtle);
    border-radius: 999px;
    color: var(--text-secondary);
    background: rgba(255,255,255,.035);
    font-size: .8rem;
    white-space: nowrap;
  }
  .forum-empty {
    padding: 24px 16px;
    color: var(--text-secondary);
    text-align: center;
  }

  .forum-search { display: grid; gap: 12px; min-width: 0; }
  .forum-search-row {
    display: grid;
    grid-template-columns: minmax(180px, 1fr) auto;
    align-items: center;
    gap: 12px;
  }
  .forum-search-input { position: relative; min-width: 0; }
  .forum-search-input #search { width: 100%; min-width: 0; margin: 0; padding-right: 42px; }
  .forum-search-input searchhelp-component {
    position: absolute;
    top: 50%;
    right: 12px;
    z-index: 1;
    transform: translateY(-50%);
  }
  .forum-discussions { min-width: 0; }
  .forum-search-meta {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 10px 16px;
    color: var(--text-secondary);
  }
  .forum-sort-control { display: inline-flex; align-items: center; gap: 8px; }
  .forum-selection-tools {
    display: inline-flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 5px;
    padding: 3px;
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-sm);
    background: rgba(255,255,255,.025);
  }
  .forum-selection-label {
    padding: 0 6px;
    color: var(--text-secondary);
    font-size: .78rem;
  }

  .forum-post-list { display: grid; gap: 12px; min-width: 0; }
  .forum-post {
    min-width: 0;
    overflow: hidden;
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-md);
    background: var(--surface-raised);
    box-shadow: var(--shadow-card);
  }
  .forum-post-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    min-width: 0;
    padding: 10px 14px;
    border-bottom: 1px solid var(--border-subtle);
    background: var(--surface);
  }
  .forum-post-author { min-width: 0; font-weight: 600; overflow-wrap: anywhere; }
  .forum-post-date { flex: 0 0 auto; color: var(--text-secondary); font-size: .78rem; text-align: right; }
  .forum-post-body {
    min-width: 0;
    padding: 14px;
    color: var(--text-primary);
    line-height: 1.65;
    overflow-wrap: anywhere;
  }
  .forum-post-body > :first-child { margin-top: 0; }
  .forum-post-body > :last-child { margin-bottom: 0; }
  .forum-post-body p, .forum-post-body li, .forum-post-body td,
  .forum-post-body th, .forum-post-body blockquote, .forum-post-body div { color: inherit; }
  .forum-post-body a { color: var(--link); }
  .forum-post-body img, .forum-post-body video { max-width: 100%; height: auto; border-radius: var(--radius-sm); }
  .forum-post-body pre {
    max-width: 100%;
    overflow: auto;
    padding: 10px 12px;
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-sm);
    color: var(--text-primary);
    background: var(--surface);
  }
  .forum-post-body blockquote {
    margin: 10px 0;
    padding: 8px 12px;
    border-left: 3px solid var(--accent-color);
    background: var(--accent-back);
    color: var(--text-secondary);
  }
  .forum-post-body table { max-width: 100%; border-collapse: collapse; }
  .forum-post-body table th { text-align: left; }
  .forum-post-body table th, .forum-post-body table td { padding: 6px 9px; border: 1px solid var(--border-subtle); }
  .forum-post-body table tbody tr { vertical-align: top; }

  .forum-section-list { display: grid; gap: 16px; min-width: 0; }
  .forum-field-list { display: block; width: min(100%, 720px); }
  .forum-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }

  @media (max-width: 720px) {
    .forum-page { gap: 12px; padding: 14px; }
    .forum-panel-body { padding: 12px; }
    .forum-search-row { grid-template-columns: minmax(0, 1fr); }
    .forum-search-meta { align-items: flex-start; }
  }
  @media (max-width: 480px) {
    .forum-page { padding: 10px; }
    .forum-page-header { flex-direction: column; }
    .forum-post-header { align-items: flex-start; flex-direction: column; gap: 4px; }
    .forum-post-date { text-align: left; }
    .forum-panel-header { align-items: flex-start; flex-direction: column; }
  }
`)

export default forumStyles
