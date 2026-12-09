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

function renderCard(skill, source) {
  const e = escapeHtml;
  const search = [skill.name, skill.displayName, skill.description, skill.summary, ...skill.tags, ...skill.references].join(' ');
  const referenceLabel = `${skill.references.length} reference ${skill.references.length === 1 ? 'guide' : 'guides'}`;
  return `<div class="skill-slot" data-category="${e(skill.category)}" data-search="${e(search.toLowerCase())}">
    <article class="skill-card">
      <div class="skill-card__top">
        <span class="skill-icon">${icon(skill.category)}</span>
        <code class="skill-trigger">${e(skill.trigger)}</code>
      </div>
      <div class="skill-card__body">
        <h3><a href="${source}/${e(skill.path)}">${e(skill.displayName)}${icon('arrow')}</a></h3>
        <p>${e(skill.summary)}</p>
      </div>
      <ul class="tag-list" aria-label="Topics">${skill.tags.slice(0, 3).map(tag => `<li>${e(tag)}</li>`).join('')}</ul>
      <details class="skill-details">
        <summary><span>${referenceLabel}</span>${icon('chevron', 'chevron')}</summary>
        <ul>${skill.references.map(ref => {
          const title = ref.split('/').pop().replace(/\.md$/, '').replaceAll('-', ' ');
          return `<li><a href="${source}/${e(ref)}">${e(title)}${icon('external')}</a></li>`;
        }).join('')}</ul>
      </details>
    </article>
  </div>`;
}

const agentLabels = {
  'claude-code': 'Claude Code',
  cursor: 'Cursor',
  'openai-codex': 'OpenAI Codex',
  antigravity: 'Antigravity',
  'gemini-cli': 'Gemini CLI',
  'github-copilot': 'GitHub Copilot',
  windsurf: 'Windsurf',
  'skills-sh': 'skills.sh',
};

