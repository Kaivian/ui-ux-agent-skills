<div align="center">
  <img src="./assets/logo.svg" alt="UI/UX Agent Skills logo" width="96" height="96" />
  <h1>UI/UX Agent Skills</h1>
  <p>
    <strong>Universal UI/UX Design Skills, Rules &amp; Plugin for AI Coding Agents</strong><br />
    Works out of the box with <strong>Claude Code</strong>, <strong>Cursor</strong>, <strong>OpenAI Codex</strong>, <strong>Google Antigravity</strong>, <strong>Gemini CLI</strong>, <strong>GitHub Copilot</strong>, <strong>Windsurf</strong> &amp; <code>skills.sh</code>.
  </p>

  <p>
    <a href="https://github.com/Kaivian/ui-ux-agent-skills/actions/workflows/ci.yml"><img src="https://github.com/Kaivian/ui-ux-agent-skills/actions/workflows/ci.yml/badge.svg" alt="CI" /></a>
    <a href="https://github.com/Kaivian/ui-ux-agent-skills/actions/workflows/pages.yml"><img src="https://github.com/Kaivian/ui-ux-agent-skills/actions/workflows/pages.yml/badge.svg" alt="Marketplace Site" /></a>
    <a href="https://github.com/Kaivian/ui-ux-agent-skills/releases"><img src="https://img.shields.io/github/v/release/Kaivian/ui-ux-agent-skills?include_prereleases&sort=semver" alt="Release" /></a>
    <a href="./LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue.svg" alt="MIT License" /></a>
    <a href="https://agentskills.io"><img src="https://img.shields.io/badge/standard-agentskills.io-6366f1.svg" alt="agentskills.io standard" /></a>
  </p>

  <p>
    <a href="https://kaivian.github.io/ui-ux-agent-skills/"><strong>Live Marketplace &amp; Docs</strong></a> &middot;
    <a href="#quick-install"><strong>Quick Install</strong></a> &middot;
    <a href="#skills-catalog"><strong>Skills Catalog</strong></a> &middot;
    <a href="#marketplace-publishing"><strong>Marketplace Guide</strong></a>
  </p>
</div>

---

## Why `ui-ux-agent-skills`?

AI coding assistants write functional components quickly—yet often default to raw hex colors, missing loading/empty/error states, broken keyboard focus rings, clickable `<div>` soup, and layout-thrashing animations.

