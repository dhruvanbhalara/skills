const fs = require('fs-extra');
const path = require('path');
const MarkdownIt = require('markdown-it');
const markdownItAnchor = require('markdown-it-anchor');
const markdownItFrontMatter = require('markdown-it-front-matter');
const yaml = require('yaml');

const md = new MarkdownIt({
  html: true,
  linkify: true,
  typographer: true,
})
  .use(markdownItAnchor)
  .use(markdownItFrontMatter, () => { });

const SKILLS_DIR = path.join(__dirname, '../skills');
const OUTPUT_DIR = path.join(__dirname, '../_site');
const SITE_URL = 'https://dhruvanbhalara.github.io/skills';
const GOOGLE_FONTS_URL = 'https://fonts.googleapis.com/css2?family=Fira+Code:wght@400;500;600&family=Inter:wght@400;500;600&family=Plus+Jakarta+Sans:wght@400;500;600;700&family=Syne:wght@700;800&display=swap';

const SVG_ICONS = {
  moon: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>',
  sun: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line></svg>',
  search: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>',
  copy: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>',
  grid: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="7" height="7"></rect><rect x="14" y="3" width="7" height="7"></rect><rect x="14" y="14" width="7" height="7"></rect><rect x="3" y="14" width="7" height="7"></rect></svg>',
  list: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="8" y1="6" x2="21" y2="6"></line><line x1="8" y1="12" x2="21" y2="12"></line><line x1="8" y1="18" x2="21" y2="18"></line><line x1="3" y1="6" x2="3.01" y2="6"></line><line x1="3" y1="12" x2="3.01" y2="12"></line><line x1="3" y1="18" x2="3.01" y2="18"></line></svg>',
  arrowRight: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>',
  arrowLeft: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="19" y1="12" x2="5" y2="12"></line><polyline points="12 19 5 12 12 5"></polyline></svg>',
};

function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function toTitleCase(str) {
  if (!str) return '';
  return str
    .split('-')
    .map(word => {
      const lower = word.toLowerCase();
      if (lower === 'cli') return 'CLI';
      if (lower === 'api') return 'API';
      if (lower === 'ui') return 'UI';
      if (lower === 'json') return 'JSON';
      if (lower === 'spm') return 'SPM';
      if (lower === 'wasm') return 'WASM';
      if (lower === 'dio') return 'Dio';
      if (lower === 'isar') return 'Isar';
      if (lower === 'bloc') return 'BLoC';
      if (lower === 'pr') return 'PR';
      if (lower === 'ci') return 'CI';
      if (lower === 'cd') return 'CD';
      return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
    })
    .join(' ');
}

function formatCategoryLabel(cat) {
  if (!cat) return 'General';
  return cat
    .split(/[-_\s]+/)
    .filter(Boolean)
    .map(w => {
      const lower = w.toLowerCase();
      if (lower === 'ui') return 'UI';
      if (lower === 'ci') return 'CI';
      if (lower === 'cd') return 'CD';
      return w.charAt(0).toUpperCase() + w.slice(1).toLowerCase();
    })
    .join(' ');
}

function getPlatformBadgeClass(platform) {
  const lower = (platform || '').toLowerCase();
  if (lower === 'flutter') return 'platform-flutter';
  if (lower === 'dart') return 'platform-dart';
  if (lower.includes('git')) return 'platform-github';
  return '';
}

function extractToc(htmlContent) {
  const headings = [];
  const regex = /<h([23])\s+id="([^"]+)"[^>]*>([\s\S]*?)<\/h\1>/gi;
  let match;
  while ((match = regex.exec(htmlContent)) !== null) {
    const level = Number(match[1]);
    const id = match[2];
    const text = match[3]
      .replace(/<[^>]+>/g, '')
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .trim();
    if (text) {
      headings.push({ level, id, text });
    }
  }
  return headings;
}

function extractPreviewCode(htmlContent) {
  const match = htmlContent.match(/<pre><code[^>]*>([\s\S]*?)<\/code><\/pre>/i);
  if (!match) {
    return '// Deterministic architectural guardrails\nsealed class AuthState {}\nfinal class AuthLoading extends AuthState {}';
  }
  const decoded = match[1]
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .trim();
  const lines = decoded.split('\n').slice(0, 6);
  return lines.join('\n');
}

function getRelatedSkills(currentSkill, allSkills, limit = 3) {
  const currentPlatforms = new Set((currentSkill.platforms || []).map(p => p.toLowerCase()));
  const currentCategory = (currentSkill.category || '').toLowerCase();

  return allSkills
    .filter(s => s.id !== currentSkill.id)
    .map(s => {
      let score = 0;
      if ((s.category || '').toLowerCase() === currentCategory && currentCategory) {
        score += 3;
      }
      const overlap = (s.platforms || []).filter(p => currentPlatforms.has(p.toLowerCase())).length;
      score += overlap;
      return { skill: s, score };
    })
    .sort((a, b) => b.score - a.score || a.skill.title.localeCompare(b.skill.title))
    .slice(0, limit)
    .map(entry => entry.skill);
}