export function renderPage(index, installOptions, repository) {
  const e = escapeHtml;
  const repo = e(repository);
  const source = repo + '/blob/main';
  const skillPath = (id) => `${source}/${e(index.skills.find(skill => skill.id === id)?.path || '')}`;
  return `<a class="skip-link" href="#main">Skip to content</a>
  <header class="site-header">
    <div class="shell header-inner">
      <a class="brand" href="./" aria-label="${e(index.displayName)} home">
        <img src="./logo.svg" width="40" height="40" alt="" />
        <span class="brand-name">UI/UX <span>Agent Skills</span></span>
      </a>
      <nav class="desktop-nav" aria-label="Primary">
        <a href="#skills">Skills</a>
        <a href="#workflow">System</a>
        <a href="#install">Install</a>
        <a href="#commands">Commands</a>
      </nav>
      <div class="header-actions">
        <div class="theme-control" hidden>
          <span class="sr-only" id="theme-choice-label">Appearance</span>
          <select id="theme-choice" aria-label="Appearance" hidden>
            <option value="system">System</option>
            <option value="light">Light</option>
            <option value="dark">Dark</option>
          </select>
        </div>
        <a class="header-repo" href="${repo}">GitHub${icon('external')}</a>
        <details class="mobile-nav">
          <summary>${icon('menu')}<span>Menu</span></summary>
          <nav aria-label="Mobile navigation">
            <a href="#skills">Skills${icon('arrow')}</a>
            <a href="#workflow">System${icon('arrow')}</a>
            <a href="#install">Install${icon('arrow')}</a>
            <a href="#commands">Commands${icon('arrow')}</a>
            <a href="${repo}">GitHub repository${icon('external')}</a>
          </nav>
        </details>
      </div>
    </div>
  </header>

  <main id="main">
    <section class="hero shell" aria-labelledby="hero-title">
      <div class="hero-copy">
        <p class="release-line"><span class="release-dot" aria-hidden="true"></span>Version ${e(index.version)}<span aria-hidden="true">/</span>${e(index.license)} licensed</p>
        <h1 id="hero-title">Your agent can code.<span>Now teach it to design.</span></h1>
        <p class="hero-intro">Six practical skills for semantic tokens, resilient components, accessible interactions, fluid layouts, purposeful motion, and sharper UX audits.</p>
        <div class="hero-actions">
          <a class="button button--primary" href="#install">Install the toolkit${icon('arrow')}</a>
          <a class="text-link" href="#skills">Explore the six skills${icon('arrow')}</a>
        </div>
      </div>
      <figure class="hero-figure">
        <div class="figure-bar"><span>design-system.html</span><span class="figure-status"><span aria-hidden="true"></span>Agent ready</span></div>
        <img src="./anatomy.svg" width="640" height="480" alt="Exploded component diagram connecting design tokens, responsive layout, and a verified interface." />
        <figcaption><span>Design decisions, made executable.</span>${icon('layers')}</figcaption>
      </figure>
    </section>

    <div class="shell metrics-wrap">
      <dl class="metrics" aria-label="Toolkit at a glance">
        <div><dt>Focused skills</dt><dd>${String(index.skills.length).padStart(2, '0')}</dd></div>
        <div><dt>Supported runtimes</dt><dd>${String(index.supportedAgents.length).padStart(2, '0')}</dd></div>
        <div><dt>Component states</dt><dd>09</dd></div>
        <div><dt>Runtime dependencies</dt><dd>00</dd></div>
      </dl>
    </div>

    <section class="workflow-section" id="workflow" aria-labelledby="workflow-title">
      <div class="shell section">
        <div class="section-heading section-heading--inverse">
          <h2 id="workflow-title">From vague taste to<br>verifiable craft.</h2>
          <p>Give your agent a shared language for every design decision, then a concrete way to check the result.</p>
        </div>
        <div class="workflow-grid">
          <article class="workflow-step">
            <span class="workflow-icon">${icon('design-system')}</span>
            <h3>Define the system</h3>
            <p>Pair semantic color roles, fluid type, spacing, and theme behavior before styling a single component.</p>
            <a href="${skillPath('ui-design-system')}">Explore design systems${icon('arrow')}</a>
          </article>
          <article class="workflow-step">
            <span class="workflow-icon">${icon('components')}</span>
            <h3>Compose every state</h3>
            <p>Build clear ownership, concentric geometry, keyboard paths, and feedback into the component contract.</p>
            <a href="${skillPath('ui-component-architecture')}">Explore components${icon('arrow')}</a>
          </article>
          <article class="workflow-step">
            <span class="workflow-icon">${icon('ux-audit')}</span>
            <h3>Verify the outcome</h3>
            <p>Audit accessibility, responsive behavior, motion, and usability in the rendered interface—not just the code.</p>
            <a href="${skillPath('a11y-wcag-audit')}">Explore accessibility${icon('arrow')}</a>
          </article>
        </div>
      </div>
    </section>

    <section class="shell section skills-section" id="skills" aria-labelledby="skills-title">
      <div class="section-heading">
        <p class="section-label">The skill library</p>
        <h2 id="skills-title">Small skills.<br>Higher standards.</h2>
        <p>Each skill stays focused on one discipline, with deep references available exactly when your agent needs them.</p>
      </div>
      <div class="filter-panel" data-enhance hidden>
        <div class="field search-field">
          <label for="skill-search">Search the library</label>
          <div class="search-control">${icon('search')}<input type="search" id="skill-search" placeholder="Try “contrast” or “grid”" autocomplete="off" /></div>
        </div>
        <div class="field">
          <label for="category-filter" id="category-filter-label">Discipline</label>
          <select id="category-filter">
            <option value="">All disciplines</option>
            ${index.skills.map(skill => `<option value="${e(skill.category)}">${e(skill.displayName)}</option>`).join('')}
          </select>
        </div>
        <p class="results-count" id="count" role="status" aria-live="polite">${index.skills.length} skills</p>
      </div>
      <div class="skill-grid">${index.skills.map(skill => renderCard(skill, source)).join('\n')}</div>
      <div class="empty-state" id="empty" hidden>
        <span class="empty-icon">${icon('search')}</span>
        <h3>No skills match those filters.</h3>
        <p>Try a broader phrase or reset the library to see all six disciplines.</p>
        <button class="button" id="reset" type="button">${icon('reset')}Reset filters</button>
      </div>
      <noscript><p class="noscript-note">Search and filters need JavaScript. All skill links remain available above.</p></noscript>
    </section>

    <section class="install-section" id="install" aria-labelledby="install-title">
      <div class="shell section install-layout">
        <div class="install-copy">
          <h2 id="install-title">One command.<br>Your entire toolkit.</h2>
          <p>Install all six skills where you work. No runtime package, account, or external service is required by the toolkit itself.</p>
          <ul class="agent-cloud" aria-label="Supported agents">${index.supportedAgents.map(agent => `<li>${e(agentLabels[agent] || agent)}</li>`).join('')}</ul>
          <a class="text-link" href="${repo}#cross-agent-compatibility-matrix">Read the compatibility matrix${icon('external')}</a>
        </div>
        <div class="install-console">
          <div class="console-heading">
            <div><span class="console-kicker">Quick install</span><h3>Choose your agent</h3></div>
            ${icon('terminal')}
          </div>
          <div class="installer-field">
            <label for="installer" id="installer-label">Installation method</label>
            <select id="installer" disabled>${installOptions.map(option => `<option value="${e(option.id)}" data-command="${e(option.cmd)}">${e(option.label)}</option>`).join('')}</select>
          </div>
          <div class="code-panel">
            <pre id="install-cmd" tabindex="0"><code>${e(installOptions[0].cmd)}</code></pre>
            <button class="copy-button" id="copy" type="button" aria-label="Copy install command" hidden><span class="copy-icon">${icon('copy')}</span><span id="copy-label">Copy</span></button>
          </div>
          <p class="copy-status" id="copy-status" role="status" aria-live="polite"></p>
          <p class="console-note">Run in your project directory. Review the generated files before committing them.</p>
        </div>
      </div>
    </section>

    <section class="shell section resources-section" id="commands" aria-labelledby="resources-title">
      <div class="section-heading">
        <h2 id="resources-title">A complete review loop,<br>ready on demand.</h2>
        <p>Call a focused slash command or hand the problem to a specialist. Every workflow links directly to its source.</p>
      </div>
      <div class="resource-grid">
        <section class="resource-group" aria-labelledby="commands-title">
          <div class="resource-heading">${icon('command')}<h3 id="commands-title">Slash commands</h3><span>${index.commands.length}</span></div>
          <ul class="command-list">${index.commands.map(command => `<li><a href="${source}/${e(command.path)}"><div><code>${e(command.command)}</code><p>${e(command.description)}</p></div>${icon('arrow')}</a></li>`).join('')}</ul>
        </section>
        <section class="resource-group" aria-labelledby="agents-title">
          <div class="resource-heading">${icon('agent')}<h3 id="agents-title">Specialist agents</h3><span>${index.agents.length}</span></div>
          <ul class="agent-list">${index.agents.map(agent => `<li><a href="${source}/${e(agent.path)}"><div><strong>${e(agent.name)}</strong><p>${e(agent.description)}</p></div>${icon('arrow')}</a></li>`).join('')}</ul>
        </section>
      </div>
    </section>
  </main>

  <footer class="site-footer">
    <div class="shell footer-main">
      <div class="footer-brand"><img src="./logo.svg" width="48" height="48" alt="" /><div><strong>${e(index.displayName)}</strong><p>Built with the same six skills it ships.</p></div></div>
      <a class="button button--primary" href="${repo}">Star on GitHub${icon('external')}</a>
    </div>
    <div class="shell footer-bottom">
      <p>Designed and maintained by <a href="${e(index.author.url)}">${e(index.author.name)}</a>.</p>
      <nav aria-label="Resources"><a href="./skills-index.json">Skill index</a><a href="./marketplace.json">Marketplace JSON</a><a href="${repo}/blob/main/LICENSE">${e(index.license)} license</a><a href="#main">Back to top</a></nav>
    </div>
  </footer>`;
}
