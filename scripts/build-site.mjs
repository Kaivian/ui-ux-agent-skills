import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { getRepoRoot, readJson, parseFrontmatter } from './lib/frontmatter.mjs';
import { catalogOrder, escapeHtml, renderPage, renderSkillPage } from './site/catalog.mjs';
import { renderMarkdownToHtml } from './lib/markdown.mjs';
import { studySvg } from './site/studies.mjs';
import { INSTALL_OPTIONS, syncSiteData } from './sync-site-data.mjs';

function newestMtimeMs(targetPath) {
  if (!fs.existsSync(targetPath)) return 0;
  const stat = fs.statSync(targetPath);
  if (stat.isFile()) return stat.mtimeMs;
  let newest = stat.mtimeMs;
  for (const entry of fs.readdirSync(targetPath, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name === 'dist') continue;
    const childMtime = newestMtimeMs(path.join(targetPath, entry.name));
    if (childMtime > newest) newest = childMtime;
  }
  return newest;
}

function withBuildLock(lockDir, fn) {
  fs.mkdirSync(path.dirname(lockDir), { recursive: true });
  const sleepBuf = new Int32Array(new SharedArrayBuffer(4));
  let acquired = false;
  const startWait = Date.now();
  while (!acquired) {
    try {
      fs.mkdirSync(lockDir);
      acquired = true;
    } catch (err) {
      if (err.code !== 'EEXIST' || Date.now() - startWait > 60000) {
        break;
      }
      Atomics.wait(sleepBuf, 0, 0, 80);
    }
  }
  try {
    return fn();
  } finally {
    if (acquired) {
      fs.rmSync(lockDir, { recursive: true, force: true });
    }
  }
}

function ensureShowroomBundle(rootDir) {
  const websiteDir = path.join(rootDir, 'website');
  const viteBin = path.join(websiteDir, 'node_modules', 'vite', 'bin', 'vite.js');
  if (!fs.existsSync(viteBin)) {
    return false;
  }

  const distEntry = path.join(websiteDir, 'dist', 'assets', 'showroom.js');
  const distMtime = fs.existsSync(distEntry) ? fs.statSync(distEntry).mtimeMs : 0;
  const srcMtime = Math.max(
    newestMtimeMs(path.join(websiteDir, 'src')),
    newestMtimeMs(path.join(websiteDir, 'vite.config.ts')),
    newestMtimeMs(path.join(websiteDir, 'package.json')),
  );
  const isBuildStale = process.env.FORCE_VITE_BUILD === '1' || distMtime === 0 || srcMtime > distMtime;

  if (isBuildStale) {
    execFileSync(process.execPath, [viteBin, 'build'], {
      cwd: websiteDir,
      stdio: 'inherit',
    });
  }

  return fs.existsSync(distEntry);
}

const THEME_INIT_SCRIPT = `<script>
    try {
      const preference = localStorage.getItem('ui-theme');
      const meta = document.querySelector('meta[name="color-scheme"]');
      if (preference === 'light' || preference === 'dark') {
        document.documentElement.dataset.theme = preference;
        if (meta) meta.setAttribute('content', preference);
      } else if (meta) {
        meta.setAttribute('content', 'light dark');
      }
    } catch { /* System colors apply when storage is unavailable. */ }
  </script>`;