function getBaseStyles() {
  return `
    :root, [data-theme="dark"] {
      /* Legacy compatibility tokens */
      --color-void: #000000;
      --color-electric-iris: #8052ff;
      --color-saffron-spark: #ffb829;

      /* Cyber-Editorial Swiss Dark Tokens */
      --canvas-bg: #0d1117;
      --surface-panel: #161b22;
      --surface-hover: #1c2128;
      --border-rule: rgba(240, 246, 252, 0.1);
      --border-hover: rgba(56, 139, 253, 0.45);
      --text-primary: #f0f6fc;
      --text-secondary: #8b949e;
      --accent-signal: #2ea043;
      --accent-signal-hover: #3fb950;
      --accent-signal-soft: rgba(46, 160, 67, 0.14);
      --accent-highlight: #388bfd;
      --accent-highlight-soft: rgba(56, 139, 253, 0.14);
      --code-bg: #090d13;

      --nav-bg: rgba(13, 17, 23, 0.86);
      --badge-bg: rgba(240, 246, 252, 0.05);
      --inline-code-bg: rgba(56, 139, 253, 0.14);
      --inline-code-color: #79c0ff;
      --shadow-panel: 0 8px 24px rgba(0, 0, 0, 0.35);
      --shadow-hover: 0 12px 32px rgba(0, 0, 0, 0.45);

      --max-width: 1240px;
      --radius-sm: 6px;
      --radius-md: 10px;
      --radius-lg: 12px;
      --radius-pill: 9999px;

      --font-display: 'Syne', 'Plus Jakarta Sans', sans-serif;
      --font-body: 'Plus Jakarta Sans', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      --font-mono: 'Fira Code', monospace;
    }

    [data-theme="light"] {
      --canvas-bg: #f6f8fa;
      --surface-panel: #ffffff;
      --surface-hover: #f3f4f6;
      --border-rule: #d0d7de;
      --border-hover: #0969da;
      --text-primary: #1f2328;
      --text-secondary: #656d76;
      --accent-signal: #1a7f37;
      --accent-signal-hover: #2da44e;
      --accent-signal-soft: rgba(26, 127, 55, 0.1);
      --accent-highlight: #0969da;
      --accent-highlight-soft: rgba(9, 105, 218, 0.1);
      --code-bg: #f6f8fa;

      --nav-bg: rgba(246, 248, 250, 0.9);
      --badge-bg: #eff1f3;
      --inline-code-bg: rgba(9, 105, 218, 0.1);
      --inline-code-color: #0969da;
      --shadow-panel: 0 2px 8px rgba(31, 35, 40, 0.06);
      --shadow-hover: 0 10px 24px rgba(31, 35, 40, 0.1);
    }

    * { box-sizing: border-box; margin: 0; padding: 0; }

    html { scroll-behavior: smooth; }

    body {
      background: var(--canvas-bg);
      color: var(--text-primary);
      font-family: var(--font-body);
      font-weight: 400;
      line-height: 1.6;
      padding-top: 72px;
      -webkit-font-smoothing: antialiased;
      -moz-osx-font-smoothing: grayscale;
      min-height: 100vh;
      display: flex;
      flex-direction: column;
    }

    :focus-visible {
      outline: 2px solid var(--accent-highlight);
      outline-offset: 2px;
    }

    button, a, input {
      font-family: inherit;
    }

    /* Navigation */
    nav {
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 72px;
      background: var(--nav-bg);
      backdrop-filter: blur(14px);
      -webkit-backdrop-filter: blur(14px);
      z-index: 1000;
      border-bottom: 1px solid var(--border-rule);
    }
    .nav-content {
      max-width: var(--max-width);
      margin: 0 auto;
      height: 100%;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 2rem;
      gap: 1rem;
    }
    .logo {
      display: inline-flex;
      align-items: center;
      gap: 0.65rem;
      font-family: var(--font-display);
      font-weight: 800;
      font-size: 1rem;
      color: var(--text-primary);
      text-decoration: none;
      letter-spacing: 0.04em;
      text-transform: uppercase;
      min-height: 44px;
    }
    .logo-glyph {
      width: 10px;
      height: 10px;
      border-radius: 50%;
      background: var(--accent-signal);
      box-shadow: 0 0 10px var(--accent-signal);
      display: inline-block;
      flex-shrink: 0;
    }
    .nav-links {
      display: flex;
      align-items: center;
      gap: 0.75rem;
    }
    .nav-search-btn {
      display: inline-flex;
      align-items: center;
      gap: 0.55rem;
      min-height: 44px;
      padding: 0 0.85rem;
      background: var(--surface-panel);
      border: 1px solid var(--border-rule);
      border-radius: var(--radius-sm);
      color: var(--text-secondary);
      font-size: 0.82rem;
      font-weight: 500;
      cursor: pointer;
      transition: border-color 0.15s ease, color 0.15s ease, background-color 0.15s ease;
    }
    .nav-search-btn:hover {
      border-color: var(--border-hover);
      color: var(--text-primary);
      background: var(--surface-hover);
    }
    .kbd-hint {
      font-family: var(--font-mono);
      font-size: 0.72rem;
      padding: 0.12rem 0.4rem;
      border-radius: 4px;
      background: var(--badge-bg);
      border: 1px solid var(--border-rule);
      color: var(--text-secondary);
    }
    .theme-btn {
      background: var(--surface-panel);
      border: 1px solid var(--border-rule);
      color: var(--text-primary);
      cursor: pointer;
      min-width: 44px;
      min-height: 44px;
      width: 44px;
      height: 44px;
      border-radius: var(--radius-sm);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      transition: border-color 0.15s ease, background-color 0.15s ease, transform 0.15s ease;
    }
    .theme-btn:hover {
      border-color: var(--border-hover);
      background: var(--surface-hover);
    }
    .theme-btn:active { transform: scale(0.96); }
    .nav-github-link {
      display: inline-flex;
      align-items: center;
      min-height: 44px;
      padding: 0 0.9rem;
      color: var(--text-secondary);
      text-decoration: none;
      font-family: var(--font-mono);
      font-weight: 500;
      font-size: 0.78rem;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      border: 1px solid var(--border-rule);
      border-radius: var(--radius-sm);
      transition: color 0.15s ease, border-color 0.15s ease, background-color 0.15s ease;
    }
    .nav-github-link:hover {
      color: var(--text-primary);
      border-color: var(--border-hover);
      background: var(--surface-hover);
    }

    /* Hero Section */
    header {
      padding: 4.5rem 2rem 3.5rem;
      max-width: var(--max-width);
      margin: 0 auto;
      width: 100%;
      border-bottom: 1px solid var(--border-rule);
    }
    .hero-grid {
      display: grid;
      grid-template-columns: 1.15fr 0.85fr;
      gap: 3rem;
      align-items: center;
    }
    .hero-text {
      display: flex;
      flex-direction: column;
    }
    .hero-badge {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      align-self: flex-start;
      font-family: var(--font-mono);
      font-size: 0.74rem;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: var(--accent-signal);
      background: var(--accent-signal-soft);
      border: 1px solid rgba(46, 160, 67, 0.35);
      padding: 0.38rem 0.85rem;
      border-radius: var(--radius-sm);
      margin-bottom: 1.5rem;
    }
    .hero-badge-dot {
      width: 7px;
      height: 7px;
      border-radius: 50%;
      background: var(--accent-signal);
      box-shadow: 0 0 8px var(--accent-signal);
    }
    h1 {
      font-family: var(--font-display);
      font-size: clamp(2.6rem, 5vw, 4.2rem);
      font-weight: 800;
      letter-spacing: -0.03em;
      line-height: 1.04;
      margin-bottom: 1.25rem;
      color: var(--text-primary);
    }
    .subtitle {
      font-size: 1.08rem;
      color: var(--text-secondary);
      max-width: 560px;
      line-height: 1.65;
      font-weight: 400;
      margin-bottom: 2rem;
    }

    /* Terminal Install Box */
    .install-box {
      background: var(--surface-panel);
      border: 1px solid var(--border-rule);
      border-radius: var(--radius-md);
      padding: 0.5rem 0.6rem 0.5rem 1.1rem;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.85rem;
      width: 100%;
      max-width: 580px;
      font-family: var(--font-mono);
      font-size: 0.84rem;
      color: var(--text-primary);
      box-shadow: var(--shadow-panel);
    }
    .skill-page-header .install-box {
      max-width: 100%;
    }
    .install-box-code {
      display: flex;
      align-items: center;
      gap: 0.65rem;
      overflow-x: auto;
      white-space: nowrap;
      flex: 1;
      padding: 0.25rem 0;
    }
    .install-box-prompt {
      color: var(--accent-signal);
      font-weight: 600;
      user-select: none;
    }
    .install-box span.cmd-text {
      color: var(--text-primary);
    }
    .copy-cli-primary {
      background: var(--accent-signal);
      color: #ffffff;
      border: 1px solid transparent;
      min-height: 44px;
      padding: 0 1.1rem;
      border-radius: var(--radius-sm);
      font-weight: 600;
      font-size: 0.78rem;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      cursor: pointer;
      font-family: var(--font-body);
      display: inline-flex;
      align-items: center;
      gap: 0.45rem;
      transition: background-color 0.15s ease, transform 0.15s ease;
      flex-shrink: 0;
    }
    .copy-cli-primary:hover { background: var(--accent-signal-hover); }
    .copy-cli-primary:active { transform: scale(0.97); }

    .agent-support-row {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 0.5rem;
      margin-top: 1.5rem;
    }
    .agent-support-label {
      font-family: var(--font-mono);
      font-size: 0.72rem;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: var(--text-secondary);
      margin-right: 0.35rem;
    }
    .agent-tag {
      font-family: var(--font-mono);
      font-size: 0.74rem;
      color: var(--text-secondary);
      background: var(--surface-panel);
      border: 1px solid var(--border-rule);
      padding: 0.24rem 0.6rem;
      border-radius: var(--radius-sm);
    }

    /* Hero Visual & Featured Spec Card */
    .hero-visual {
      position: relative;
      width: 100%;
      min-height: 360px;
      border-radius: var(--radius-lg);
      border: 1px solid var(--border-rule);
      background: var(--surface-panel);
      overflow: hidden;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 1.5rem;
      box-shadow: var(--shadow-panel);
    }
    #constellation-canvas {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      display: block;
      z-index: 0;
    }
    .featured-spec-card {
      position: relative;
      z-index: 1;
      width: 100%;
      background: rgba(13, 17, 23, 0.84);
      backdrop-filter: blur(10px);
      -webkit-backdrop-filter: blur(10px);
      border: 1px solid var(--border-rule);
      border-radius: var(--radius-md);
      padding: 1.5rem;
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }
    [data-theme="light"] .featured-spec-card {
      background: rgba(255, 255, 255, 0.9);
    }
    .featured-spec-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.75rem;
    }
    .featured-badge {
      font-family: var(--font-mono);
      font-size: 0.7rem;
      font-weight: 600;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: var(--accent-signal);
      background: var(--accent-signal-soft);
      border: 1px solid rgba(46, 160, 67, 0.35);
      padding: 0.25rem 0.6rem;
      border-radius: var(--radius-sm);
    }
    .featured-spec-id {
      font-family: var(--font-mono);
      font-size: 0.74rem;
      color: var(--text-secondary);
    }
    .featured-spec-card h2 {
      font-family: var(--font-display);
      font-size: 1.45rem;
      font-weight: 700;
      color: var(--text-primary);
      letter-spacing: -0.02em;
    }
    .featured-spec-preview {
      background: var(--code-bg);
      border: 1px solid var(--border-rule);
      border-radius: var(--radius-sm);
      padding: 0.85rem 1rem;
      font-family: var(--font-mono);
      font-size: 0.76rem;
      line-height: 1.55;
      color: var(--text-secondary);
      overflow-x: auto;
      white-space: pre;
    }
    .featured-spec-footer {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 1rem;
    }
    .inspect-link {
      display: inline-flex;
      align-items: center;
      gap: 0.45rem;
      min-height: 44px;
      font-family: var(--font-mono);
      font-size: 0.78rem;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: var(--accent-highlight);
      text-decoration: none;
      transition: transform 0.15s ease;
    }
    .inspect-link:hover {
      transform: translateX(3px);
      text-decoration: underline;
    }

    /* Search & Multi-Filter Controls */
    .controls-wrapper {
      max-width: var(--max-width);
      margin: 2.5rem auto 2rem;
      padding: 0 2rem;
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }
    .search-toolbar {
      display: flex;
      align-items: center;
      gap: 0.85rem;
    }
    .search-container {
      position: relative;
      flex: 1;
    }
    .search-icon {
      position: absolute;
      left: 1.05rem;
      top: 50%;
      transform: translateY(-50%);
      color: var(--text-secondary);
      pointer-events: none;
      width: 17px;
      height: 17px;
    }
    .search-shortcut {
      position: absolute;
      right: 0.9rem;
      top: 50%;
      transform: translateY(-50%);
      font-family: var(--font-mono);
      font-size: 0.72rem;
      color: var(--text-secondary);
      background: var(--badge-bg);
      border: 1px solid var(--border-rule);
      padding: 0.18rem 0.5rem;
      border-radius: 4px;
      pointer-events: none;
    }
    #search-input {
      width: 100%;
      min-height: 48px;
      background: var(--surface-panel);
      border: 1px solid var(--border-rule);
      padding: 0.75rem 4.5rem 0.75rem 2.9rem;
      border-radius: var(--radius-md);
      color: var(--text-primary);
      font-size: 0.95rem;
      box-shadow: var(--shadow-panel);
      transition: border-color 0.15s ease, background-color 0.15s ease;
    }
    #search-input::placeholder {
      color: var(--text-secondary);
    }
    #search-input:focus {
      border-color: var(--accent-highlight);
      outline: 2px solid var(--accent-highlight);
      outline-offset: 1px;
    }

    .view-switcher {
      display: inline-flex;
      background: var(--surface-panel);
      border: 1px solid var(--border-rule);
      border-radius: var(--radius-md);
      padding: 3px;
      gap: 3px;
      flex-shrink: 0;
    }
    .view-toggle-btn {
      min-width: 44px;
      min-height: 44px;
      padding: 0 0.75rem;
      border: none;
      background: transparent;
      color: var(--text-secondary);
      border-radius: var(--radius-sm);
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 0.4rem;
      font-size: 0.78rem;
      font-weight: 600;
      transition: background-color 0.15s ease, color 0.15s ease;
    }
    .view-toggle-btn:hover {
      color: var(--text-primary);
      background: var(--surface-hover);
    }
    .view-toggle-btn.active {
      background: var(--accent-highlight-soft);
      color: var(--accent-highlight);
    }

    /* Filter Tabs & Category Chips */
    .filters-row {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
    }
    .filter-container, .category-container {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 0.5rem;
    }
    .filter-group-label {
      font-family: var(--font-mono);
      font-size: 0.7rem;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: var(--text-secondary);
      margin-right: 0.35rem;
    }
    .filter-btn, .category-chip {
      background: var(--surface-panel);
      border: 1px solid var(--border-rule);
      min-height: 44px;
      padding: 0 1rem;
      border-radius: var(--radius-sm);
      color: var(--text-secondary);
      font-size: 0.8rem;
      font-weight: 500;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 0.45rem;
      transition: border-color 0.15s ease, color 0.15s ease, background-color 0.15s ease;
    }
    .category-chip {
      font-family: var(--font-mono);
      font-size: 0.75rem;
      padding: 0 0.85rem;
    }
    .filter-btn .filter-count {
      font-family: var(--font-mono);
      font-size: 0.72rem;
      opacity: 0.8;
    }
    .filter-btn:hover, .category-chip:hover {
      border-color: var(--border-hover);
      color: var(--text-primary);
      background: var(--surface-hover);
    }
    .filter-btn.active {
      background: var(--accent-highlight);
      color: #ffffff;
      border-color: var(--accent-highlight);
    }
    .category-chip.active {
      background: var(--accent-signal-soft);
      color: var(--accent-signal);
      border-color: var(--accent-signal);
    }

    /* Main & Card Grid / List */
    main {
      max-width: var(--max-width);
      margin: 0 auto;
      padding: 0 2rem 6rem;
      width: 100%;
      flex: 1;
    }
    .card-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 1.25rem;
      width: 100%;
    }
    .card {
      background: var(--surface-panel);
      border: 1px solid var(--border-rule);
      border-radius: var(--radius-lg);
      padding: 1.5rem;
      text-decoration: none;
      color: inherit;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      position: relative;
      box-shadow: var(--shadow-panel);
      transition: transform 0.2s cubic-bezier(0.16, 1, 0.3, 1), border-color 0.2s ease, background-color 0.2s ease, box-shadow 0.2s ease;
    }
    .card:hover {
      transform: translateY(-2px);
      border-color: var(--border-hover);
      background: var(--surface-hover);
      box-shadow: var(--shadow-hover);
    }
    .card-header {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
      margin-bottom: 0.85rem;
    }
    .card-meta-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.5rem;
    }
    .card-index {
      font-family: var(--font-mono);
      font-size: 0.74rem;
      font-weight: 600;
      color: var(--text-secondary);
    }
    .badges { display: flex; flex-wrap: wrap; gap: 0.4rem; }
    .badge {
      font-family: var(--font-mono);
      font-size: 0.68rem;
      padding: 0.18rem 0.55rem;
      border-radius: 4px;
      background: var(--badge-bg);
      color: var(--text-secondary);
      font-weight: 500;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      border: 1px solid var(--border-rule);
    }
    .badge.platform-flutter {
      border-color: rgba(46, 160, 67, 0.35);
      color: var(--accent-signal);
      background: var(--accent-signal-soft);
    }
    .badge.platform-dart {
      border-color: rgba(56, 139, 253, 0.35);
      color: var(--accent-highlight);
      background: var(--accent-highlight-soft);
    }
    .badge.platform-github {
      border-color: rgba(240, 246, 252, 0.2);
      color: var(--text-primary);
      background: var(--badge-bg);
    }
    .card h3 {
      font-family: var(--font-display);
      font-size: 1.15rem;
      font-weight: 700;
      letter-spacing: -0.015em;
      line-height: 1.3;
      color: var(--text-primary);
    }
    .card p {
      font-size: 0.9rem;
      color: var(--text-secondary);
      line-height: 1.6;
      margin-bottom: 1.35rem;
      flex-grow: 1;
    }
    .card-footer {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.75rem;
      margin-top: auto;
      padding-top: 0.9rem;
      border-top: 1px solid var(--border-rule);
    }
    .card-copy-btn {
      display: inline-flex;
      align-items: center;
      gap: 0.4rem;
      min-height: 44px;
      padding: 0 0.8rem;
      background: transparent;
      border: 1px solid var(--border-rule);
      border-radius: var(--radius-sm);
      color: var(--text-secondary);
      font-family: var(--font-mono);
      font-size: 0.74rem;
      font-weight: 500;
      cursor: pointer;
      transition: border-color 0.15s ease, color 0.15s ease, background-color 0.15s ease;
    }
    .card-copy-btn:hover {
      border-color: var(--accent-signal);
      color: var(--accent-signal);
      background: var(--accent-signal-soft);
    }
    .view-btn {
      font-family: var(--font-mono);
      font-size: 0.74rem;
      font-weight: 600;
      color: var(--accent-highlight);
      text-transform: uppercase;
      letter-spacing: 0.05em;
      display: inline-flex;
      align-items: center;
      gap: 0.35rem;
      transition: transform 0.15s ease;
    }
    .card:hover .view-btn { transform: translateX(3px); }

    /* Dense Swiss List View */
    .card-grid.view-list {
      grid-template-columns: 1fr;
      gap: 0.65rem;
    }
    .card-grid.view-list .card {
      flex-direction: row;
      align-items: center;
      justify-content: space-between;
      padding: 0.85rem 1.25rem;
      gap: 1.25rem;
      border-radius: var(--radius-md);
    }
    .card-grid.view-list .card-header {
      flex-direction: row;
      align-items: center;
      gap: 1rem;
      margin-bottom: 0;
      min-width: 280px;
      flex: 1.1;
    }
    .card-grid.view-list .card-meta-row {
      flex-shrink: 0;
    }
    .card-grid.view-list .card h3 {
      font-size: 1rem;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .card-grid.view-list .card p {
      margin-bottom: 0;
      flex: 1.4;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      font-size: 0.86rem;
    }
    .card-grid.view-list .card-footer {
      border-top: none;
      padding-top: 0;
      margin-top: 0;
      flex-shrink: 0;
    }

    /* Empty Search State */
    #empty-state {
      display: none;
      padding: 5rem 2rem;
      text-align: center;
      color: var(--text-secondary);
      border: 1px dashed var(--border-rule);
      border-radius: var(--radius-lg);
      background: var(--surface-panel);
    }
    #empty-state h4 {
      font-family: var(--font-display);
      font-size: 1.35rem;
      font-weight: 700;
      color: var(--text-primary);
      margin-bottom: 0.5rem;
    }
    #empty-state p { font-size: 0.95rem; }

    /* Skill Detail Page */
    .skill-page-header {
      padding-top: 2.5rem;
      margin-bottom: 2.5rem;
    }
    .breadcrumb {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 0.5rem;
      font-family: var(--font-mono);
      font-size: 0.78rem;
      font-weight: 500;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      margin-bottom: 1.75rem;
      color: var(--text-secondary);
    }
    .breadcrumb a {
      color: var(--text-secondary);
      text-decoration: none;
      min-height: 44px;
      display: inline-flex;
      align-items: center;
      transition: color 0.15s ease;
    }
    .breadcrumb a:hover { color: var(--accent-highlight); }
    .breadcrumb-sep { opacity: 0.45; }
    .skill-title-block {
      margin-bottom: 2rem;
    }
    .skill-title-block h1 {
      font-size: clamp(2.2rem, 4.5vw, 3.4rem);
      margin-bottom: 1rem;
    }
    .skill-lead {
      font-size: 1.1rem;
      color: var(--text-secondary);
      max-width: 760px;
      line-height: 1.65;
    }

    /* Multi-Agent Setup Exporter */
    .agent-exporter {
      background: var(--surface-panel);
      border: 1px solid var(--border-rule);
      border-radius: var(--radius-lg);
      overflow: hidden;
      box-shadow: var(--shadow-panel);
    }
    .agent-tabs {
      display: flex;
      flex-wrap: wrap;
      border-bottom: 1px solid var(--border-rule);
      background: var(--code-bg);
      padding: 0.35rem 0.5rem 0;
      gap: 0.35rem;
    }
    .agent-tab {
      min-height: 44px;
      padding: 0 1rem;
      background: transparent;
      border: none;
      border-bottom: 2px solid transparent;
      color: var(--text-secondary);
      font-family: var(--font-mono);
      font-size: 0.78rem;
      font-weight: 500;
      cursor: pointer;
      transition: color 0.15s ease, border-color 0.15s ease;
    }
    .agent-tab:hover { color: var(--text-primary); }
    .agent-tab.active {
      color: var(--accent-signal);
      border-bottom-color: var(--accent-signal);
    }
    .agent-exporter .install-box {
      border: none;
      border-radius: 0;
      box-shadow: none;
      padding: 0.85rem 1.1rem;
      background: transparent;
    }

    /* 2-Column Skill Layout & Sticky TOC */
    .article-section {
      margin-top: 2.5rem;
      padding-top: 2.5rem;
      border-top: 1px solid var(--border-rule);
    }
    .skill-layout {
      display: grid;
      grid-template-columns: minmax(0, 1fr) 260px;
      gap: 3rem;
      align-items: start;
    }
    .skill-layout.no-toc {
      grid-template-columns: minmax(0, 1fr);
    }
    .toc-sidebar {
      position: sticky;
      top: 96px;
      background: var(--surface-panel);
      border: 1px solid var(--border-rule);
      border-radius: var(--radius-md);
      padding: 1.25rem;
      max-height: calc(100vh - 120px);
      overflow-y: auto;
    }
    .toc-title {
      font-family: var(--font-mono);
      font-size: 0.72rem;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: var(--text-secondary);
      margin-bottom: 0.85rem;
      padding-bottom: 0.6rem;
      border-bottom: 1px solid var(--border-rule);
    }
    .toc-list {
      list-style: none;
      display: flex;
      flex-direction: column;
      gap: 0.25rem;
    }
    .toc-link {
      display: block;
      padding: 0.35rem 0.6rem;
      border-left: 2px solid transparent;
      color: var(--text-secondary);
      text-decoration: none;
      font-size: 0.82rem;
      line-height: 1.4;
      transition: color 0.15s ease, border-color 0.15s ease, background-color 0.15s ease;
    }
    .toc-link.toc-h3 {
      padding-left: 1.25rem;
      font-size: 0.78rem;
    }
    .toc-link:hover {
      color: var(--text-primary);
    }
    .toc-link.active {
      color: var(--accent-signal);
      border-left-color: var(--accent-signal);
      background: var(--accent-signal-soft);
      font-weight: 600;
    }

    /* Markdown Body */
    .markdown-body {
      line-height: 1.75;
      color: var(--text-secondary);
      font-size: 1rem;
      min-width: 0;
    }
    .markdown-body h1, .markdown-body h2, .markdown-body h3, .markdown-body h4 {
      font-family: var(--font-display);
      color: var(--text-primary);
      font-weight: 700;
      margin-top: 2.5rem;
      margin-bottom: 1rem;
      letter-spacing: -0.02em;
      scroll-margin-top: 96px;
    }
    .markdown-body h1 { font-size: 2rem; line-height: 1.2; margin-top: 0; }
    .markdown-body h2 {
      font-size: 1.45rem;
      border-bottom: 1px solid var(--border-rule);
      padding-bottom: 0.5rem;
      margin-top: 3rem;
    }
    .markdown-body h3 { font-size: 1.18rem; }
    .markdown-body a {
      color: var(--accent-highlight);
      text-decoration: none;
      font-weight: 500;
    }
    .markdown-body a:hover { text-decoration: underline; }
    .markdown-body p { margin-bottom: 1.35rem; }
    .markdown-body ul, .markdown-body ol { margin-bottom: 1.35rem; padding-left: 1.5rem; }
    .markdown-body li { margin-bottom: 0.5rem; }
    .markdown-body strong { color: var(--text-primary); font-weight: 600; }
    .markdown-body code:not(pre code) {
      font-family: var(--font-mono);
      font-size: 0.86em;
      background: var(--inline-code-bg);
      padding: 0.15em 0.42em;
      border-radius: 4px;
      color: var(--inline-code-color);
      font-weight: 500;
    }

    /* Code block wrapper and copy button */
    .code-block-wrapper {
      position: relative;
      margin: 1.75rem 0;
    }
    .markdown-body pre {
      background: var(--code-bg) !important;
      color: var(--text-primary);
      padding: 1.5rem;
      border-radius: var(--radius-md);
      margin: 0 !important;
      overflow-x: auto;
      border: 1px solid var(--border-rule);
    }
    [data-theme="light"] .markdown-body pre {
      background: #0d1117 !important;
      color: #f0f6fc;
      border-color: var(--border-rule);
    }
    .markdown-body pre code {
      font-family: var(--font-mono);
      font-size: 0.86rem;
      line-height: 1.6;
    }
    .code-block-wrapper .copy-btn {
      position: absolute;
      top: 10px;
      right: 10px;
      z-index: 10;
      min-height: 44px;
      padding: 0 0.85rem;
      background: rgba(22, 27, 34, 0.85);
      border: 1px solid rgba(240, 246, 252, 0.16);
      color: #f0f6fc;
      border-radius: var(--radius-sm);
      font-size: 0.72rem;
      font-weight: 600;
      font-family: var(--font-mono);
      text-transform: uppercase;
      letter-spacing: 0.04em;
      cursor: pointer;
      transition: background-color 0.15s ease, border-color 0.15s ease;
    }
    .code-block-wrapper .copy-btn:hover,
    .code-block-wrapper .copy-btn.copied {
      background: var(--accent-signal);
      border-color: var(--accent-signal);
      color: #ffffff;
    }

    .markdown-body table {
      width: 100%;
      border-collapse: collapse;
      margin: 2rem 0;
      font-size: 0.92rem;
    }
    .markdown-body th, .markdown-body td {
      padding: 0.75rem 1rem;
      border: 1px solid var(--border-rule);
      text-align: left;
    }
    .markdown-body th {
      background: var(--surface-panel);
      color: var(--text-primary);
      font-weight: 600;
    }
    .markdown-body blockquote {
      border-left: 3px solid var(--accent-signal);
      padding: 0.75rem 1.25rem;
      margin: 1.75rem 0;
      background: var(--surface-panel);
      border-radius: 0 var(--radius-sm) var(--radius-sm) 0;
      color: var(--text-secondary);
    }

    /* Related Skills Drawer */
    .related-section {
      margin-top: 4rem;
      padding-top: 2.5rem;
      border-top: 1px solid var(--border-rule);
    }
    .related-heading {
      font-family: var(--font-display);
      font-size: 1.35rem;
      font-weight: 700;
      color: var(--text-primary);
      margin-bottom: 1.25rem;
    }
    .related-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 1rem;
    }
    .related-card {
      background: var(--surface-panel);
      border: 1px solid var(--border-rule);
      border-radius: var(--radius-md);
      padding: 1.15rem;
      text-decoration: none;
      color: inherit;
      display: flex;
      flex-direction: column;
      gap: 0.55rem;
      transition: border-color 0.15s ease, background-color 0.15s ease, transform 0.15s ease;
    }
    .related-card:hover {
      border-color: var(--border-hover);
      background: var(--surface-hover);
      transform: translateY(-2px);
    }
    .related-card h3 {
      font-family: var(--font-display);
      font-size: 1rem;
      font-weight: 700;
      color: var(--text-primary);
    }
    .related-card p {
      font-size: 0.84rem;
      color: var(--text-secondary);
      line-height: 1.5;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }

    .back-link {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      min-height: 44px;
      color: var(--text-secondary);
      text-decoration: none;
      font-family: var(--font-mono);
      font-weight: 600;
      font-size: 0.82rem;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      transition: color 0.15s ease, transform 0.15s ease;
    }
    .back-link:hover { color: var(--text-primary); transform: translateX(-3px); }

    /* Command Palette Modal */
    .cmd-palette-backdrop {
      position: fixed;
      inset: 0;
      background: rgba(1, 4, 9, 0.72);
      backdrop-filter: blur(6px);
      -webkit-backdrop-filter: blur(6px);
      z-index: 2000;
      display: none;
      align-items: flex-start;
      justify-content: center;
      padding: 12vh 1rem 2rem;
    }
    .cmd-palette-backdrop.open {
      display: flex;
    }
    .cmd-palette {
      width: 100%;
      max-width: 640px;
      background: var(--surface-panel);
      border: 1px solid var(--border-rule);
      border-radius: var(--radius-lg);
      box-shadow: 0 24px 64px rgba(0, 0, 0, 0.55);
      overflow: hidden;
      display: flex;
      flex-direction: column;
    }
    .cmd-palette-header {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      padding: 0.75rem 1rem;
      border-bottom: 1px solid var(--border-rule);
    }
    #cmd-palette-input {
      flex: 1;
      min-height: 44px;
      background: transparent;
      border: none;
      color: var(--text-primary);
      font-size: 1rem;
      outline: none;
    }
    .cmd-palette-results {
      max-height: 360px;
      overflow-y: auto;
      padding: 0.5rem;
    }
    .cmd-palette-item {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 1rem;
      min-height: 44px;
      padding: 0.65rem 0.85rem;
      border-radius: var(--radius-sm);
      text-decoration: none;
      color: var(--text-primary);
      cursor: pointer;
    }
    .cmd-palette-item:hover,
    .cmd-palette-item.selected {
      background: var(--accent-highlight-soft);
    }
    .cmd-palette-item-title {
      font-weight: 600;
      font-size: 0.92rem;
    }
    .cmd-palette-item-meta {
      font-family: var(--font-mono);
      font-size: 0.72rem;
      color: var(--text-secondary);
      text-transform: uppercase;
    }
    .cmd-palette-empty {
      padding: 2rem 1rem;
      text-align: center;
      color: var(--text-secondary);
      font-size: 0.9rem;
    }
    .cmd-palette-footer {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0.6rem 1rem;
      border-top: 1px solid var(--border-rule);
      font-family: var(--font-mono);
      font-size: 0.7rem;
      color: var(--text-secondary);
    }

    /* Toast Notification */
    #toast-notification {
      position: fixed;
      bottom: 1.5rem;
      right: 1.5rem;
      z-index: 3000;
      background: var(--surface-panel);
      color: var(--text-primary);
      border: 1px solid var(--accent-signal);
      border-left: 4px solid var(--accent-signal);
      padding: 0.75rem 1.15rem;
      border-radius: var(--radius-sm);
      font-family: var(--font-mono);
      font-size: 0.8rem;
      box-shadow: var(--shadow-hover);
      opacity: 0;
      transform: translateY(10px);
      pointer-events: none;
      transition: opacity 0.2s ease, transform 0.2s ease;
    }
    #toast-notification.show {
      opacity: 1;
      transform: translateY(0);
    }

    /* Footer */
    footer {
      text-align: center;
      padding: 3.5rem 2rem;
      font-family: var(--font-mono);
      font-size: 0.78rem;
      color: var(--text-secondary);
      border-top: 1px solid var(--border-rule);
      margin-top: auto;
    }

    /* Responsive */
    @media (max-width: 1024px) {
      .hero-grid { grid-template-columns: 1fr; gap: 2rem; }
      .hero-visual { min-height: 300px; }
      .card-grid { grid-template-columns: repeat(2, 1fr); }
      .skill-layout { grid-template-columns: 1fr; gap: 2rem; }
      .toc-sidebar { position: static; max-height: none; }
      .related-grid { grid-template-columns: repeat(2, 1fr); }
    }
    @media (max-width: 768px) {
      .card-grid.view-list .card {
        flex-direction: column;
        align-items: stretch;
      }
      .card-grid.view-list .card-header { min-width: 0; }
      .card-grid.view-list .card p { white-space: normal; }
    }
    @media (max-width: 640px) {
      body { padding-top: 64px; }
      nav { height: 64px; }
      .nav-content { padding: 0 1.25rem; }
      .nav-search-text { display: none; }
      header { padding: 2.5rem 1.25rem 2rem; }
      .card-grid, .related-grid { grid-template-columns: 1fr; }
      .install-box { flex-direction: column; align-items: stretch; gap: 0.65rem; padding: 0.85rem; }
      .copy-cli-primary { width: 100%; justify-content: center; }
      .controls-wrapper, main { padding-left: 1.25rem; padding-right: 1.25rem; }
      .search-toolbar { flex-direction: column; align-items: stretch; }
      .view-switcher { align-self: flex-end; }
    }
  `;
}

