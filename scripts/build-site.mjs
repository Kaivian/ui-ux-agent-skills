import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { getRepoRoot, readJson } from './lib/frontmatter.mjs';
import { buildIndexData } from './generate-index.mjs';

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function renderSkillCards(skills) {
  return skills
    .map((skill) => {
      const tagsHtml = skill.tags
        .map((tag) => `<span class="tag">#${escapeHtml(tag)}</span>`)
        .join('');
      const refsText =
        skill.references.length > 0
          ? `${skill.references.length} reference doc${skill.references.length > 1 ? 's' : ''}`
          : 'Standalone';

      return `<article class="skill-card" data-category="${escapeHtml(skill.category)}" data-search="${escapeHtml(`${skill.name} ${skill.description} ${skill.tags.join(' ')}`.toLowerCase())}">
        <div class="skill-card-head">
          <span class="category-pill">${escapeHtml(skill.category)}</span>
          <code class="trigger-badge">${escapeHtml(skill.trigger)}</code>
        </div>
        <h3>${escapeHtml(skill.name)}</h3>
        <p>${escapeHtml(skill.description)}</p>
        <div class="tag-row">${tagsHtml}</div>
        <div class="skill-card-foot">
          <span>${escapeHtml(refsText)}</span>
          <a href="https://github.com/Kaivian/ui-ux-agent-skills/blob/main/${escapeHtml(skill.path)}" target="_blank" rel="noopener noreferrer">View SKILL.md &rarr;</a>
        </div>
      </article>`;
    })
    .join('\n');
}

