const glyphs = {
  'design-system': '<circle cx="12" cy="12" r="8"/><path d="M12 4v16a8 8 0 0 0 0-16Z" fill="currentColor" stroke="none"/>',
  components: '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M3 9h18m-11 0v11"/>',
  layout: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16m0-10h12"/>',
  accessibility: '<circle cx="12" cy="5" r="2"/><path d="m4 9 8 2 8-2m-8 2v3m0 0-4 7m4-7 4 7"/>',
  motion: '<path d="m3 16 5-8m1 8 5-8m1 8 5-8"/>',
  'ux-audit': '<circle cx="10" cy="10" r="6"/><path d="m15 15 6 6m-14-11 2 2 4-4"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
  copy: '<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M15 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/>',
  book: '<path d="M3 4h5c2 0 3 1 4 2 1-1 2-2 4-2h5v14h-5c-2 0-3 1-4 2-1-1-2-2-4-2H3zM12 6v14"/>',
  terminal: '<path d="m4 6 6 6-6 6m9 0h7"/>',
  layers: '<path d="m3 8 9-5 9 5-9 5zm0 5 9 5 9-5m-18 5 9 5 9-5"/>',
  external: '<path d="M13 4h7v7m0-7L10 14m0-9H6a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-4"/>',
  arrow: '<path d="M4 12h16m-6-6 6 6-6 6"/>',
  chevron: '<path d="m6 9 6 6 6-6"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  alert: '<circle cx="12" cy="12" r="9"/><path d="M12 7v6m0 4h.01"/>',
  reset: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8m0-5v5h5"/>',
  command: '<path d="m8 9-3 3 3 3m8-6 3 3-3 3m-2-9-4 12"/>',
  agent: '<rect x="4" y="7" width="16" height="13" rx="3"/><path d="M12 3v4M8 12h.01M16 12h.01M9 16h6"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"/>',
};

export function icon(name, className = '') {
  return `<svg class="${className}" aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${glyphs[name] || glyphs.book}</svg>`;
}

export function escapeHtml(value) {
  return String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#39;');
}

const agentLabels = {
  'claude-code': 'Claude Code', cursor: 'Cursor', 'openai-codex': 'OpenAI Codex',
  antigravity: 'Antigravity', 'gemini-cli': 'Gemini CLI', 'github-copilot': 'GitHub Copilot',
  windsurf: 'Windsurf',
};

const catalogOrder = ['design-system', 'components', 'layout', 'data-views', 'accessibility', 'motion', 'ux-audit'];
const ordinal = value => String(value).padStart(2, '0');
const studyPath = skill => `./studies/${escapeHtml(skill.category)}.svg`;

function renderCard(skill, source) {
  const e = escapeHtml;
  const search = [skill.name, skill.displayName, skill.description, skill.summary, ...skill.tags, ...skill.references].join(' ');
  return `<div class="skill-slot" data-category="${e(skill.category)}" data-search="${e(search.toLowerCase())}">
    <article class="skill-card">
      <div class="card-plate plate" aria-hidden="true">
        <img src="${studyPath(skill)}" width="400" height="296" loading="lazy" alt="" />
      </div>
      <div class="card-body">
        <h3><a class="skill-link" href="${source}/${e(skill.path)}"><span>${e(skill.displayName)}</span>${icon('external')}</a></h3>
        <p>${e(skill.summary)}</p>
        <code class="skill-trigger">${e(skill.trigger)}</code>
      </div>
      <details class="skill-details">
        <summary><span>${icon('book')}${skill.references.length} reference ${skill.references.length === 1 ? 'guide' : 'guides'}</span>${icon('chevron', 'chevron')}</summary>
        <p class="skill-topics">Topics · ${skill.tags.map(e).join(', ')}</p>
        <ul>${skill.references.map(ref => {
          const title = ref.split('/').pop().replace(/\.md$/, '').replaceAll('-', ' ');
          return `<li><a href="${source}/${e(ref)}">${e(title)}${icon('external')}</a></li>`;
        }).join('')}</ul>
      </details>
    </article>
  </div>`;
}