function getClientScript(skillsIndexJson) {
  return `
    window.__SKILLS_INDEX__ = ${skillsIndexJson};
    (function() {
      const MOON_SVG = '${SVG_ICONS.moon}';
      const SUN_SVG = '${SVG_ICONS.sun}';

      function suppressTransitions() {
        const css = document.createElement('style');
        css.type = 'text/css';
        css.appendChild(document.createTextNode('* { transition: none !important; }'));
        document.head.appendChild(css);
        return () => {
          window.getComputedStyle(css).opacity;
          document.head.removeChild(css);
        };
      }

      function applyTheme(theme) {
        document.documentElement.setAttribute('data-theme', theme);
        const icon = document.getElementById('theme-icon');
        if (icon) icon.innerHTML = theme === 'dark' ? MOON_SVG : SUN_SVG;
      }

      const savedTheme = localStorage.getItem('theme') || 'dark';
      applyTheme(savedTheme);

      window.toggleTheme = function() {
        const restore = suppressTransitions();
        const current = document.documentElement.getAttribute('data-theme') || localStorage.getItem('theme') || 'dark';
        const next = current === 'dark' ? 'light' : 'dark';
        localStorage.setItem('theme', next);
        applyTheme(next);
        requestAnimationFrame(() => restore());
      };

      let toastTimer;
      window.showToast = function(message) {
        const toast = document.getElementById('toast-notification');
        if (!toast) return;
        toast.textContent = message;
        toast.classList.add('show');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => toast.classList.remove('show'), 2200);
      };

      window.copyText = function(text, btn, defaultLabel) {
        if (!navigator.clipboard) return;
        navigator.clipboard.writeText(text).then(() => {
          if (btn) {
            const labelSpan = btn.querySelector('.btn-label');
            if (labelSpan) {
              labelSpan.textContent = 'Copied!';
              setTimeout(() => { labelSpan.textContent = defaultLabel || 'Copy'; }, 2000);
            } else {
              btn.textContent = 'Copied!';
              setTimeout(() => { btn.textContent = defaultLabel || 'Copy'; }, 2000);
            }
          }
          window.showToast('Copied to clipboard');
        });
      };

      window.addEventListener('pageshow', () => {
        applyTheme(localStorage.getItem('theme') || 'dark');
      });

      window.addEventListener('DOMContentLoaded', () => {
        applyTheme(localStorage.getItem('theme') || 'dark');

        if (typeof hljs !== 'undefined') hljs.highlightAll();

        // Code block wrapper and copy button
        document.querySelectorAll('.markdown-body pre').forEach(block => {
          const wrapper = document.createElement('div');
          wrapper.className = 'code-block-wrapper';
          block.parentNode.insertBefore(wrapper, block);
          wrapper.appendChild(block);

          const button = document.createElement('button');
          button.className = 'copy-btn';
          button.type = 'button';
          button.innerText = 'Copy';
          button.setAttribute('aria-label', 'Copy code block');
          button.addEventListener('click', () => {
            const codeBlock = block.querySelector('code');
            if (!codeBlock) return;
            navigator.clipboard.writeText(codeBlock.innerText).then(() => {
              button.innerText = 'Copied!';
              button.classList.add('copied');
              window.showToast('Code snippet copied');
              setTimeout(() => {
                button.innerText = 'Copy';
                button.classList.remove('copied');
              }, 2000);
            });
          });
          wrapper.appendChild(button);
        });

        // Search, Multi-Filter & View Switcher
        const searchInput = document.getElementById('search-input');
        const filterBtns = document.querySelectorAll('.filter-btn');
        const categoryChips = document.querySelectorAll('.category-chip');
        const emptyState = document.getElementById('empty-state');
        const cardGrid = document.querySelector('.card-grid');
        const viewGridBtn = document.getElementById('view-grid-btn');
        const viewListBtn = document.getElementById('view-list-btn');

        let activePlatform = 'all';
        let activeCategory = 'all';

        function applyViewMode(mode) {
          if (!cardGrid) return;
          const isList = mode === 'list';
          cardGrid.classList.toggle('view-list', isList);
          if (viewGridBtn) viewGridBtn.classList.toggle('active', !isList);
          if (viewListBtn) viewListBtn.classList.toggle('active', isList);
        }

        if (cardGrid) {
          const savedView = localStorage.getItem('skills-view-mode') || 'grid';
          applyViewMode(savedView);
          if (viewGridBtn) {
            viewGridBtn.addEventListener('click', () => {
              localStorage.setItem('skills-view-mode', 'grid');
              applyViewMode('grid');
            });
          }
          if (viewListBtn) {
            viewListBtn.addEventListener('click', () => {
              localStorage.setItem('skills-view-mode', 'list');
              applyViewMode('list');
            });
          }
        }

        function updateVisibility() {
          const query = (searchInput ? searchInput.value : '').toLowerCase().trim();
          const cards = document.querySelectorAll('.card-grid .card');
          let visibleCount = 0;

          cards.forEach(card => {
            const title = (card.getAttribute('data-title') || '').toLowerCase();
            const desc = (card.getAttribute('data-desc') || '').toLowerCase();
            const platforms = (card.getAttribute('data-platforms') || '').toLowerCase();
            const category = (card.getAttribute('data-category') || '').toLowerCase();

            const matchesSearch = !query || title.includes(query) || desc.includes(query) || platforms.includes(query) || category.includes(query);
            const matchesPlatform = activePlatform === 'all' || platforms.includes(activePlatform);
            const matchesCategory = activeCategory === 'all' || category === activeCategory;

            if (matchesSearch && matchesPlatform && matchesCategory) {
              card.style.display = 'flex';
              visibleCount++;
            } else {
              card.style.display = 'none';
            }
          });

          if (emptyState) {
            emptyState.style.display = visibleCount === 0 ? 'block' : 'none';
          }
        }

        if (searchInput) {
          searchInput.addEventListener('input', updateVisibility);
        }

        filterBtns.forEach(btn => {
          btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            activePlatform = (btn.getAttribute('data-platform') || 'all').toLowerCase();
            updateVisibility();
          });
        });

        categoryChips.forEach(chip => {
          chip.addEventListener('click', () => {
            categoryChips.forEach(c => c.classList.remove('active'));
            chip.classList.add('active');
            activeCategory = (chip.getAttribute('data-category') || 'all').toLowerCase();
            updateVisibility();
          });
        });

        // Multi-Agent Setup Exporter (Skill Detail Page)
        const agentTabs = document.querySelectorAll('.agent-tab');
        const agentCmdText = document.getElementById('agent-cmd-text');
        const agentCopyBtn = document.getElementById('agent-copy-btn');
        if (agentTabs.length && agentCmdText && agentCopyBtn) {
          let activeCmd = agentCopyBtn.getAttribute('data-cmd') || '';
          agentTabs.forEach(tab => {
            tab.addEventListener('click', () => {
              agentTabs.forEach(t => {
                t.classList.remove('active');
                t.setAttribute('aria-selected', 'false');
              });
              tab.classList.add('active');
              tab.setAttribute('aria-selected', 'true');
              activeCmd = tab.getAttribute('data-cmd') || '';
              agentCmdText.textContent = activeCmd;
              agentCopyBtn.setAttribute('data-cmd', activeCmd);
            });
          });
          agentCopyBtn.addEventListener('click', () => {
            window.copyText(agentCopyBtn.getAttribute('data-cmd') || activeCmd, agentCopyBtn, 'Copy');
          });
        }

        // Sticky TOC Scroll-Spy
        const tocLinks = document.querySelectorAll('.toc-link');
        if (tocLinks.length) {
          const headings = Array.from(tocLinks)
            .map(link => document.getElementById(link.getAttribute('href').slice(1)))
            .filter(Boolean);

          function updateActiveToc() {
            let currentId = headings.length ? headings[0].id : '';
            const offset = 130;
            for (const h of headings) {
              if (h.getBoundingClientRect().top <= offset) {
                currentId = h.id;
              }
            }
            tocLinks.forEach(link => {
              const isMatch = link.getAttribute('href') === '#' + currentId;
              link.classList.toggle('active', isMatch);
            });
          }

          window.addEventListener('scroll', updateActiveToc, { passive: true });
          updateActiveToc();
        }

        // Global Command Palette (Cmd+K / Ctrl+K / /)
        const backdrop = document.getElementById('cmd-palette-backdrop');
        const cmdInput = document.getElementById('cmd-palette-input');
        const cmdResults = document.getElementById('cmd-palette-results');
        const cmdTrigger = document.getElementById('cmd-k-trigger');
        const skillsIndex = window.__SKILLS_INDEX__ || [];
        let selectedIdx = 0;
        let filteredItems = skillsIndex.slice(0, 12);

        function renderCmdResults() {
          if (!cmdResults) return;
          if (!filteredItems.length) {
            cmdResults.innerHTML = '<div class="cmd-palette-empty">No matching skills found.</div>';
            return;
          }
          cmdResults.innerHTML = filteredItems.map((s, idx) => {
            const cls = idx === selectedIdx ? 'cmd-palette-item selected' : 'cmd-palette-item';
            const meta = (s.platforms || []).concat(s.category ? [s.category] : []).join(' / ');
            return '<a class="' + cls + '" href="' + s.id + '.html" data-index="' + idx + '">' +
              '<span class="cmd-palette-item-title">' + s.title + '</span>' +
              '<span class="cmd-palette-item-meta">' + meta + '</span>' +
              '</a>';
          }).join('');
        }

        function openPalette() {
          if (!backdrop || !cmdInput) return;
          backdrop.classList.add('open');
          cmdInput.value = '';
          filteredItems = skillsIndex.slice(0, 12);
          selectedIdx = 0;
          renderCmdResults();
          setTimeout(() => cmdInput.focus(), 10);
        }

        function closePalette() {
          if (!backdrop) return;
          backdrop.classList.remove('open');
        }

        if (cmdTrigger) {
          cmdTrigger.addEventListener('click', openPalette);
        }

        if (backdrop) {
          backdrop.addEventListener('click', (e) => {
            if (e.target === backdrop) closePalette();
          });
        }

        if (cmdInput) {
          cmdInput.addEventListener('input', () => {
            const q = cmdInput.value.toLowerCase().trim();
            filteredItems = !q
              ? skillsIndex.slice(0, 12)
              : skillsIndex.filter(s =>
                  s.title.toLowerCase().includes(q) ||
                  s.description.toLowerCase().includes(q) ||
                  s.category.toLowerCase().includes(q) ||
                  (s.platforms || []).some(p => p.toLowerCase().includes(q))
                ).slice(0, 12);
            selectedIdx = 0;
            renderCmdResults();
          });

          cmdInput.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowDown') {
              e.preventDefault();
              if (filteredItems.length) {
                selectedIdx = (selectedIdx + 1) % filteredItems.length;
                renderCmdResults();
              }
            } else if (e.key === 'ArrowUp') {
              e.preventDefault();
              if (filteredItems.length) {
                selectedIdx = (selectedIdx - 1 + filteredItems.length) % filteredItems.length;
                renderCmdResults();
              }
            } else if (e.key === 'Enter') {
              e.preventDefault();
              if (filteredItems[selectedIdx]) {
                window.location.href = filteredItems[selectedIdx].id + '.html';
              }
            } else if (e.key === 'Escape') {
              e.preventDefault();
              closePalette();
            }
          });
        }

        window.addEventListener('keydown', (e) => {
          if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
            e.preventDefault();
            if (backdrop && backdrop.classList.contains('open')) {
              closePalette();
            } else {
              openPalette();
            }
            return;
          }
          if (e.key === 'Escape' && backdrop && backdrop.classList.contains('open')) {
            closePalette();
            return;
          }
          if (e.key === '/') {
            const activeTag = document.activeElement ? document.activeElement.tagName.toLowerCase() : '';
            if (activeTag !== 'input' && activeTag !== 'textarea' && !(document.activeElement && document.activeElement.isContentEditable)) {
              e.preventDefault();
              if (searchInput) {
                searchInput.focus();
              } else {
                openPalette();
              }
            }
          }
        });

        // Hero Constellation Geometric Canvas (Matrix Emerald & Cobalt)
        const canvas = document.getElementById('constellation-canvas');
        if (canvas) {
          const ctx = canvas.getContext('2d');
          let width, height;

          function resize() {
            if (!canvas) return;
            width = canvas.width = canvas.offsetWidth || (canvas.parentElement ? canvas.parentElement.clientWidth : 360);
            height = canvas.height = canvas.offsetHeight || (canvas.parentElement ? canvas.parentElement.clientHeight : 360);
          }
          resize();

          const colorsDark = ['#2ea043', '#388bfd', '#3fb950', '#58a6ff'];
          const colorsLight = ['#1a7f37', '#0969da', '#2da44e', '#218bff'];
          const isDark = () => (document.documentElement.getAttribute('data-theme') || 'dark') !== 'light';

          const particleCount = 28;
          const particles = [];

          for (let i = 0; i < particleCount; i++) {
            particles.push({
              x: Math.random() * (width || 360),
              y: Math.random() * (height || 360),
              vx: (Math.random() - 0.5) * 0.28,
              vy: (Math.random() - 0.5) * 0.28,
              size: Math.random() * 4 + 2.5,
              colorIndex: i % colorsDark.length,
              angle: Math.random() * Math.PI * 2,
              va: (Math.random() - 0.5) * 0.01
            });
          }

          function drawNode(x, y, size, angle, color) {
            ctx.save();
            ctx.translate(x, y);
            ctx.rotate(angle);
            ctx.beginPath();
            ctx.rect(-size / 2, -size / 2, size, size);
            ctx.strokeStyle = color;
            ctx.lineWidth = 1.25;
            ctx.stroke();
            ctx.restore();
          }

          function render() {
            ctx.clearRect(0, 0, width, height);
            const currentColors = isDark() ? colorsDark : colorsLight;
            const lineAlpha = isDark() ? 0.2 : 0.16;

            for (let i = 0; i < particles.length; i++) {
              for (let j = i + 1; j < particles.length; j++) {
                const dx = particles[i].x - particles[j].x;
                const dy = particles[i].y - particles[j].y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                if (dist < 105) {
                  ctx.beginPath();
                  ctx.moveTo(particles[i].x, particles[i].y);
                  ctx.lineTo(particles[j].x, particles[j].y);
                  const strokeColor = isDark() ? 'rgba(56, 139, 253, ' : 'rgba(9, 105, 218, ';
                  ctx.strokeStyle = strokeColor + ((1 - dist / 105) * lineAlpha) + ')';
                  ctx.lineWidth = 0.75;
                  ctx.stroke();
                }
              }
            }

            for (const p of particles) {
              p.x += p.vx;
              p.y += p.vy;
              p.angle += p.va;
              if (p.x < 0) p.x = width;
              if (p.x > width) p.x = 0;
              if (p.y < 0) p.y = height;
              if (p.y > height) p.y = 0;

              drawNode(p.x, p.y, p.size, p.angle, currentColors[p.colorIndex]);
            }
            requestAnimationFrame(render);
          }

          render();
          window.addEventListener('resize', resize);
        }
      });
    })();
  `;
}

