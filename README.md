<div align="center">
  <img src="./assets/logo.svg" alt="UI/UX Agent Skills logo" width="96" height="96" />
  <h1>UI/UX Agent Skills</h1>
  <p>
    <strong>12 Specialized UI/UX Skills, 13 Slash Commands &amp; 4 Specialist Agents for AI Coding Agents</strong><br />
    Works out of the box with <strong>Claude Code</strong>, <strong>Cursor</strong>, <strong>OpenAI Codex</strong>, <strong>Google Antigravity</strong>, <strong>Gemini CLI</strong>, <strong>GitHub Copilot</strong>, <strong>Windsurf</strong> &amp; <code>skills.sh</code>.
  </p>

  <p>
    <a href="https://github.com/Kaivian/ui-ux-agent-skills/actions/workflows/ci.yml"><img src="https://github.com/Kaivian/ui-ux-agent-skills/actions/workflows/ci.yml/badge.svg" alt="CI" /></a>
    <a href="https://github.com/Kaivian/ui-ux-agent-skills/actions/workflows/pages.yml"><img src="https://github.com/Kaivian/ui-ux-agent-skills/actions/workflows/pages.yml/badge.svg" alt="Marketplace Site" /></a>
    <a href="https://github.com/Kaivian/ui-ux-agent-skills/releases"><img src="https://img.shields.io/github/v/release/Kaivian/ui-ux-agent-skills?include_prereleases&sort=semver" alt="Release" /></a>
    <a href="./LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue.svg" alt="MIT License" /></a>
    <a href="https://agentskills.io"><img src="https://img.shields.io/badge/standard-agentskills.io-6366f1.svg" alt="agentskills.io standard" /></a>
  </p>