function renderAtlas(skills, source) {
  const first = skills[0];
  return `<figure class="hero-figure" aria-label="Skill atlas">
    <div class="atlas-stage">
      <div class="atlas-bar"><span>${icon('layers')}Skill atlas</span><span id="atlas-count">01 / ${ordinal(skills.length)}</span></div>
      <img id="atlas-image" src="${studyPath(first)}" width="400" height="296" alt="" fetchpriority="high" />
      <span class="registration reg-start" aria-hidden="true"></span><span class="registration reg-end" aria-hidden="true"></span>
    </div>
    <figcaption>
      <a id="atlas-link" href="${source}/${escapeHtml(first.path)}"><span id="atlas-title">${escapeHtml(first.displayName)}</span>${icon('external')}</a>
      <div class="atlas-controls" hidden>
        <button type="button" id="atlas-prev" aria-label="Previous skill">${icon('arrow', 'reverse')}</button>
        <button type="button" id="atlas-next" aria-label="Next skill">${icon('arrow')}</button>
      </div>
      <span class="sr-only" id="atlas-status" role="status"></span>
    </figcaption>
  </figure>`;
}

function renderInstall(options, repo) {
  const e = escapeHtml;
  return `<section class="install-section" id="install" aria-labelledby="install-title">
    <div class="shell section install-layout">
      <div class="install-copy">
        <h2 id="install-title">Install the toolkit.</h2>
        <p>Choose your coding agent to get its install command. The universal installer can detect supported agents in your project.</p>
        <a class="text-link" href="${repo}#cross-agent-compatibility-matrix">Agent compatibility${icon('external')}</a>
      </div>
      <div class="install-console">
        <div class="console-heading"><span>${icon('terminal')}Quick install</span><span class="window-marks" aria-hidden="true"><i></i><i></i><i></i></span></div>
        <div class="console-body">
          <div class="installer-field">
            <label for="installer" id="installer-label">Installation method</label>
            <select id="installer" disabled>${options.map(option => `<option value="${e(option.id)}" data-command="${e(option.cmd)}">${e(option.label)}</option>`).join('')}</select>
          </div>
          <div class="code-panel">
            <pre id="install-cmd" tabindex="0"><code>${e(options[0].cmd)}</code></pre>
            <button class="copy-button" id="copy" type="button" aria-label="Copy install command" hidden>${icon('copy')}<span id="copy-label">Copy</span></button>
          </div>
          <p class="copy-status" id="copy-status" role="status"></p>
          <noscript><details><summary>Commands for each agent</summary>${options.slice(1).map(option => `<p>${e(option.label)}</p><pre><code>${e(option.cmd)}</code></pre>`).join('')}</details></noscript>
        </div>
      </div>
    </div>
  </section>`;
}

function renderResources(title, id, glyph, items, source) {
  return `<section class="resource-group" aria-labelledby="${id}">
    <div class="resource-heading">${icon(glyph)}<h3 id="${id}">${title}</h3><span>${ordinal(items.length)}</span></div>
    <ul>${items.map(item => `<li><a href="${source}/${escapeHtml(item.path)}">
      <div><code>${escapeHtml(item.command || item.name)}</code><p>${escapeHtml(item.description)}</p></div>${icon('external')}
    </a></li>`).join('')}</ul>
  </section>`;
}

