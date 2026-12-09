import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { getRepoRoot, readJson } from './lib/frontmatter.mjs';
import { buildIndexData } from './generate-index.mjs';

import { escapeHtml, renderPage } from './site/catalog.mjs';
import { studySvg } from './site/studies.mjs';

export function buildSite(rootDir = getRepoRoot(import.meta.url)) {
  const outDir = path.join(rootDir, 'site-dist');
  fs.mkdirSync(outDir, { recursive: true });

  const indexData = buildIndexData(rootDir);
  const claudeMarketplace = readJson(
    path.join(rootDir, '.claude-plugin', 'marketplace.json'),
  );
  const siteUrl = indexData.homepage || 'https://kaivian.github.io/ui-ux-agent-skills/';
  const repoUrl = (indexData.repository || 'https://github.com/Kaivian/ui-ux-agent-skills').replace(/\.git$/, '');
  for (const asset of ['anatomy.svg', 'style.css', 'catalog.js']) {
    fs.copyFileSync(path.join(rootDir, 'scripts', 'site', asset), path.join(outDir, asset));
  }
  const studiesDir = path.join(outDir, 'studies');
  fs.mkdirSync(studiesDir, { recursive: true });
  for (const { category } of indexData.skills) {
    fs.writeFileSync(path.join(studiesDir, `${category}.svg`), studySvg(category));
  }
  fs.cpSync(path.join(rootDir, 'assets', 'fonts'), path.join(outDir, 'fonts'), {
    recursive: true,
  });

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
      cmd: 'npx github:Kaivian/ui-ux-agent-skills install --agent cursor',
    },
    {
      id: 'codex',
      label: 'OpenAI Codex',
      cmd: 'npx github:Kaivian/ui-ux-agent-skills install --agent codex',
    },
    {
      id: 'antigravity',
      label: 'Antigravity',
      cmd: 'npx github:Kaivian/ui-ux-agent-skills install --agent antigravity --scope user',
    },
    {
      id: 'gemini',
      label: 'Gemini CLI',
      cmd: 'gemini extensions install https://github.com/Kaivian/ui-ux-agent-skills',
    },
    { id: 'copilot', label: 'GitHub Copilot', cmd: 'npx github:Kaivian/ui-ux-agent-skills install --agent copilot' },
    { id: 'windsurf', label: 'Windsurf', cmd: 'npx github:Kaivian/ui-ux-agent-skills install --agent windsurf' },
    {
      id: 'all',
      label: 'All Agents (NPX)',
      cmd: 'npx github:Kaivian/ui-ux-agent-skills install --agent all',
    },
  ];

  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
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
  <script>
    try {
      const preference = localStorage.getItem('ui-theme');
      if (preference === 'light' || preference === 'dark') {
        document.documentElement.dataset.theme = preference;
      }
    } catch { /* System colors apply when storage is unavailable. */ }
  </script>
  <link rel="preload" href="./fonts/space-grotesk-latin.woff2" as="font" type="font/woff2" crossorigin />
  <link rel="preload" href="./fonts/ibm-plex-mono-regular.woff2" as="font" type="font/woff2" crossorigin />
  <link rel="stylesheet" href="./style.css" />
  <script src="./catalog.js" defer></script>
</head>
<body>
  ${renderPage(indexData, installTabs, repoUrl)}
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