function getMetaTags(title, description, pathSuffix = '') {
  const url = `${SITE_URL}/${pathSuffix}`;
  return `
    <meta name="description" content="${escapeHtml(description)}">
    <meta property="og:title" content="${escapeHtml(title)}">
    <meta property="og:description" content="${escapeHtml(description)}">
    <meta property="og:url" content="${url}">
    <meta property="og:type" content="website">
    <meta name="twitter:card" content="summary_large_image">
  `;
}

function renderNav() {
  return `
    <nav aria-label="Primary">
        <div class="nav-content">
            <a href="/" class="logo">
                <span class="logo-glyph" aria-hidden="true"></span>
                <span>AGENT SKILLS</span>
            </a>
            <div class="nav-links">
                <button type="button" class="nav-search-btn" id="cmd-k-trigger" aria-label="Open quick search">
                    ${SVG_ICONS.search}
                    <span class="nav-search-text">Quick Search</span>
                    <span class="kbd-hint">&#8984;K</span>
                </button>
                <button type="button" class="theme-btn" onclick="toggleTheme()" id="theme-icon" aria-label="Toggle color theme">${SVG_ICONS.moon}</button>
                <a class="nav-github-link" href="https://github.com/dhruvanbhalara/skills" target="_blank" rel="noopener">GITHUB</a>
            </div>
        </div>
    </nav>
  `;
}