**`ui-ux-agent-skills`** packages battle-tested **UI/UX design systems, WCAG 2.2 accessibility engineering, Nielsen UX heuristic audits, responsive CSS Grid/Container Query patterns, reduced-motion micro-interactions, and 9-state component architecture** into a single **zero-dependency, cross-agent plugin** following the open [`agentskills.io`](https://agentskills.io) standard.

---

## Quick Install

### Option 1: Universal `skills.sh` CLI (Recommended)

Auto-detects Claude Code, Cursor, OpenAI Codex, Antigravity, Gemini CLI, and more:

```bash
npx skills add Kaivian/ui-ux-agent-skills
```

### Option 2: Claude Code Plugin Marketplace

```text
/plugin marketplace add Kaivian/ui-ux-agent-skills
/plugin install ui-ux-agent-skills@ui-ux-agent-skills
```

### Option 3: Built-in zero-dependency CLI from GitHub

The commands below fetch the CLI from GitHub. A local checkout also works with `node /path/to/ui-ux-agent-skills/bin/cli.mjs install --agent claude` from the consuming project. The bare npm package name requires a published registry release.

```bash
# Install for all supported agents in the current workspace
npx github:Kaivian/ui-ux-agent-skills install --agent all

# Or target a specific agent
npx github:Kaivian/ui-ux-agent-skills install --agent cursor
npx github:Kaivian/ui-ux-agent-skills install --agent codex
npx github:Kaivian/ui-ux-agent-skills install --agent claude
npx github:Kaivian/ui-ux-agent-skills install --agent antigravity --scope user
npx github:Kaivian/ui-ux-agent-skills install --agent copilot
npx github:Kaivian/ui-ux-agent-skills install --agent windsurf
```

Run `install --dry-run` to preview destinations and differing files. The CLI checks for conflicts before copying. If a bundled file differs, it lists the path and exits with code 1. For an upgrade, review the differences and use `--force` with the intended agent to replace bundled files. Existing project-owned AGENTS.md and GEMINI.md take precedence. Use `doctor --agent claude --scope project` to compare installed files with this bundle. An explicit `--target` sets the root directory for the selected scope.

### Option 4: Gemini CLI Extension

```bash
gemini extensions install https://github.com/Kaivian/ui-ux-agent-skills
```

### Option 5: One-Line Shell Installers (No Clone Required)

With Node.js 20 or later these wrappers run the full CLI. On older systems they copy the skills directly. Use the CLI for plugin bundles, slash commands, conflict previews and installation diagnostics.

**macOS / Linux (Bash):**

```bash
curl -fsSL https://raw.githubusercontent.com/Kaivian/ui-ux-agent-skills/main/install.sh | bash
```

**Windows (PowerShell):**

```powershell
irm https://raw.githubusercontent.com/Kaivian/ui-ux-agent-skills/main/install.ps1 | iex
```

---

## Cross-Agent Compatibility Matrix

| Agent / Runtime | Native Manifest Included | Skills Path | Rules / Context | Subagents & Commands |
| :--- | :--- | :--- | :--- | :--- |
| **Claude Code** | `.claude-plugin/marketplace.json` & `plugin.json` | `skills/*/SKILL.md` | `AGENTS.md` | `agents/*.md`, `commands/*.md` |
| **Cursor** | `.cursor-plugin/marketplace.json` & `plugin.json` | `skills/*/SKILL.md` | `.cursor/rules/*.mdc` | `agents/*.md`, `commands/*.md` |
| **OpenAI Codex** | `.agents/plugins/marketplace.json` & `.codex-plugin/plugin.json` | `.agents/skills/*/SKILL.md` | `AGENTS.md` | Native progressive disclosure |
| **Google Antigravity** | `plugin.json` | `skills/*/SKILL.md` | `rules/AGENTS.md` | `agents/*.md` |
| **Gemini CLI** | `gemini-extension.json` | `skills/*/SKILL.md` | `GEMINI.md` | Context + skills |
| **GitHub Copilot** | `skills-index.json` + CLI installer | `.github/skills/*/SKILL.md` | `.github/instructions/*.md` | Scoped instructions |
| **Windsurf** | `skills-index.json` + CLI installer | `.windsurf/skills/*/SKILL.md` | `.windsurf/rules/*.md` | Scoped rules |
| **`skills.sh`** | `SKILL.md` standard + `skills-index.json` | `skills/*/SKILL.md` | Progressive disclosure | Works via `npx skills add` |

---

## Skills Catalog

Every skill uses **progressive disclosure**: agents load only `name` and `description` (~100 tokens) until needed, then read `SKILL.md` and deep-dive `references/*.md` on demand.

| Skill | Category | What It Teaches the Agent | Deep Reference |
| :--- | :--- | :--- | :--- |
| [`ui-design-system`](./skills/ui-design-system/SKILL.md) | `design-system` | Semantic color pairs, theme preference and scope, typography and spacing | [Tokens and scales](./skills/ui-design-system/references/tokens-and-scales.md), [Theme management](./skills/ui-design-system/references/theme-management.md) |
| [`ux-audit-heuristics`](./skills/ux-audit-heuristics/SKILL.md) | `ux-audit` | Task-based friction reviews, product choices, drop-off diagnosis and `P0`–`P3` findings | [Heuristic checklist](./skills/ux-audit-heuristics/references/nielsen-and-cognitive-checklist.md), [Product decisions and behavioral evidence](./skills/ux-audit-heuristics/references/product-decisions.md) |
| [`data-table-design`](./skills/data-table-design/SKILL.md) | `data-views` | Row comparison, sortable tables, bulk selection and dashboard drill-down | [Table interactions](./skills/data-table-design/references/table-interactions.md), [Metrics and drill-down](./skills/data-table-design/references/analytical-screens.md) |
| [`a11y-wcag-audit`](./skills/a11y-wcag-audit/SKILL.md) | `accessibility` | WCAG 2.2 AA/AAA, landmarks, WAI-ARIA widgets, focus trapping, `4.5:1` contrast, `24px`/`44px` targets | [`wcag-2-2-checklist.md`](./skills/a11y-wcag-audit/references/wcag-2-2-checklist.md) |
| [`responsive-layout-craft`](./skills/responsive-layout-craft/SKILL.md) | `layout` | Mobile-first CSS Grid/Subgrid, `@container` queries, `100dvh`, safe-area insets, RTL logical CSS, CLS guards | [`layout-patterns.md`](./skills/responsive-layout-craft/references/layout-patterns.md) |
| [`micro-interactions-motion`](./skills/micro-interactions-motion/SKILL.md) | `motion` | CSS-first page and component transitions, async feedback, interruption and reduced motion | [Transition lifecycles](./skills/micro-interactions-motion/references/transition-lifecycles.md), [CSS recipes](./skills/micro-interactions-motion/references/motion-curves.md) |
| [`ui-component-architecture`](./skills/ui-component-architecture/SKILL.md) | `components` | Card layout, concentric corners, component APIs, interaction states and form UX | [Composition](./skills/ui-component-architecture/references/composing-components.md), [Code boundaries](./skills/ui-component-architecture/references/component-boundaries.md), [States](./skills/ui-component-architecture/references/component-states.md) |

### Bundled Specialist Subagents & Slash Commands

- **Subagents (`agents/`)**: [`ui-architect`](./agents/ui-architect.md), [`ux-auditor`](./agents/ux-auditor.md), [`a11y-specialist`](./agents/a11y-specialist.md)
- **Commands (`commands/`)**: `/ui-audit`, `/design-system`, `/compose-component`, `/responsive-layout`, `/motion-design`, `/a11y-check`, `/ux-review`, [`/design-table`](./commands/design-table.md)

For example, ask `/ui-audit /invoices — apply the overdue filter using only the keyboard at 375px`. The command uses the available browser, records steps and evidence, and returns findings tied to the route and task. The optional [Playwright recorder and example](./skills/ux-audit-heuristics/references/browser-evidence.md) use an existing project test session. With only source files available, the report identifies outstanding browser checks.

For a copy review, the supplied labels may be enough. For a focus bug, a trace of the affected step on the current build may be enough. The audit recipe records measurements and captures images on failure or at a selected visual step. A request for a wider audit or a full screenshot sequence sets the scope.

See the [subscription checkout walkthrough](./qa/checkout-review/review.md) for an example of a shopper changing their mind and returning to compare plans.

### Implementation references

The guides link to source files and browser tests for decisions that are easy to miss in a screenshot.

| Code studied | Behavior to reproduce | Skill guide |
| --- | --- | --- |
| HeroUI and TanStack Table | Type in an editable cell, sort tied values, and select a page with a locked row. | [Table interactions](./skills/data-table-design/references/table-interactions.md) |
| HeroUI and Radix Primitives | Close and reopen a layered overlay during its exit. Check focus, backdrop and final opacity. | [Transition lifecycles](./skills/micro-interactions-motion/references/transition-lifecycles.md) |
| Microsoft Fluent UI | Distinguish a mixed checkbox from a disabled or focused checkbox in forced colors. | [Semantic tokens and system colors](./skills/ui-design-system/references/tokens-and-scales.md) |
| D3 Shape | Plot a zero and a missing interval, then compare the chart with the detail records. | [Analytical screens](./skills/data-table-design/references/analytical-screens.md) |

---

## Repository Architecture

```text
ui-ux-agent-skills/
├── plugin.json                         # Google Antigravity plugin manifest
├── .claude-plugin/
│   ├── marketplace.json                # Claude Code marketplace catalog
│   └── plugin.json                     # Claude Code plugin manifest
├── .cursor-plugin/
│   ├── marketplace.json                # Cursor marketplace catalog
│   └── plugin.json                     # Cursor plugin manifest
├── .cursor/rules/                      # Cursor .mdc rules
├── .agents/plugins/marketplace.json    # OpenAI Codex & .agents marketplace
├── .codex-plugin/plugin.json           # OpenAI Codex compatibility manifest
├── gemini-extension.json               # Gemini CLI extension manifest
├── AGENTS.md / GEMINI.md / rules/      # Cross-agent base instructions
├── skills/<skill-name>/                # Single source of truth (SKILL.md + references/)
├── agents/ & commands/                 # Reusable subagents & slash commands
├── bin/cli.mjs                         # Zero-dependency cross-agent CLI installer
├── install.sh & install.ps1            # One-line POSIX & PowerShell installers
├── scripts/                            # Indexer, validator, site builder, release packager
└── .github/workflows/                  # CI matrix, GitHub Pages, Release automation
```

---

## Marketplace Publishing

This repository is structured for automated distribution across every major agent ecosystem:

1. **GitHub Pages Static Marketplace**: Automatically built and deployed on every push to `main` via [`.github/workflows/pages.yml`](./.github/workflows/pages.yml) (`https://kaivian.github.io/ui-ux-agent-skills/`).
2. **`skills.sh` Registry**: Public GitHub repositories with valid `skills/*/SKILL.md` frontmatter are immediately installable via `npx skills add Kaivian/ui-ux-agent-skills`.
3. **Claude Code / Cursor / Antigravity / Codex Marketplaces**: Ready for direct submission or team marketplace indexing using the native manifests at root, `.claude-plugin/`, `.cursor-plugin/`, and `.agents/plugins/`.
4. **npm Registry (`ui-ux-agent-skills`)**: Add an `NPM_TOKEN` repository secret in GitHub Settings &rarr; Secrets and Variables &rarr; Actions, then push a `v*` tag (`git tag v1.0.0 && git push --tags`) to auto-publish via [`.github/workflows/release.yml`](./.github/workflows/release.yml) with npm provenance alongside downloadable per-agent GitHub Release tarballs.

---

## Local Validation & Testing

Requires **Node.js >= 20** (zero `npm install` needed):

```bash
npm run dev           # Build and preview the site locally (default: http://localhost:7100)
npm run validate      # Validate all 9 manifests, SKILL.md frontmatters, relative links & rules
npm run check:index   # Verify skills-index.json matches repository contents
npm test              # Run unit + cross-agent CLI installation tests
npm run build:site    # Generate static SEO marketplace site in site-dist/
npm run package       # Build per-agent release tarballs + SHA256SUMS.txt in dist/
```

---

## License

Released under the [MIT License](./LICENSE) &copy; 2026 [Kaivian](https://github.com/Kaivian).
