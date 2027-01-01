import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { getRepoRoot } from './lib/frontmatter.mjs';
import { buildIndexData } from './generate-index.mjs';

export const INSTALL_OPTIONS = [
  {
    id: 'skills-sh',
    label: 'skills.sh (Recommended)',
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

export const CLI_MODULES = [
  {
    id: 'lint',
    label: 'Static A11y & CSS Lint',
    cmd: 'npx github:Kaivian/ui-ux-agent-skills lint ./src --strict',
    detail: 'Catches clickable divs, missing alt text, heading skips, 100vh, raw hexes, and outline suppression.',
  },
  {
    id: 'contrast',
    label: 'WCAG & APCA Contrast',
    cmd: 'npx github:Kaivian/ui-ux-agent-skills contrast ./src/tokens.css',
    detail: 'Evaluates light-dark() and oklch() custom property pairs across Light & Dark themes.',
  },
  {
    id: 'tokens',
    label: 'OKLCH Token Scaffold',
    cmd: 'npx github:Kaivian/ui-ux-agent-skills tokens --brand-hue 225 --format all',
    detail: 'Generates WCAG AA-verified CSS, Tailwind v4 @theme, and W3C DTCG JSON packs.',
  },
  {
    id: 'mcp',
    label: 'Local Stdio MCP Server',
    cmd: 'npx github:Kaivian/ui-ux-agent-skills mcp',
    detail: 'Exposes uiux_list_skills, uiux_get_skill, uiux_lint_ui, uiux_check_contrast, and uiux_generate_tokens.',
  },
];

export const MCP_TOOLS = [
  {
    name: 'uiux_list_skills',
    summary: 'List all 12 bundled UI/UX agent skills, categories, triggers, and reference guides.',
    requestJson: JSON.stringify(
      {
        jsonrpc: '2.0',
        id: 1,
        method: 'tools/call',
        params: { name: 'uiux_list_skills', arguments: { category: 'accessibility' } },
      },
      null,
      2,
    ),
    responsePreview: 'Returned 1 skill (a11y-wcag-audit) · trigger /a11y-wcag-audit · 1 reference guide',
  },
  {
    name: 'uiux_get_skill',
    summary: 'Read a skill SKILL.md or deep reference markdown guide on demand via slug.',
    requestJson: JSON.stringify(
      {
        jsonrpc: '2.0',
        id: 2,
        method: 'tools/call',
        params: { name: 'uiux_get_skill', arguments: { skill: 'ui-design-system', reference: 'tokens-and-scales.md' } },
      },
      null,
      2,
    ),
    responsePreview: 'Loaded skills/ui-design-system/references/tokens-and-scales.md (progressive disclosure)',
  },
  {
    name: 'uiux_lint_ui',
    summary: 'Lint HTML, JSX, TSX, Vue, Svelte, Astro, or CSS for a11y, emoji, 100vh, raw hex, and outline traps.',
    requestJson: JSON.stringify(
      {
        jsonrpc: '2.0',
        id: 3,
        method: 'tools/call',
        params: { name: 'uiux_lint_ui', arguments: { path: 'scripts/site/style.css' } },
      },
      null,
      2,
    ),
    responsePreview: 'Scanned 1 file: 0 error(s), 0 warning(s) — zero hardcoded hexes or outline suppressions',
  },
  {
    name: 'uiux_check_contrast',
    summary: 'Measure WCAG 2.2 AA and APCA Lc contrast ratios across Light and Dark custom properties.',
    requestJson: JSON.stringify(
      {
        jsonrpc: '2.0',
        id: 4,
        method: 'tools/call',
        params: { name: 'uiux_check_contrast', arguments: { path: 'scripts/site/style.css' } },
      },
      null,
      2,
    ),
    responsePreview: 'Summary: 32/32 semantic & inverse pairs passed across Light & Dark themes',
  },
  {
    name: 'uiux_generate_tokens',
    summary: 'Generate WCAG-verified OKLCH color tokens in CSS light-dark(), Tailwind v4 @theme, and W3C DTCG JSON.',
    requestJson: JSON.stringify(
      {
        jsonrpc: '2.0',
        id: 5,
        method: 'tools/call',
        params: { name: 'uiux_generate_tokens', arguments: { brandHue: 225, brandChroma: 0.16, format: 'all' } },
      },
      null,
      2,
    ),
    responsePreview: 'Generated Light/Dark OKLCH CSS + Tailwind v4 + W3C DTCG token pack',
  },
];

const EVAL_FIXTURE_META = [
  {
    file: '01-dark-contrast-fail.css',
    skill: 'ui-design-system',
    rule: 'contrast (--fg-secondary, --border-control)',
    defect: 'Dark mode secondary text and border controls fall below WCAG AA 4.5:1 / 3.0:1 thresholds.',
  },
  {
    file: '02-clickable-div-and-emoji.html',
    skill: 'a11y-wcag-audit',
    rule: 'no-clickable-div, no-ui-emoji, img-require-alt',
    defect: 'Clickable div without keyboard semantics, missing image alt text, and emoji icons in UI.',
  },
  {
    file: '03-suppressed-outline.css',
    skill: 'a11y-wcag-audit',
    rule: 'prefer-dvh-over-vh, no-hardcoded-hex, no-transition-all, no-outline-suppression',
    defect: 'Suppressed focus outline without replacement ring, raw hex literals, 100vh, and transition: all.',
  },
  {
    file: '04-heading-skip-and-button.html',
    skill: 'a11y-wcag-audit',
    rule: 'heading-order, button-require-type',
    defect: 'Skipped heading hierarchy (h1 directly to h3) and implicit button type attribute.',
  },
  {
    file: '05-sticky-focus-obscured.html',
    skill: 'navigation-ia-search',
    rule: 'no-outline-suppression, fixed header scroll-padding',
    defect: 'Fixed sticky header obscures focused elements without scroll-padding offset (WCAG 2.4.11).',
  },
  {
    file: '06-rtl-overflow-320.html',
    skill: 'responsive-layout-craft',
    rule: 'prefer-dvh-over-vh, physical padding-left in RTL',
    defect: 'Physical CSS padding-left breaks RTL mirroring and causes horizontal overflow at 320px.',
  },
  {
    file: '07-streaming-scroll-hijack.html',
    skill: 'ai-interface-patterns',
    rule: 'button-require-type, token-level aria-live spam',
    defect: 'Unthrottled aria-live="polite" placed directly on streaming token container.',
  },
  {
    file: '08-vietnamese-diacritic-clip.html',
    skill: 'ux-writing-i18n',
    rule: 'no-hardcoded-hex, tight line-height clipping',
    defect: 'Line-height: 1 paired with overflow: hidden clips stacked Vietnamese diacritics.',
  },
  {
    file: '09-table-selection-unscoped.html',
    skill: 'data-table-design',
    rule: 'no-clickable-div, missing caption & header scope',
    defect: 'Data table lacks caption and <th scope> semantics while relying on clickable divs.',
  },
  {
    file: '10-form-validation-anti-pattern.html',
    skill: 'forms-and-flows',
    rule: 'button-require-type, onpaste block & missing label',
    defect: 'Blocks password/OTP pasting via onpaste="return false" and omits explicit <label>.',
  },
];

function readManifestSnippet(rootDir, relPath) {
  const full = path.join(rootDir, relPath);
  if (!fs.existsSync(full)) return '';
  return fs.readFileSync(full, 'utf8').replace(/\r\n/g, '\n').trim();
}

function buildPluginsList(rootDir) {
  return [
    {
      id: 'claude-code',
      name: 'Claude Code',
      manifestPath: '.claude-plugin/plugin.json',
      skillsPath: 'skills/*/SKILL.md',
      installCmd: '/plugin marketplace add Kaivian/ui-ux-agent-skills\n/plugin install ui-ux-agent-skills@ui-ux-agent-skills',
      capabilities: ['12 Skills', '13 Slash Commands', '4 Subagents', 'PostToolUse Guard Hook', 'Stdio MCP (.mcp.json)'],
      manifestSnippet: readManifestSnippet(rootDir, '.claude-plugin/plugin.json'),
    },
    {
      id: 'cursor',
      name: 'Cursor',
      manifestPath: '.cursor-plugin/plugin.json',
      skillsPath: 'skills/*/SKILL.md',
      installCmd: 'npx github:Kaivian/ui-ux-agent-skills install --agent cursor',
      capabilities: ['12 Skills', '2 Auto-Glob .mdc Rules', '13 Commands', '4 Subagents', 'Stdio MCP (.mcp.json)'],
      manifestSnippet: readManifestSnippet(rootDir, '.cursor-plugin/plugin.json'),
    },
    {
      id: 'antigravity',
      name: 'Google Antigravity',
      manifestPath: 'plugin.json',
      skillsPath: 'skills/*/SKILL.md',
      installCmd: 'npx github:Kaivian/ui-ux-agent-skills install --agent antigravity --scope user',
      capabilities: ['12 Skills', 'rules/AGENTS.md', '4 Subagents', 'Opt-in PreToolUse Hook', 'mcp_config.json'],
      manifestSnippet: readManifestSnippet(rootDir, 'plugin.json'),
    },
    {
      id: 'openai-codex',
      name: 'OpenAI Codex',
      manifestPath: '.codex-plugin/plugin.json',
      skillsPath: '.agents/skills/*/SKILL.md',
      installCmd: 'npx github:Kaivian/ui-ux-agent-skills install --agent codex',
      capabilities: ['Marketplace Discovery', '.agents/skills Progressive Load', 'Root AGENTS.md'],
      manifestSnippet: readManifestSnippet(rootDir, '.codex-plugin/plugin.json'),
    },
    {
      id: 'gemini-cli',
      name: 'Gemini CLI',
      manifestPath: 'gemini-extension.json',
      skillsPath: 'skills/*/SKILL.md',
      installCmd: 'gemini extensions install https://github.com/Kaivian/ui-ux-agent-skills',
      capabilities: ['Native Extension Manifest', 'GEMINI.md Context', '13 Generated .toml Commands'],
      manifestSnippet: readManifestSnippet(rootDir, 'gemini-extension.json'),
    },
    {
      id: 'github-copilot',
      name: 'GitHub Copilot',
      manifestPath: '.github/instructions/ui-ux-agent-skills.instructions.md',
      skillsPath: '.github/skills/*/SKILL.md',
      installCmd: 'npx github:Kaivian/ui-ux-agent-skills install --agent copilot',
      capabilities: ['Generated .instructions.md', '13 .prompt.md Prompts', '4 .agent.md Profiles'],
      manifestSnippet: JSON.stringify(
        {
          adapter: 'github-copilot',
          generatedBy: 'scripts/lib/adapters.mjs',
          targets: ['.github/skills/*', '.github/prompts/*.prompt.md', '.github/agents/*.agent.md'],
        },
        null,
        2,
      ),
    },
    {
      id: 'windsurf',
      name: 'Windsurf',
      manifestPath: '.windsurf/rules/ui-ux-agent-skills.md',
      skillsPath: '.windsurf/skills/*/SKILL.md',
      installCmd: 'npx github:Kaivian/ui-ux-agent-skills install --agent windsurf',
      capabilities: ['.windsurf/rules/ui-ux-agent-skills.md', '13 Generated Workflows'],
      manifestSnippet: JSON.stringify(
        {
          adapter: 'windsurf',
          generatedBy: 'scripts/lib/adapters.mjs',
          targets: ['.windsurf/skills/*', '.windsurf/rules/*', '.windsurf/workflows/*.md'],
        },
        null,
        2,
      ),
    },
    {
      id: 'skills-sh',
      name: 'skills.sh Standard',
      manifestPath: 'skills-index.json',
      skillsPath: 'skills/*/SKILL.md',
      installCmd: 'npx skills add Kaivian/ui-ux-agent-skills',
      capabilities: ['agentskills.io Index Schema', 'Zero-Dependency CLI v2', 'Progressive Disclosure'],
      manifestSnippet: JSON.stringify(
        {
          schema: 'https://agentskills.io/schemas/skills-index-v1.json',
          command: 'npx skills add Kaivian/ui-ux-agent-skills',
          totalSkills: 12,
          totalCommands: 13,
          totalAgents: 4,
        },
        null,
        2,
      ),
    },
  ];
}

export function syncSiteData(rootDir = getRepoRoot(import.meta.url)) {
  const indexData = buildIndexData(rootDir);
  const siteUrl = indexData.homepage || 'https://kaivian.github.io/ui-ux-agent-skills/';
  const repoUrl = (indexData.repository || 'https://github.com/Kaivian/ui-ux-agent-skills').replace(/\.git$/, '');

  const payload = {
    indexData,
    installOptions: INSTALL_OPTIONS,
    cliModules: CLI_MODULES,
    plugins: buildPluginsList(rootDir),
    mcpTools: MCP_TOOLS,
    mcpConfigSnippet: readManifestSnippet(rootDir, 'mcp_config.json'),
    hookConfig: {
      antigravitySnippet: readManifestSnippet(rootDir, 'hooks.json'),
      claudeSnippet: readManifestSnippet(rootDir, path.join('hooks', 'hooks.json')),
      scriptPath: 'scripts/hooks/ui-ux-guard.mjs',
    },
    evalFixtures: EVAL_FIXTURE_META.filter((item) =>
      fs.existsSync(path.join(rootDir, 'evals', 'fixtures', item.file)),
    ),
    siteUrl,
    repoUrl,
  };

  const outDir = path.join(rootDir, 'website', 'src', 'generated');
  fs.mkdirSync(outDir, { recursive: true });
  const outPath = path.join(outDir, 'site-data.json');
  const nextJson = `${JSON.stringify(payload, null, 2)}\n`;
  if (!fs.existsSync(outPath) || fs.readFileSync(outPath, 'utf8') !== nextJson) {
    fs.writeFileSync(outPath, nextJson, 'utf8');
  }
  return { outPath, payload };
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href
) {
  const { outPath, payload } = syncSiteData();
  console.log(
    `Synced ${payload.indexData.skills.length} skills, ${payload.plugins.length} plugins & ${payload.evalFixtures.length} eval fixtures to ${outPath}`,
  );
}