function renderGlobalOverlays() {
  return `
    <div id="cmd-palette-backdrop" class="cmd-palette-backdrop" role="dialog" aria-modal="true" aria-label="Quick skill search">
        <div class="cmd-palette">
            <div class="cmd-palette-header">
                ${SVG_ICONS.search}
                <input type="text" id="cmd-palette-input" placeholder="Search skills by name, platform, or category..." autocomplete="off">
                <span class="kbd-hint">ESC</span>
            </div>
            <div id="cmd-palette-results" class="cmd-palette-results"></div>
            <div class="cmd-palette-footer">
                <span>Navigate: &uarr; &darr;</span>
                <span>Open: Enter</span>
            </div>
        </div>
    </div>
    <div id="toast-notification" role="status" aria-live="polite"></div>
  `;
}

function generateIndexPage(skills, skillsIndexJson) {
  const title = "Agent Skills Library: Curated Intelligence for Coding Agents";
  const description = "Deterministic architectural guardrails, clean BLoC state trees, and automated CI/CD workflows for Dart, Flutter, and GitHub.";

  const flutterCount = skills.filter(s =>
    (s.platforms || []).some(p => p.toLowerCase() === 'flutter') ||
    (s.languages || []).some(l => l.toLowerCase() === 'flutter')
  ).length;

  const dartCount = skills.filter(s =>
    (s.platforms || []).some(p => p.toLowerCase() === 'dart') ||
    (s.languages || []).some(l => l.toLowerCase() === 'dart')
  ).length;

  const githubCount = skills.filter(s =>
    (s.platforms || []).some(p => p.toLowerCase() === 'github' || p.toLowerCase() === 'git') ||
    (s.category || '').toLowerCase().includes('github') ||
    s.id.startsWith('github') || s.id.startsWith('git')
  ).length;

  const categories = Array.from(
    new Set(skills.map(s => (s.category || 'general').toLowerCase()))
  ).sort();

  const featuredSkill =
    skills.find(s => s.id === 'flutter-bloc') ||
    skills.find(s => (s.category || '').toLowerCase() === 'architecture') ||
    skills[0];

  const featuredPreview = featuredSkill ? extractPreviewCode(featuredSkill.htmlContent) : '';

  return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${title}</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="${GOOGLE_FONTS_URL}" rel="stylesheet">
    ${getMetaTags(title, description)}
    <style>${getBaseStyles()}</style>
    <script>${getClientScript(skillsIndexJson)}</script>
</head>
<body>
    ${renderNav()}

    <header>
        <div class="hero-grid">
            <div class="hero-text">
                <div class="hero-badge">
                    <span class="hero-badge-dot" aria-hidden="true"></span>
                    <span>${skills.length} VERIFIED AGENT SKILLS</span>
                </div>
                <h1>Curated Intelligence for Coding Agents.</h1>
                <div class="subtitle">Deterministic architectural guardrails, clean BLoC state trees, and automated CI/CD workflows for Dart, Flutter, and GitHub.</div>
                <div class="install-box">
                    <div class="install-box-code">
                        <span class="install-box-prompt">$</span>
                        <span class="cmd-text">npx skills add dhruvanbhalara/skills</span>
                    </div>
                    <button type="button" class="copy-cli-primary" onclick="window.copyText('npx skills add dhruvanbhalara/skills', this, 'Copy CLI')">
                        ${SVG_ICONS.copy}
                        <span class="btn-label">Copy CLI</span>
                    </button>
                </div>
                <div class="agent-support-row">
                    <span class="agent-support-label">Compatible:</span>
                    <span class="agent-tag">Antigravity</span>
                    <span class="agent-tag">Cursor</span>
                    <span class="agent-tag">Claude Code</span>
                    <span class="agent-tag">GitHub Copilot</span>
                </div>
            </div>
            <div class="hero-visual">
                <canvas id="constellation-canvas" aria-hidden="true"></canvas>
                ${featuredSkill ? `
                <div class="featured-spec-card">
                    <div class="featured-spec-top">
                        <span class="featured-badge">FEATURED SPEC</span>
                        <span class="featured-spec-id">${escapeHtml(featuredSkill.id)}</span>
                    </div>
                    <h2>${escapeHtml(featuredSkill.title)}</h2>
                    <pre class="featured-spec-preview">${escapeHtml(featuredPreview)}</pre>
                    <div class="featured-spec-footer">
                        <span class="badge category">${escapeHtml(formatCategoryLabel(featuredSkill.category))}</span>
                        <a href="${featuredSkill.id}.html" class="inspect-link">
                            Inspect Spec ${SVG_ICONS.arrowRight}
                        </a>
                    </div>
                </div>
                ` : ''}
            </div>
        </div>
    </header>

    <div class="controls-wrapper">
        <div class="search-toolbar">
            <div class="search-container">
                <svg class="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <circle cx="11" cy="11" r="8"></circle>
                    <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                </svg>
                <input type="text" id="search-input" placeholder="Search ${skills.length} skills (e.g. 'bloc', 'testing', 'optimization')..." aria-label="Search skills">
                <span class="search-shortcut">&#8984;K /</span>
            </div>
            <div class="view-switcher" role="group" aria-label="Layout switcher">
                <button type="button" class="view-toggle-btn active" id="view-grid-btn" aria-label="Grid view">
                    ${SVG_ICONS.grid}
                    <span>Grid</span>
                </button>
                <button type="button" class="view-toggle-btn" id="view-list-btn" aria-label="List view">
                    ${SVG_ICONS.list}
                    <span>List</span>
                </button>
            </div>
        </div>

        <div class="filters-row">
            <div class="filter-container" role="group" aria-label="Filter by platform">
                <span class="filter-group-label">Platform:</span>
                <button type="button" class="filter-btn active" data-platform="all">
                    <span>All</span>
                    <span class="filter-count">(${skills.length})</span>
                </button>
                <button type="button" class="filter-btn" data-platform="flutter">
                    <span>Flutter</span>
                    <span class="filter-count">(${flutterCount})</span>
                </button>
                <button type="button" class="filter-btn" data-platform="dart">
                    <span>Dart</span>
                    <span class="filter-count">(${dartCount})</span>
                </button>
                <button type="button" class="filter-btn" data-platform="github">
                    <span>GitHub</span>
                    <span class="filter-count">(${githubCount})</span>
                </button>
            </div>

            <div class="category-container" role="group" aria-label="Filter by category">
                <span class="filter-group-label">Category:</span>
                <button type="button" class="category-chip active" data-category="all">All</button>
                ${categories.map(cat => `
                    <button type="button" class="category-chip" data-category="${escapeHtml(cat)}">${escapeHtml(formatCategoryLabel(cat))}</button>
                `).join('')}
            </div>
        </div>
    </div>

    <main>
        <div class="card-grid">
            ${skills.map((skill, idx) => {
              const platforms = skill.platforms || [];
              const indexLabel = `#${String(idx + 1).padStart(2, '0')}`;
              const cliCmd = `npx skills add dhruvanbhalara/skills --skill ${skill.id}`;
              return `
                <a href="${skill.id}.html" class="card"
                   data-title="${escapeHtml(skill.title)}"
                   data-desc="${escapeHtml(skill.description)}"
                   data-platforms="${escapeHtml([...(skill.platforms || []), ...(skill.languages || [])].join(','))}"
                   data-category="${escapeHtml(skill.category || '')}">
                    <div class="card-header">
                        <div class="card-meta-row">
                            <span class="card-index">${indexLabel}</span>
                            <div class="badges">
                                ${platforms.map(p => `<span class="badge ${getPlatformBadgeClass(p)}">${escapeHtml(p)}</span>`).join('')}
                                <span class="badge category">${escapeHtml(formatCategoryLabel(skill.category || 'general'))}</span>
                            </div>
                        </div>
                        <h3>${escapeHtml(skill.title)}</h3>
                    </div>
                    <p>${escapeHtml(skill.description)}</p>
                    <div class="card-footer">
                        <button type="button" class="card-copy-btn"
                                onclick="event.preventDefault(); event.stopPropagation(); window.copyText('${escapeHtml(cliCmd)}', this, 'Copy CLI');"
                                aria-label="Copy CLI command for ${escapeHtml(skill.title)}">
                            ${SVG_ICONS.copy}
                            <span class="btn-label">Copy CLI</span>
                        </button>
                        <span class="view-btn">
                            Inspect Spec ${SVG_ICONS.arrowRight}
                        </span>
                    </div>
                </a>
              `;
            }).join('')}
        </div>

        <div id="empty-state">
            <h4>No matching skills found</h4>
            <p>Try clearing your filters or searching for a different keyword.</p>
        </div>
    </main>

    <footer>
        <div>&copy; 2026 Agent Skills Library &middot; Cyber-Editorial Swiss Specification</div>
    </footer>
    ${renderGlobalOverlays()}
</body>
</html>
  `;
}

function generateSkillPage(skill, htmlContent, allSkills, skillsIndexJson) {
  const title = `${skill.title} | Agent Skills`;
  const tocItems = extractToc(htmlContent);
  const relatedSkills = getRelatedSkills(skill, allSkills, 3);

  const cliCmd = `npx skills add dhruvanbhalara/skills --skill ${skill.id}`;
  const antigravityCmd = `<RULE[${skill.id}]>Load skill: ${SITE_URL}/${skill.id}.html</RULE>`;
  const cursorCmd = `@skills/${skill.id}`;
  const claudeCmd = `/skill add ${skill.id}`;

  return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${escapeHtml(title)}</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="${GOOGLE_FONTS_URL}" rel="stylesheet">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/highlight.js/11.9.0/styles/github-dark.min.css">
    ${getMetaTags(title, skill.description, `${skill.id}.html`)}
    <style>${getBaseStyles()}</style>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/highlight.js/11.9.0/highlight.min.js"></script>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/highlight.js/11.9.0/languages/dart.min.js"></script>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/highlight.js/11.9.0/languages/yaml.min.js"></script>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/highlight.js/11.9.0/languages/bash.min.js"></script>
    <script>${getClientScript(skillsIndexJson)}</script>
</head>
<body>
    ${renderNav()}

    <main>
        <div class="skill-page-header">
            <div class="breadcrumb">
                <a href="/">Library</a>
                <span class="breadcrumb-sep">/</span>
                <span>${escapeHtml(formatCategoryLabel(skill.category || 'general'))}</span>
                <span class="breadcrumb-sep">/</span>
                <span>${escapeHtml(skill.title)}</span>
            </div>

            <div class="skill-title-block">
                <div class="badges" style="margin-bottom: 1rem;">
                    ${(skill.platforms || []).map(p => `<span class="badge ${getPlatformBadgeClass(p)}">${escapeHtml(p)}</span>`).join('')}
                    ${(skill.languages || []).map(l => `<span class="badge">${escapeHtml(l)}</span>`).join('')}
                    <span class="badge category">${escapeHtml(formatCategoryLabel(skill.category || 'general'))}</span>
                </div>
                <h1>${escapeHtml(skill.title)}</h1>
                <p class="skill-lead">${escapeHtml(skill.description)}</p>
            </div>

            <div class="agent-exporter">
                <div class="agent-tabs" role="tablist" aria-label="Agent installation format">
                    <button type="button" class="agent-tab active" role="tab" aria-selected="true" data-cmd="${escapeHtml(cliCmd)}">CLI (npx)</button>
                    <button type="button" class="agent-tab" role="tab" aria-selected="false" data-cmd="${escapeHtml(antigravityCmd)}">Antigravity</button>
                    <button type="button" class="agent-tab" role="tab" aria-selected="false" data-cmd="${escapeHtml(cursorCmd)}">Cursor</button>
                    <button type="button" class="agent-tab" role="tab" aria-selected="false" data-cmd="${escapeHtml(claudeCmd)}">Claude Code</button>
                </div>
                <div class="install-box">
                    <div class="install-box-code">
                        <span class="install-box-prompt">$</span>
                        <span class="cmd-text" id="agent-cmd-text">${escapeHtml(cliCmd)}</span>
                    </div>
                    <button type="button" class="copy-cli-primary" id="agent-copy-btn" data-cmd="${escapeHtml(cliCmd)}">
                        ${SVG_ICONS.copy}
                        <span class="btn-label">Copy</span>
                    </button>
                </div>
            </div>
        </div>

        <section class="article-section">
            <div class="skill-layout ${tocItems.length ? '' : 'no-toc'}">
                <article class="markdown-body">
                    ${htmlContent}
                </article>
                ${tocItems.length ? `
                <aside class="toc-sidebar" aria-label="Table of contents">
                    <div class="toc-title">On This Page</div>
                    <ul class="toc-list">
                        ${tocItems.map(item => `
                            <li>
                                <a href="#${escapeHtml(item.id)}" class="toc-link ${item.level === 3 ? 'toc-h3' : ''}">${escapeHtml(item.text)}</a>
                            </li>
                        `).join('')}
                    </ul>
                </aside>
                ` : ''}
            </div>
        </section>

        ${relatedSkills.length ? `
        <section class="related-section" aria-label="Related skills">
            <h2 class="related-heading">Related Skills</h2>
            <div class="related-grid">
                ${relatedSkills.map(rel => `
                    <a href="${rel.id}.html" class="related-card">
                        <div class="badges">
                            ${(rel.platforms || []).map(p => `<span class="badge ${getPlatformBadgeClass(p)}">${escapeHtml(p)}</span>`).join('')}
                            <span class="badge category">${escapeHtml(formatCategoryLabel(rel.category || 'general'))}</span>
                        </div>
                        <h3>${escapeHtml(rel.title)}</h3>
                        <p>${escapeHtml(rel.description)}</p>
                    </a>
                `).join('')}
            </div>
        </section>
        ` : ''}

        <div style="margin-top: 3rem; padding-top: 1.5rem;">
            <a href="/" class="back-link">
                ${SVG_ICONS.arrowLeft}
                Back to Library
            </a>
        </div>
    </main>

    <footer>
        <div>&copy; 2026 Agent Skills Library &middot; Cyber-Editorial Swiss Specification</div>
    </footer>
    ${renderGlobalOverlays()}
</body>
</html>
  `;
}