export function buildSite(rootDir = getRepoRoot(import.meta.url)) {
  const outDir = path.join(rootDir, 'site-dist');
  fs.mkdirSync(outDir, { recursive: true });

  const indexData = buildIndexData(rootDir);
  const claudeMarketplace = readJson(
    path.join(rootDir, '.claude-plugin', 'marketplace.json'),
  );
  const siteUrl = indexData.homepage || 'https://kaivian.github.io/ui-ux-agent-skills/';
  const repoUrl = indexData.repository || 'https://github.com/Kaivian/ui-ux-agent-skills';

  fs.copyFileSync(
    path.join(rootDir, 'assets', 'logo.svg'),
    path.join(outDir, 'logo.svg'),
  );
  fs.writeFileSync(
    path.join(outDir, 'skills-index.json'),
    `${JSON.stringify(indexData, null, 2)}\n`,
    'utf8',
  );
  fs.writeFileSync(
    path.join(outDir, 'marketplace.json'),
    `${JSON.stringify(claudeMarketplace, null, 2)}\n`,
    'utf8',
  );

  const robotsTxt = `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}sitemap.xml\n`;
  fs.writeFileSync(path.join(outDir, 'robots.txt'), robotsTxt, 'utf8');

  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${escapeHtml(siteUrl)}</loc>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
  </url>
  <url>
    <loc>${escapeHtml(siteUrl)}skills-index.json</loc>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>
</urlset>
`;
  fs.writeFileSync(path.join(outDir, 'sitemap.xml'), sitemapXml, 'utf8');

  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareSourceCode',
    name: indexData.displayName,
    description: indexData.description,
    url: siteUrl,
    codeRepository: repoUrl,
    programmingLanguage: ['Markdown', 'CSS', 'JavaScript'],
    license: 'https://opensource.org/licenses/MIT',
    version: indexData.version,
    author: {
      '@type': 'Person',
      name: 'Kaivian',
      url: 'https://github.com/Kaivian',
    },
    keywords: indexData.keywords.join(', '),
  };

  const installTabs = [
    {
      id: 'skills-sh',
      label: 'skills.sh (Universal)',
      cmd: 'npx skills add Kaivian/ui-ux-agent-skills',
    },
    {
      id: 'claude',
      label: 'Claude Code',
      cmd: '/plugin marketplace add Kaivian/ui-ux-agent-skills\n/plugin install ui-ux-agent-skills@ui-ux-agent-skills',
    },
    {
      id: 'cursor',
      label: 'Cursor',
      cmd: 'npx ui-ux-agent-skills install --agent cursor',
    },
    {
      id: 'codex',
      label: 'OpenAI Codex',
      cmd: 'npx ui-ux-agent-skills install --agent codex',
    },
    {
      id: 'antigravity',
      label: 'Antigravity',
      cmd: 'npx ui-ux-agent-skills install --agent antigravity --scope user',
    },
    {
      id: 'gemini',
      label: 'Gemini CLI',
      cmd: 'gemini extensions install https://github.com/Kaivian/ui-ux-agent-skills',
    },
    {
      id: 'all',
      label: 'All Agents (NPX)',
      cmd: 'npx ui-ux-agent-skills install --agent all',
    },
  ];

  const categories = [...new Set(indexData.skills.map((s) => s.category))];

  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escapeHtml(indexData.displayName)} — Cross-Agent UI/UX Skills &amp; Plugin Marketplace</title>
  <meta name="description" content="${escapeHtml(indexData.description)}" />
  <meta name="keywords" content="${escapeHtml(indexData.keywords.join(', '))}" />
  <link rel="canonical" href="${escapeHtml(siteUrl)}" />
  <link rel="icon" type="image/svg+xml" href="./logo.svg" />

  <meta property="og:type" content="website" />
  <meta property="og:title" content="${escapeHtml(indexData.displayName)} — Universal UI/UX Agent Plugin" />
  <meta property="og:description" content="${escapeHtml(indexData.description)}" />
  <meta property="og:url" content="${escapeHtml(siteUrl)}" />
  <meta property="og:image" content="${escapeHtml(siteUrl)}logo.svg" />
  <meta name="twitter:card" content="summary" />
  <meta name="twitter:title" content="${escapeHtml(indexData.displayName)}" />
  <meta name="twitter:description" content="${escapeHtml(indexData.description)}" />

  <script type="application/ld+json">${JSON.stringify(structuredData)}</script>

  <style>
    :root {
      color-scheme: light dark;
      --bg-canvas: oklch(0.985 0.004 250);
      --bg-surface: oklch(1 0 0);
      --bg-subtle: oklch(0.955 0.008 250);
      --text-primary: oklch(0.18 0.02 255);
      --text-secondary: oklch(0.42 0.02 255);
      --border-subtle: oklch(0.89 0.01 250);
      --accent-primary: oklch(0.52 0.21 262);
      --accent-soft: oklch(0.94 0.04 262);
      --focus-ring: oklch(0.56 0.22 262);
      --radius-md: 0.625rem;
      --radius-lg: 0.875rem;
      --duration-fast: 150ms;
    }
    @media (prefers-color-scheme: dark) {
      :root {
        --bg-canvas: oklch(0.14 0.015 255);
        --bg-surface: oklch(0.18 0.018 255);
        --bg-subtle: oklch(0.24 0.02 255);
        --text-primary: oklch(0.96 0.005 250);
        --text-secondary: oklch(0.78 0.012 250);
        --border-subtle: oklch(0.29 0.02 255);
        --accent-primary: oklch(0.69 0.18 262);
        --accent-soft: oklch(0.26 0.06 262);
      }
    }
    @media (prefers-reduced-motion: reduce) {
      *, *::before, *::after { transition-duration: 0.01ms !important; animation-duration: 0.01ms !important; }
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: Inter, system-ui, -apple-system, Segoe UI, Roboto, sans-serif;
      background: var(--bg-canvas);
      color: var(--text-primary);
      line-height: 1.55;
    }
    a:focus-visible, button:focus-visible, input:focus-visible {
      outline: 2px solid var(--focus-ring);
      outline-offset: 2px;
    }
    .skip-link {
      position: absolute;
      inset-inline-start: 1rem;
      inset-block-start: -3rem;
      background: var(--accent-primary);
      color: #fff;
      padding: 0.5rem 0.875rem;
      border-radius: var(--radius-md);
      z-index: 50;
      text-decoration: none;
    }
    .skip-link:focus { inset-block-start: 1rem; }
    .container {
      width: min(72rem, 100% - 2rem);
      margin-inline: auto;
    }
    header {
      border-bottom: 1px solid var(--border-subtle);
      background: var(--bg-surface);
      padding-block: 1rem;
    }
    .nav-bar {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 1rem;
    }
    .brand {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      font-weight: 700;
      text-decoration: none;
      color: inherit;
    }
    .brand img { width: 36px; height: 36px; border-radius: 8px; }
    .nav-links { display: flex; flex-wrap: wrap; gap: 0.75rem; align-items: center; }
    .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-height: 44px;
      padding: 0.5rem 1rem;
      border-radius: var(--radius-md);
      border: 1px solid var(--border-subtle);
      background: var(--bg-surface);
      color: var(--text-primary);
      font-weight: 600;
      font-size: 0.9rem;
      text-decoration: none;
      cursor: pointer;
      transition: transform var(--duration-fast) ease, border-color var(--duration-fast) ease;
    }
    .btn:active { transform: scale(0.98); }
    .btn-primary {
      background: var(--accent-primary);
      border-color: var(--accent-primary);
      color: #fff;
    }
    main { padding-block: clamp(2rem, 5vw, 4rem); }
    .hero {
      max-width: 52rem;
      margin-block-end: 2.5rem;
    }
    .version-pill {
      display: inline-block;
      padding: 0.25rem 0.625rem;
      border-radius: 9999px;
      background: var(--accent-soft);
      color: var(--accent-primary);
      font-size: 0.8rem;
      font-weight: 600;
      margin-block-end: 0.75rem;
    }
    h1 {
      font-size: clamp(2rem, 4vw, 3rem);
      line-height: 1.15;
      letter-spacing: -0.025em;
      margin: 0 0 1rem;
    }
    .hero p { font-size: 1.05rem; color: var(--text-secondary); margin: 0 0 1.5rem; }
    .install-panel {
      background: var(--bg-surface);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-lg);
      padding: 1.25rem;
      margin-block-end: 3rem;
    }
    .tab-row {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
      margin-block-end: 1rem;
    }
    .tab-btn {
      min-height: 40px;
      padding: 0.375rem 0.75rem;
      border-radius: var(--radius-md);
      border: 1px solid var(--border-subtle);
      background: var(--bg-subtle);
      color: var(--text-primary);
      font-weight: 600;
      font-size: 0.85rem;
      cursor: pointer;
    }
    .tab-btn[aria-selected="true"] {
      background: var(--accent-primary);
      border-color: var(--accent-primary);
      color: #fff;
    }
    .code-row {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 0.75rem;
      background: var(--bg-canvas);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-md);
      padding: 0.875rem 1rem;
    }
    pre {
      margin: 0;
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 0.875rem;
      overflow-x: auto;
    }
    .controls {
      display: flex;
      flex-wrap: wrap;
      gap: 0.75rem;
      align-items: center;
      justify-content: space-between;
      margin-block-end: 1.5rem;
    }
    .search-input {
      min-height: 44px;
      min-width: min(100%, 20rem);
      padding: 0.5rem 0.875rem;
      border-radius: var(--radius-md);
      border: 1px solid var(--border-subtle);
      background: var(--bg-surface);
      color: var(--text-primary);
      font-size: 0.95rem;
    }
    .skills-grid {
      display: grid;
      gap: 1.25rem;
      grid-template-columns: repeat(auto-fit, minmax(min(100%, 20rem), 1fr));
    }
    .skill-card {
      display: grid;
      grid-template-rows: auto auto 1fr auto auto;
      gap: 0.75rem;
      background: var(--bg-surface);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-lg);
      padding: 1.25rem;
    }
    .skill-card[hidden] { display: none; }
    .skill-card-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.5rem;
    }
    .category-pill, .tag {
      display: inline-block;
      padding: 0.2rem 0.55rem;
      border-radius: 9999px;
      font-size: 0.75rem;
      font-weight: 600;
      background: var(--bg-subtle);
      color: var(--text-secondary);
    }
    .trigger-badge {
      font-size: 0.78rem;
      color: var(--accent-primary);
      font-weight: 600;
    }
    .skill-card h3 { margin: 0; font-size: 1.15rem; }
    .skill-card p { margin: 0; color: var(--text-secondary); font-size: 0.92rem; }
    .tag-row { display: flex; flex-wrap: wrap; gap: 0.4rem; }
    .skill-card-foot {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding-top: 0.5rem;
      border-top: 1px solid var(--border-subtle);
      font-size: 0.82rem;
      color: var(--text-secondary);
    }
    .skill-card-foot a { color: var(--accent-primary); font-weight: 600; text-decoration: none; }
    footer {
      border-top: 1px solid var(--border-subtle);
      padding-block: 2rem;
      color: var(--text-secondary);
      font-size: 0.9rem;
    }
  </style>
</head>
<body>
  <a class="skip-link" href="#main-content">Skip to main content</a>
  <header>
    <div class="container nav-bar">
      <a class="brand" href="./">
        <img src="./logo.svg" alt="UI/UX Agent Skills logo" width="36" height="36" />
        <span>${escapeHtml(indexData.displayName)}</span>
      </a>
      <nav class="nav-links" aria-label="Primary">
        <a class="btn" href="./skills-index.json">JSON Index</a>
        <a class="btn btn-primary" href="${escapeHtml(repoUrl)}" target="_blank" rel="noopener noreferrer">GitHub Repository</a>
      </nav>
    </div>
  </header>

  <main id="main-content" class="container">
    <section class="hero">
      <span class="version-pill">v${escapeHtml(indexData.version)} &middot; MIT &middot; ${indexData.skills.length} Skills &middot; ${indexData.agents.length} Subagents</span>
      <h1>Universal UI/UX Skills &amp; Plugin for AI Coding Agents</h1>
      <p>${escapeHtml(indexData.description)}</p>
    </section>

    <section class="install-panel" aria-labelledby="install-heading">
      <h2 id="install-heading" style="margin-top:0">Quick Install</h2>
      <div class="tab-row" role="tablist" aria-label="Agent install commands">
        ${installTabs
          .map(
            (tab, i) =>
              `<button type="button" class="tab-btn" role="tab" aria-selected="${i === 0 ? 'true' : 'false'}" data-cmd="${escapeHtml(tab.cmd)}">${escapeHtml(tab.label)}</button>`,
          )
          .join('\n        ')}
      </div>
      <div class="code-row">
        <pre id="install-cmd">${escapeHtml(installTabs[0].cmd)}</pre>
        <button type="button" class="btn" id="copy-btn">Copy</button>
      </div>
      <p id="copy-status" role="status" aria-live="polite" style="margin:0.5rem 0 0;font-size:0.85rem;color:var(--text-secondary)"></p>
    </section>

    <section aria-labelledby="catalog-heading">
      <div class="controls">
        <h2 id="catalog-heading" style="margin:0">Skills Catalog (${indexData.skills.length})</h2>
        <div style="display:flex;flex-wrap:wrap;gap:0.5rem;align-items:center">
          <label for="skill-search" class="skip-link">Search UI/UX skills</label>
          <input id="skill-search" class="search-input" type="search" placeholder="Search design systems, WCAG, motion..." />
          <select id="category-filter" class="search-input" style="min-width:10rem" aria-label="Filter by category">
            <option value="all">All categories</option>
            ${categories.map((cat) => `<option value="${escapeHtml(cat)}">${escapeHtml(cat)}</option>`).join('')}
          </select>
        </div>
      </div>
      <div class="skills-grid" id="skills-grid">
        ${renderSkillCards(indexData.skills)}
      </div>
    </section>
  </main>

  <footer>
    <div class="container">
      Built by <a href="https://github.com/Kaivian" style="color:inherit">Kaivian</a> &middot; Works with Claude Code, Cursor, OpenAI Codex, Google Antigravity, Gemini CLI, GitHub Copilot, Windsurf, and <code>skills.sh</code>.
    </div>
  </footer>

  <script>
    const tabs = document.querySelectorAll('.tab-btn');
    const cmdEl = document.getElementById('install-cmd');
    const copyBtn = document.getElementById('copy-btn');
    const copyStatus = document.getElementById('copy-status');
    tabs.forEach((btn) => {
      btn.addEventListener('click', () => {
        tabs.forEach((b) => b.setAttribute('aria-selected', 'false'));
        btn.setAttribute('aria-selected', 'true');
        cmdEl.textContent = btn.getAttribute('data-cmd') || '';
        copyStatus.textContent = '';
      });
    });
    copyBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(cmdEl.textContent || '');
        copyStatus.textContent = 'Copied install command to clipboard.';
      } catch {
        copyStatus.textContent = 'Copy manually from the code box above.';
      }
    });

    const searchInput = document.getElementById('skill-search');
    const catFilter = document.getElementById('category-filter');
    const cards = document.querySelectorAll('.skill-card');
    function filterSkills() {
      const q = (searchInput.value || '').trim().toLowerCase();
      const cat = catFilter.value;
      cards.forEach((card) => {
        const matchesCat = cat === 'all' || card.getAttribute('data-category') === cat;
        const matchesText = !q || (card.getAttribute('data-search') || '').includes(q);
        card.hidden = !(matchesCat && matchesText);
      });
    }
    searchInput.addEventListener('input', filterSkills);
    catFilter.addEventListener('change', filterSkills);
  </script>
</body>
</html>
`;

  fs.writeFileSync(path.join(outDir, 'index.html'), html, 'utf8');
  return { outDir, indexData };
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href
) {
  const { outDir, indexData } = buildSite();
  console.log(
    `Built static Marketplace site (${indexData.skills.length} skills) at ${outDir}`,
  );
}