[![M8ven Score](https://m8ven.ai/badge/mcp/kaivian-ui-ux-agent-skills-yguhfm?v=b25542f0f8083664ef977ca1cc06ccbe)](https://m8ven.ai/mcp/kaivian-ui-ux-agent-skills-yguhfm?s=readme)

  <p>
    <a href="https://kaivian.github.io/ui-ux-agent-skills/"><strong>Live Marketplace, Craft Lab &amp; Docs</strong></a> &middot;
    <a href="#quick-install"><strong>Quick Install</strong></a> &middot;
    <a href="#skills-catalog"><strong>Skills Catalog</strong></a> &middot;
    <a href="#cli-tooling-and-advisory-hooks"><strong>CLI &amp; Hooks</strong></a> &middot;
    <a href="https://github.com/Kaivian/ui-ux-agent-skills/discussions"><strong>Discussions</strong></a> &middot;
    <a href="./CONTRIBUTING.md"><strong>Contribute</strong></a> &middot;
    <a href="#marketplace-publishing"><strong>Marketplace Guide</strong></a>
  </p>
</div>

---

## Why `ui-ux-agent-skills`?

AI coding assistants write functional components quickly—yet often default to raw hex colors, missing loading/empty/error states, broken keyboard focus rings, clickable `<div>` soup, tight diacritics clipping, AI scroll hijacking, and layout-thrashing animations.

**`ui-ux-agent-skills`** packages **12 UI/UX engineering skills, 13 slash commands, 4 specialist subagents, a zero-dependency local MCP server, verification tools, and advisory lifecycle hooks** into a single **cross-agent plugin** following the open [`agentskills.io`](https://agentskills.io) standard.

---

## Quick Install

Install via **`skills.sh`** (recommended — one command, zero cloning):

```bash
npx skills add Kaivian/ui-ux-agent-skills
```

Auto-detects **Claude Code**, **Cursor**, **OpenAI Codex**, **Google Antigravity**, **Gemini CLI**, **GitHub Copilot**, and **Windsurf** using progressive disclosure.

<details>
<summary><strong>Other installation options</strong> (Claude Code Marketplace, native CLI v2, Gemini CLI extension, shell scripts)</summary>

### Claude Code Plugin Marketplace

```text
/plugin marketplace add Kaivian/ui-ux-agent-skills
/plugin install ui-ux-agent-skills@ui-ux-agent-skills
```

### Built-in zero-dependency CLI v2 from GitHub

```bash
# Install all 12 skills + native adapters for every supported agent in the current workspace
npx github:Kaivian/ui-ux-agent-skills install --agent all

# Install a targeted skill subset for a specific agent
npx github:Kaivian/ui-ux-agent-skills install --agent cursor --skill ui-design-system,a11y-wcag-audit

# Other target agents
npx github:Kaivian/ui-ux-agent-skills install --agent claude
npx github:Kaivian/ui-ux-agent-skills install --agent codex
npx github:Kaivian/ui-ux-agent-skills install --agent antigravity --scope user
npx github:Kaivian/ui-ux-agent-skills install --agent gemini
npx github:Kaivian/ui-ux-agent-skills install --agent copilot
npx github:Kaivian/ui-ux-agent-skills install --agent windsurf
```

Manage, verify, and uninstall cleanly:

```bash
npx github:Kaivian/ui-ux-agent-skills doctor --agent claude --scope project --verbose
npx github:Kaivian/ui-ux-agent-skills install --dry-run
npx github:Kaivian/ui-ux-agent-skills uninstall --agent claude --scope project
```

### Gemini CLI Extension

```bash
gemini extensions install https://github.com/Kaivian/ui-ux-agent-skills
```

### One-Line Shell Installers (No Clone Required)

**macOS / Linux (Bash):**

```bash
curl -fsSL https://raw.githubusercontent.com/Kaivian/ui-ux-agent-skills/main/install.sh | bash
```

**Windows (PowerShell):**

```powershell
irm https://raw.githubusercontent.com/Kaivian/ui-ux-agent-skills/main/install.ps1 | iex
```

</details>

---

## Cross-Agent Compatibility Matrix

| Agent / Runtime | Native Manifest Included | Skills Path | Rules / Context | Subagents, Commands & Hooks |
| :--- | :--- | :--- | :--- | :--- |
| **Claude Code** | `.claude-plugin/marketplace.json` & `plugin.json` | `skills/*/SKILL.md` | `AGENTS.md` | `agents/*.md`, `commands/*.md`, `hooks/hooks.json`, `.mcp.json` |
| **Cursor** | `.cursor-plugin/marketplace.json` & `plugin.json` | `skills/*/SKILL.md` | `.cursor/rules/*.mdc` | `agents/*.md`, `commands/*.md`, `.mcp.json` |
| **OpenAI Codex** | `.agents/plugins/marketplace.json` & `.codex-plugin/plugin.json` | `.agents/skills/*/SKILL.md` | `AGENTS.md` | Native progressive disclosure |
| **Google Antigravity** | `plugin.json` | `skills/*/SKILL.md` | `rules/AGENTS.md` | `agents/*.md`, `hooks.json`, `mcp_config.json` |
| **Gemini CLI** | `gemini-extension.json` | `skills/*/SKILL.md` | `GEMINI.md` | Generated `commands/*.toml` |
| **GitHub Copilot** | `skills-index.json` + CLI installer | `.github/skills/*/SKILL.md` | `.github/instructions/*.md` | Generated `.github/prompts/*.prompt.md` & `.github/agents/*.agent.md` |
| **Windsurf** | `skills-index.json` + CLI installer | `.windsurf/skills/*/SKILL.md` | `.windsurf/rules/*.md` | Generated `.windsurf/workflows/*.md` |
| **`skills.sh`** | `SKILL.md` standard + `skills-index.json` | `skills/*/SKILL.md` | Progressive disclosure | Works via `npx skills add` |

---

## Skills Catalog

Every skill uses **progressive disclosure**: agents load only `name` and `description` (~100 tokens) until needed, then read `SKILL.md`, `references/*.md`, and executable `scripts/*.mjs` on demand.

| Skill | Category | What It Teaches the Agent | Deep Reference & Tooling |
| :--- | :--- | :--- | :--- |
| [`ui-design-system`](./skills/ui-design-system/SKILL.md) | `design-system` | Semantic color pairs, `light-dark()`, W3C DTCG tokens, APCA & WCAG contrast, SVG iconography | [Tokens & scales](./skills/ui-design-system/references/tokens-and-scales.md), [DTCG handoff](./skills/ui-design-system/references/dtcg-and-handoff.md), [Theme management](./skills/ui-design-system/references/theme-management.md), [`check-contrast.mjs`](./skills/ui-design-system/scripts/check-contrast.mjs), [`generate-tokens.mjs`](./skills/ui-design-system/scripts/generate-tokens.mjs) |
| [`ui-component-architecture`](./skills/ui-component-architecture/SKILL.md) | `components` | Card layout, concentric corners, component boundaries, 9-state matrix, native `<dialog>`, toast queues | [Composition](./skills/ui-component-architecture/references/composing-components.md), [Boundaries](./skills/ui-component-architecture/references/component-boundaries.md), [States](./skills/ui-component-architecture/references/component-states.md), [Feedback](./skills/ui-component-architecture/references/feedback-and-recovery.md), [Framework recipes](./skills/ui-component-architecture/references/framework-recipes.md) |
| [`design-to-code-handoff`](./skills/design-to-code-handoff/SKILL.md) | `design-handoff` | Figma-to-code translation, DTCG token mapping, missing state recovery, responsive spec fidelity | [Figma & tokens handoff](./skills/design-to-code-handoff/references/figma-and-tokens-handoff.md), [Missing states checklist](./skills/design-to-code-handoff/references/missing-states-checklist.md) |
| [`responsive-layout-craft`](./skills/responsive-layout-craft/SKILL.md) | `layout` | Mobile-first CSS Grid/Subgrid, Bento grids, `@container` / `cqi`, `100dvh`/`100svh`, RTL logical CSS | [`layout-patterns.md`](./skills/responsive-layout-craft/references/layout-patterns.md) |
| [`data-table-design`](./skills/data-table-design/SKILL.md) | `data-views` | Row comparison, sticky header/column tables, scoped bulk selection, Okabe-Ito charts & drill-down | [Table interactions](./skills/data-table-design/references/table-interactions.md), [Analytical screens](./skills/data-table-design/references/analytical-screens.md) |
| [`forms-and-flows`](./skills/forms-and-flows/SKILL.md) | `forms` | Multi-step wizards, autosave & unsaved guards, validation timing, uploads, comboboxes, passkeys | [Multi-step wizards](./skills/forms-and-flows/references/multi-step-wizards.md), [Complex inputs](./skills/forms-and-flows/references/complex-inputs.md) |
| [`navigation-ia-search`](./skills/navigation-ia-search/SKILL.md) | `navigation` | App shells, breadcrumbs, `Cmd/Ctrl+K` command palettes, URL-synced filters, stale abort guards | [Navigation shells](./skills/navigation-ia-search/references/navigation-shells.md), [Search & command palette](./skills/navigation-ia-search/references/search-and-command-palette.md) |
| [`a11y-wcag-audit`](./skills/a11y-wcag-audit/SKILL.md) | `accessibility` | WCAG 2.2 AA/AAA, full ARIA widget contracts, focus occlusion (2.4.11), `24px`/`44px` targets | [`wcag-2-2-checklist.md`](./skills/a11y-wcag-audit/references/wcag-2-2-checklist.md), [`static-a11y-lint.mjs`](./skills/a11y-wcag-audit/scripts/static-a11y-lint.mjs) |
| [`micro-interactions-motion`](./skills/micro-interactions-motion/SKILL.md) | `motion` | CSS-first transitions, `linear()` springs, `interpolate-size`, interruption, reduced motion | [Transition lifecycles](./skills/micro-interactions-motion/references/transition-lifecycles.md), [CSS recipes](./skills/micro-interactions-motion/references/motion-curves.md), [Collection insertion](./skills/micro-interactions-motion/references/collection-insertion.md) |
| [`ux-writing-i18n`](./skills/ux-writing-i18n/SKILL.md) | `ux-writing` | Actionable microcopy, `+40%` expansion, Vietnamese/Thai diacritic headroom, `<bdi>`, `Intl.*` | [Microcopy & tone](./skills/ux-writing-i18n/references/microcopy-and-tone.md), [Localization & BiDi](./skills/ux-writing-i18n/references/i18n-and-bidi.md) |
| [`ai-interface-patterns`](./skills/ai-interface-patterns/SKILL.md) | `ai-patterns` | Streaming UX, user scroll sovereignty, tool disclosures, safe approvals, throttled `aria-live` | [Streaming & controls](./skills/ai-interface-patterns/references/streaming-and-controls.md), [Agentic trust & a11y](./skills/ai-interface-patterns/references/agentic-trust-and-a11y.md) |
| [`ux-audit-heuristics`](./skills/ux-audit-heuristics/SKILL.md) | `ux-audit` | Task-based friction reviews, checkout & drop-off diagnosis, `P0`–`P3` findings & live browser metrics | [Heuristic checklist](./skills/ux-audit-heuristics/references/nielsen-and-cognitive-checklist.md), [Product decisions](./skills/ux-audit-heuristics/references/product-decisions.md), [Browser evidence](./skills/ux-audit-heuristics/references/browser-evidence.md), [`browser-evidence.mjs`](./skills/ux-audit-heuristics/scripts/browser-evidence.mjs) |

### Bundled Specialist Subagents & Slash Commands

- **Subagents (`agents/`)**: [`ui-architect`](./agents/ui-architect.md), [`ux-auditor`](./agents/ux-auditor.md), [`a11y-specialist`](./agents/a11y-specialist.md), [`ux-content-i18n`](./agents/ux-content-i18n.md)
- **Commands (`commands/`)**: `/ui-audit`, `/design-system`, `/compose-component`, `/responsive-layout`, `/design-table`, `/design-form`, `/design-nav`, `/motion-design`, `/a11y-check`, `/ux-review`, `/ux-copy`, `/ai-ux`, `/design-handoff`
- **Local MCP Server (`bin/mcp.mjs`, `mcp_config.json`, `.mcp.json`)**: Zero-dependency stdio JSON-RPC 2.0 server exposing `uiux_list_skills`, `uiux_get_skill`, `uiux_lint_ui`, `uiux_check_contrast`, `uiux_generate_tokens`, and `uiux://skills/*` resources

See the [subscription checkout walkthrough](./qa/checkout-review/review.md) for a real-world behavioral UX review example.

---

## CLI Tooling and Advisory Hooks

Run zero-dependency checks directly via the CLI:

```bash
# Static accessibility & CSS hygiene lint (clickable divs, missing alt, raw hex, 100vh, outline: none)
npx github:Kaivian/ui-ux-agent-skills lint ./src --strict

# Measure WCAG 2.2 AA & APCA Lc contrast across Light & Dark CSS custom property themes
npx github:Kaivian/ui-ux-agent-skills contrast ./src/tokens.css

# Generate WCAG-verified OKLCH semantic tokens (CSS light-dark(), Tailwind v4, W3C DTCG JSON)
npx github:Kaivian/ui-ux-agent-skills tokens --brand-hue 225 --format all

# Start the zero-dependency stdio MCP server (for Antigravity, Claude Code, Cursor)
npx github:Kaivian/ui-ux-agent-skills mcp
```

### Advisory Lifecycle Hooks

Both **Google Antigravity** ([`hooks.json`](./hooks.json), shipped with `"enabled": false` for explicit opt-in) and **Claude Code** ([`hooks/hooks.json`](./hooks/hooks.json)) wire [`scripts/hooks/ui-ux-guard.mjs`](./scripts/hooks/ui-ux-guard.mjs) to run fast non-blocking static UI/UX checks whenever frontend files (`.tsx`, `.jsx`, `.vue`, `.svelte`, `.astro`, `.html`, `.css`, `.scss`, `.less`) are created or edited.

---

## Marketplace Publishing

1. **GitHub Pages Static Marketplace, Reader & Live OKLCH Craft Lab**: Automatically built and deployed on path-filtered pushes to `main` via [`.github/workflows/pages.yml`](./.github/workflows/pages.yml) (`https://kaivian.github.io/ui-ux-agent-skills/`). Includes searchable cards, dedicated in-site skill & reference reader pages (`skills/<slug>.html`), and an interactive **UI/UX Craft Lab** with live WCAG + APCA OKLCH token export.
2. **`skills.sh` Registry**: Installable via `npx skills add Kaivian/ui-ux-agent-skills`.
3. **Claude Code / Cursor / Antigravity / Codex / Gemini Marketplaces**: Native manifests at root, `.claude-plugin/`, `.cursor-plugin/`, `.agents/plugins/`, and `gemini-extension.json`.
4. **npm Registry (`ui-ux-agent-skills`)**: Push a `v*` tag to trigger [`.github/workflows/release.yml`](./.github/workflows/release.yml) publishing provenance packages alongside 8 per-agent release tarballs + `SHA256SUMS.txt`.

---

## Local Validation, Evals & Testing

Core CLI, MCP server, and validation scripts require **Node.js >= 20** with zero root dependencies. To build or develop the interactive 3D Showroom (`website/`), install its frontend dependencies once:

```bash
npm --prefix website install   # Install React 19, Three.js, R3F/Drei, Motion & GSAP for the 3D Showroom
npm run dev                    # Build and preview 3D Showroom + docs reader + Craft Lab (http://127.0.0.1:7100)
npm --prefix website run dev   # Optional Vite HMR dev mode for frontend editing
npm run validate               # Validate manifests, hooks, frontmatter, anchors, zero-emoji, LF endings & index parity
npm run check:index            # Verify skills-index.json matches repository contents
npm test                       # Run unit, CLI v2, hook, eval harness, and live browser site QA tests
node evals/run-evals.mjs       # Run the 10-fixture UI/UX defect detection benchmark
npm run build:site             # Generate static SEO site + 3D Showroom + skill reader pages in site-dist/
npm run package                # Build all 8 per-agent release tarballs + SHA256SUMS.txt in dist/
```

---

## License

Released under the [MIT License](./LICENSE) &copy; 2026 [Kaivian](https://github.com/Kaivian).