async function walkDir(dir, fileList = []) {
  const files = await fs.readdir(dir, { withFileTypes: true });
  for (const file of files) {
    const filePath = path.join(dir, file.name);
    if (file.isDirectory()) {
      await walkDir(filePath, fileList);
    } else if (file.name === 'SKILL.md') {
      fileList.push(filePath);
    }
  }
  return fileList;
}

async function build() {
  try {
    await fs.ensureDir(OUTPUT_DIR);
    await fs.emptyDir(OUTPUT_DIR);

    const skills = [];
    const skillFiles = await walkDir(SKILLS_DIR);

    for (const skillPath of skillFiles) {
      const folderName = path.basename(path.dirname(skillPath));

      let frontmatter = {};
      const fullContent = await fs.readFile(skillPath, 'utf8');
      const fmMatch = fullContent.match(/^---\n([\s\S]*?)\n---/);
      if (fmMatch) frontmatter = yaml.parse(fmMatch[1]);

      const cleanContent = fullContent.replace(/^---\n[\s\S]*?\n---/, '');
      const htmlContent = md.render(cleanContent);

      const metadata = frontmatter.metadata || {};
      let platforms = [];
      if (metadata.platforms) {
        platforms = metadata.platforms.split(',').map(p => p.trim());
      }

      let languages = [];
      if (metadata.languages) {
        languages = metadata.languages.split(',').map(l => l.trim());
      }

      skills.push({
        id: folderName,
        name: frontmatter.name || folderName,
        title: toTitleCase(frontmatter.name || folderName),
        description: frontmatter.description || '',
        platforms: platforms.length > 0 ? platforms : ['flutter'],
        languages: languages.length > 0 ? languages : ['dart'],
        category: metadata.category || 'general',
        htmlContent
      });
    }

    const sortedSkills = skills.sort((a, b) => a.title.localeCompare(b.title));
    const searchIndex = sortedSkills.map(s => ({
      id: s.id,
      title: s.title,
      description: s.description,
      platforms: s.platforms,
      category: s.category
    }));
    const skillsIndexJson = JSON.stringify(searchIndex).replace(/<\/script/gi, '<\\/script');

    for (const skillData of sortedSkills) {
      await fs.writeFile(
        path.join(OUTPUT_DIR, `${skillData.id}.html`),
        generateSkillPage(skillData, skillData.htmlContent, sortedSkills, skillsIndexJson)
      );
    }

    // Generate Index
    await fs.writeFile(path.join(OUTPUT_DIR, 'index.html'), generateIndexPage(sortedSkills, skillsIndexJson));

    // Generate Sitemap
    const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
    <url><loc>${SITE_URL}/</loc></url>
    ${sortedSkills.map(s => `<url><loc>${SITE_URL}/${s.id}.html</loc></url>`).join('\n    ')}
</urlset>`;
    await fs.writeFile(path.join(OUTPUT_DIR, 'sitemap.xml'), sitemap);

    // Generate search.json
    await fs.writeJson(path.join(OUTPUT_DIR, 'search.json'), searchIndex);

    console.log(`✅ Build successful! Generated ${sortedSkills.length} skill pages.`);
  } catch (err) {
    console.error('❌ Build failed:', err);
    process.exitCode = 1;
  }
}

build();