export function buildSite(rootDir = getRepoRoot(import.meta.url), options = {}) {
  const outDir = options.outDir ? path.resolve(options.outDir) : path.join(rootDir, 'site-dist');
  const lockDir = path.join(rootDir, '.tmp', 'site-build.lock');
  return withBuildLock(lockDir, () => {
    fs.mkdirSync(outDir, { recursive: true });

    const { payload } = syncSiteData(rootDir);
    const { indexData, siteUrl, repoUrl } = payload;
    const claudeMarketplace = readJson(
      path.join(rootDir, '.claude-plugin', 'marketplace.json'),
    );

    const hasShowroomBundle = ensureShowroomBundle(rootDir);
    const outAssetsDir = path.join(outDir, 'assets');
    fs.rmSync(outAssetsDir, { recursive: true, force: true });
    if (hasShowroomBundle) {
      fs.cpSync(path.join(rootDir, 'website', 'dist', 'assets'), outAssetsDir, {
        recursive: true,
      });
    }

  for (const asset of ['style.css', 'catalog.js']) {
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

  // Repo logo plus raster fallbacks for browsers without SVG favicon support.
  for (const iconFile of ['logo.svg', 'favicon.ico', 'favicon-32.png', 'apple-touch-icon.png', 'icon-512.png']) {
    fs.copyFileSync(path.join(rootDir, 'assets', iconFile), path.join(outDir, iconFile));
  }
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

  const skillUrls = indexData.skills
    .map(
      (s) => `  <url>
    <loc>${escapeHtml(siteUrl)}skills/${escapeHtml(s.id)}.html</loc>
    <changefreq>weekly</changefreq>
    <priority>0.85</priority>
  </url>`,
    )
    .join('\n');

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
${skillUrls}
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
    programmingLanguage: ['Markdown', 'CSS', 'TypeScript', 'JavaScript'],
    license: 'https://opensource.org/licenses/MIT',
    version: indexData.version,
    author: {
      '@type': 'Person',
      name: 'Kaivian',
      url: 'https://github.com/Kaivian',
    },
    keywords: indexData.keywords.join(', '),
  };

  const entryScript = hasShowroomBundle
    ? '<script type="module" src="./assets/showroom.js"></script>'
    : '<script src="./catalog.js" defer></script>';

  const platformCount = indexData.supportedAgents.filter((id) => id !== 'skills-sh').length;
  const siteTitle = `${indexData.displayName} — ${indexData.skills.length} Skills, ${indexData.commands.length} Commands, ${indexData.agents.length} Agents`;
  const siteDescription = `${indexData.skills.length} specialized UI/UX skills, ${indexData.commands.length} slash commands, and ${indexData.agents.length} specialist agents across ${platformCount}+ coding platforms including Claude Code, Cursor, OpenAI Codex, Antigravity, Gemini CLI, Copilot, and Windsurf.`;

  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
  <title>${escapeHtml(siteTitle)}</title>
  <meta name="description" content="${escapeHtml(siteDescription)}" />
  <meta name="keywords" content="${escapeHtml(indexData.keywords.join(', '))}" />
  <meta name="color-scheme" content="light dark" />
  ${THEME_INIT_SCRIPT}
  <link rel="canonical" href="${escapeHtml(siteUrl)}" />
  <link rel="icon" href="./favicon.ico" sizes="32x32" />
  <link rel="icon" type="image/svg+xml" href="./logo.svg" />
  <link rel="apple-touch-icon" href="./apple-touch-icon.png" />

  <meta property="og:type" content="website" />
  <meta property="og:title" content="${escapeHtml(siteTitle)}" />
  <meta property="og:description" content="${escapeHtml(siteDescription)}" />
  <meta property="og:url" content="${escapeHtml(siteUrl)}" />
  <meta property="og:image" content="${escapeHtml(siteUrl)}icon-512.png" />
  <meta name="twitter:card" content="summary" />
  <meta name="twitter:title" content="${escapeHtml(siteTitle)}" />
  <meta name="twitter:description" content="${escapeHtml(siteDescription)}" />

  <script type="application/ld+json">${JSON.stringify(structuredData)}</script>
  <link rel="preload" href="./fonts/space-grotesk-latin.woff2" as="font" type="font/woff2" crossorigin />
  <link rel="preload" href="./fonts/ibm-plex-mono-regular.woff2" as="font" type="font/woff2" crossorigin />
  <link rel="stylesheet" href="./style.css" />
  ${entryScript}
</head>
<body>
  <div id="showroom-root">
  ${renderPage(indexData, INSTALL_OPTIONS, repoUrl)}
  </div>
</body>
</html>
`;

  fs.writeFileSync(path.join(outDir, 'index.html'), html, 'utf8');

  const orderedSkills = [...indexData.skills].sort(
    (a, b) => catalogOrder.indexOf(a.category) - catalogOrder.indexOf(b.category),
  );
  const skillsOutDir = path.join(outDir, 'skills');
  fs.mkdirSync(skillsOutDir, { recursive: true });
  orderedSkills.forEach((skill, idx) => {
    const rawSkill = fs.readFileSync(path.join(rootDir, skill.path), 'utf8');
    const { body } = parseFrontmatter(rawSkill);
    const refMap = new Map(
      skill.references.map((refPath) => {
        const base = path.basename(refPath, '.md');
        return [base, `ref-${base}`];
      }),
    );
    const rewriteSkillHref = (href) => {
      if (href.startsWith('./references/')) {
        const fileName = href.slice('./references/'.length).split('#')[0].replace(/\.md$/, '');
        return `#${refMap.get(fileName) || fileName}`;
      }
      if (href.startsWith('./scripts/')) {
        return `${repoUrl}/blob/main/skills/${skill.id}/${href.slice(2)}`;
      }
      return href;
    };
    const skillHtml = renderMarkdownToHtml(body, { rewriteHref: rewriteSkillHref });
    const referenceSections = skill.references.map((refPath) => {
      const refRaw = fs.readFileSync(path.join(rootDir, refPath), 'utf8');
      const base = path.basename(refPath, '.md');
      const title = base.replaceAll('-', ' ');
      const rewriteRefHref = (href) => {
        if (href.startsWith('../scripts/')) {
          return `${repoUrl}/blob/main/skills/${skill.id}/${href.slice(3)}`;
        }
        if (href.startsWith('./')) {
          const targetBase = href.slice(2).split('#')[0].replace(/\.md$/, '');
          if (refMap.has(targetBase)) return `#${refMap.get(targetBase)}`;
        }
        return href;
      };
      return {
        path: refPath,
        anchorId: `ref-${base}`,
        title,
        html: renderMarkdownToHtml(refRaw, { rewriteHref: rewriteRefHref, headingOffset: 2 }),
      };
    });

    const neighbors = {
      prev: idx > 0 ? orderedSkills[idx - 1] : null,
      next: idx < orderedSkills.length - 1 ? orderedSkills[idx + 1] : null,
    };

    const detailHtml = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
  <title>${escapeHtml(skill.displayName)} — ${escapeHtml(indexData.displayName)}</title>
  <meta name="description" content="${escapeHtml(skill.description)}" />
  <meta name="color-scheme" content="light dark" />
  ${THEME_INIT_SCRIPT}
  <link rel="icon" href="../favicon.ico" sizes="32x32" />
  <link rel="icon" type="image/svg+xml" href="../logo.svg" />
  <link rel="apple-touch-icon" href="../apple-touch-icon.png" />
  <link rel="preload" href="../fonts/space-grotesk-latin.woff2" as="font" type="font/woff2" crossorigin />
  <link rel="preload" href="../fonts/ibm-plex-mono-regular.woff2" as="font" type="font/woff2" crossorigin />
  <link rel="stylesheet" href="../style.css" />
  <script src="../catalog.js" defer></script>
</head>
<body>
  ${renderSkillPage(indexData, skill, skillHtml, referenceSections, repoUrl, neighbors)}
</body>
</html>
`;
    fs.writeFileSync(path.join(skillsOutDir, `${skill.id}.html`), detailHtml, 'utf8');
  });

    return { outDir, indexData, hasShowroomBundle };
  });
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href
) {
  const { outDir, indexData, hasShowroomBundle } = buildSite();
  console.log(
    `Built static Marketplace site (${indexData.skills.length} skills, showroom=${hasShowroomBundle}) at ${outDir}`,
  );
}