export function renderPage(index, installOptions, repository) {
  const e = escapeHtml;
  const repo = e(repository);
  const source = repo + '/blob/main';
  const skills = [...index.skills].sort((a, b) => catalogOrder.indexOf(a.category) - catalogOrder.indexOf(b.category));
  const nav = '<a href="#skills">Skill library</a><a href="#workflow">Workflow</a><a href="#install">Install</a><a href="#commands">Reference</a>';
  const agents = index.supportedAgents.filter(id => id !== 'skills-sh');
  return `<a class="skip-link" href="#main">Skip to content</a>
  <header class="site-header">
    <div class="shell header-inner">
      <a class="brand" href="./" aria-label="${e(index.displayName)} home"><img src="./logo.svg" width="34" height="34" alt="" /><span>UI/UX Agent Skills</span></a>
      <nav class="desktop-nav" aria-label="Primary">${nav}</nav>
      <div class="header-actions">
        <div class="theme-control" hidden>
          <span class="sr-only" id="theme-choice-label">Appearance</span>
          <select id="theme-choice" aria-label="Appearance" hidden><option value="system">System</option><option value="light">Light</option><option value="dark">Dark</option></select>
        </div>
        <a class="header-repo" href="${repo}">GitHub${icon('external')}</a>
        <details class="mobile-nav">
          <summary aria-label="Navigation menu">${icon('menu')}</summary>
          <nav aria-label="Mobile navigation">${nav}<a href="${repo}">GitHub repository${icon('external')}</a></nav>
        </details>
      </div>
    </div>
  </header>
  <main id="main">
    <section class="shell hero" aria-labelledby="hero-title">
      <div class="hero-copy">
        <p class="release-line"><span class="release-dot" aria-hidden="true"></span>Open-source toolkit<span class="version">v${e(index.version)}</span></p>
        <h1 id="hero-title">Design skills<br><em>for AI agents.</em></h1>
        <p class="hero-intro">Build responsive layouts, design data tables, and review accessibility and user flows with your coding agent.</p>
        <div class="hero-actions">
          <a class="button button--primary" href="#skills">Explore skills${icon('arrow')}</a>
          <a class="button button--secondary" href="#install">${icon('terminal')}Install toolkit</a>
        </div>
      </div>
      ${renderAtlas(skills, source)}
    </section>
    <div class="compat-strip"><div class="shell compat-inner">
      <p>Works with</p><ul aria-label="Supported coding agents">${agents.map(id => `<li>${e(agentLabels[id] || id)}</li>`).join('')}</ul>
    </div></div>

    <section class="shell section skills-section" id="skills" aria-labelledby="skills-title">
      <div class="section-heading"><h2 id="skills-title">Skill library<span class="section-count" aria-hidden="true">${ordinal(skills.length)}</span></h2>
        <p>Browse by discipline or search for a topic inside a skill.</p></div>
      <div class="filter-panel" hidden>
        <div class="field"><label class="sr-only" for="skill-search">Search skills</label>
          <div class="search-control">${icon('search')}<input type="search" id="skill-search" placeholder="Search skills, topics, or references…" autocomplete="off" /></div></div>
        <div class="field"><label class="sr-only" for="category-filter" id="category-filter-label">Discipline</label>
          <select id="category-filter"><option value="">All disciplines</option>${index.skills.map(skill => `<option value="${e(skill.category)}">${e(skill.displayName)}</option>`).join('')}</select></div>
        <span id="count" class="sr-only" role="status">${skills.length} skills</span>
      </div>
      <div class="skill-grid">${skills.map(skill => renderCard(skill, source)).join('')}</div>
      <div class="empty-state" id="empty" hidden>${icon('search')}<h3>No matching skills</h3>
        <p>Try a broader search or clear your filters.</p><button class="button button--secondary" id="reset" type="button">${icon('reset')}Clear filters</button></div>
    </section>

    <section id="workflow" class="workflow-section" aria-labelledby="workflow-title"><div class="shell section workflow-layout">
      <div class="workflow-intro"><h2 id="workflow-title">A skill in practice.</h2>
        <p>Take a settings panel from its first design decision through keyboard review. Give your agent one task at a time.</p></div>
      <ol class="workflow-steps">
        <li><h3>Set the visual rules</h3><p>Define a color role for each surface, label, and action in both themes.</p><a href="${source}/commands/design-system.md"><code>/design-system</code>${icon('arrow')}</a></li>
        <li><h3>Build the settings form</h3><p>Compose fields, validation messages, and a save button with pending and success states.</p><a href="${source}/commands/compose-component.md"><code>/compose-component</code>${icon('arrow')}</a></li>
        <li><h3>Test the keyboard path</h3><p>Tab through the panel. Check where focus lands after a save or a validation error.</p><a href="${source}/commands/a11y-check.md"><code>/a11y-check</code>${icon('arrow')}</a></li>
      </ol>
    </div></section>

    ${renderInstall(installOptions, repo)}

    <section class="shell section" id="commands" aria-labelledby="resources-title">
      <div class="section-heading"><h2 id="resources-title">Command reference</h2><p>Open a command or specialist profile to read its instructions on GitHub.</p></div>
      <div class="resource-grid">${renderResources('Slash commands', 'commands-title', 'command', index.commands, source)}
        ${renderResources('Specialist agents', 'agents-title', 'agent', index.agents, source)}</div>
    </section>
  </main>
  <footer class="site-footer"><div class="shell footer-inner">
    <div><a class="brand" href="./"><img src="./logo.svg" width="34" height="34" alt="" />UI/UX Agent Skills</a>
      <p>Maintained by <a href="${e(index.author.url)}">${e(index.author.name)}</a></p></div>
    <nav aria-label="Project resources"><a href="./skills-index.json">Skill index</a><a href="./marketplace.json">Marketplace JSON</a><a href="${repo}/blob/main/LICENSE">${e(index.license)} license</a><a href="#main">Back to top${icon('arrow', 'up')}</a></nav>
  </div></footer>`;
}
