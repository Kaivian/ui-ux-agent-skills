# Changelog

All notable changes to `ui-ux-agent-skills` are documented in this file.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## Unreleased

## [2.2.2] - 2027-01-01

### Fixed
- **Release & CI Parallelism**: Serialized `buildSite()` with `.tmp/site-build.lock`, avoided rewriting `website/src/generated/site-data.json` when unchanged, and isolated `tests/package.test.mjs`, `tests/scripts.test.mjs`, and `tests/site-qa.test.mjs` into separate temporary output directories so parallel `node --test` runs never race on `site-dist/`.
- **Release Workflow Showroom Build**: Installed `website/` dependencies in `.github/workflows/release.yml` and guarded Showroom-only command palette assertions in `tests/site-qa.test.mjs` on `hasShowroomBundle`.

## [2.2.1] - 2027-01-01

### Added
- **MCP Tool Annotations**: Added explicit `title`, `readOnlyHint`, `destructiveHint`, `idempotentHint`, and `openWorldHint` annotations to all 5 tools in `bin/mcp.mjs`, verified by `tests/mcp.test.mjs`.
- **M8ven Verified Publisher Badge**: Added the live M8ven Trust Index verification badge to `README.md`.

## [2.2.0] - 2027-01-01

### Added
- **3D Showroom & Plugin Ecosystem Site**: Rebuilt the Marketplace site as an interactive 3D Showroom using React 19, Three.js / R3F, Motion, and React Bits with live plugin manifest inspection, MCP tool previews, and eval fixture explorer.
- **Favicon Fallbacks & Social Preview Assets**: Shipped `.ico`, PNG, and Apple Touch icon fallbacks plus social preview assets for richer link sharing.

### Fixed & Improved
- **Homepage First Impression & SEO Parity**: Elevated the core inventory (**12 specialized skills, 13 slash commands, 4 specialist agents, and 7+ coding platforms**) into above-the-fold hero cards, headline copy, static SSR HTML, and Open Graph / Twitter metadata.
- **Streamlined Quick Install**: Simplified `README.md` and the site Install Console to lead with the single recommended `npx skills add Kaivian/ui-ux-agent-skills` route while grouping alternative installation methods in a collapsible `<details>` section.
- **Community & CI Reliability**: Added Discussions/PR contributor guidance, upgraded `actions/cache` to v6, synced site data before TypeScript checks, and hardened async state polling in live browser QA tests.

## [2.1.0] - 2026-12-15

### Added
- **Zero-Dependency Local MCP Server**: Added [`bin/mcp.mjs`](bin/mcp.mjs), [`mcp_config.json`](mcp_config.json), [`.mcp.json`](.mcp.json), and `ui-ux-agent-skills mcp` CLI command exposing `uiux_list_skills`, `uiux_get_skill`, `uiux_lint_ui`, `uiux_check_contrast`, `uiux_generate_tokens`, and `uiux://skills/*` resources over stdio.
- **12th Skill & Command (`design-to-code-handoff` / `/design-handoff`)**: Covers translating Figma variables, Auto Layout frames, SVG exports, and 12 missing runtime states into production code.
- **Framework Companion Recipes**: Added React/Next.js App Router, Vue/Nuxt, and Svelte 5 component patterns under `skills/ui-component-architecture/references/framework-recipes.md`.
- **Live OKLCH Token & Contrast Playground**: Added interactive Brand Hue / Neutral Hue / Chroma sliders with WCAG 2.5.7 steppers, live WCAG + APCA Lc badges, and one-click CSS / Tailwind v4 / W3C DTCG JSON export in the Craft Lab.

### Fixed & Improved
- **Faster & Leak-Free GitHub CI/CD**: Fixed a Node 20 hang caused by spawning headless Chrome without checking `globalThis.WebSocket`, added `concurrency` cancellation, split `fast-checks` from a leaner 4-cell `test-matrix`, cached Playwright/Codex/Chromium tools, and added `timeout-minutes` + Pages path filtering.

## [2.0.0] - 2026-12-15

### Added
- **4 New UI/UX Skills & Commands**:
  - `forms-and-flows` (`/design-form`) — multi-step wizards, autosave & unsaved guards, validation timing, complex inputs, and WCAG 3.3.7/3.3.8 auth.
  - `navigation-ia-search` (`/design-nav`) — responsive navigation shells, breadcrumbs, `Cmd/Ctrl+K` command palettes, URL filter sync, and `AbortController` cancellation.
  - `ux-writing-i18n` (`/ux-copy`) — actionable microcopy, `+40%` expansion budgets, stacked diacritic headroom (Vietnamese/Thai), `<bdi>` BiDi isolation, and `Intl.*` formatting.
  - `ai-interface-patterns` (`/ai-ux`) — streaming scroll sovereignty, Stop/Regenerate controls, tool transparency, approval gates, and milestone-throttled `aria-live`.
- **4th Specialist Subagent**: `agents/ux-content-i18n.md` for microcopy clarity and global script resilience.
- **Zero-Dependency Executable Tooling**:
  - `skills/ui-design-system/scripts/check-contrast.mjs` (WCAG 2.2 + APCA Lc Light/Dark CSS contrast verifier).
  - `skills/ui-design-system/scripts/generate-tokens.mjs` (WCAG-verified OKLCH token generator for CSS `light-dark()`, Tailwind v4, and W3C DTCG JSON).
  - `skills/a11y-wcag-audit/scripts/static-a11y-lint.mjs` (static markup/CSS accessibility & hygiene linter).
  - `skills/ux-audit-heuristics/scripts/browser-evidence.mjs` v2 (composited background contrast, WCAG 2.4.11 focus occlusion detection, WCAG 2.5.8 target spacing audit, and `formatAuditMarkdown()`).
- **Advisory Lifecycle Hooks**: `hooks.json` (Antigravity) and `hooks/hooks.json` (Claude Code) backed by `scripts/hooks/ui-ux-guard.mjs`.
- **Cross-Agent Command & Agent Adapters**: Native command/prompt/workflow generation for Gemini CLI (`.toml`), GitHub Copilot (`.prompt.md`, `.agent.md`), and Windsurf (`workflows/*.md`), plus 8 platform release tarballs.
- **CLI v2 (`bin/cli.mjs`)**: Added `uninstall`, `--skill`, `doctor --verbose`, `lint`, `contrast`, and `tokens`.
- **Interactive Site Reader, Craft Lab & Eval Harness**: In-site Markdown reader pages (`skills/<slug>.html`), interactive LTR/RTL/Motion/Table/Card specimen lab, cross-platform `tests/site-qa.test.mjs`, and 10-fixture `evals/` benchmark.

### Fixed & Improved
- Resolved `pwsh` fallback in Windows installation tests, CRLF drift in `.agents/plugins/marketplace.json`, literal YAML block preservation in `frontmatter.mjs`, and `data-table-design` cross-agent rule sync.
- Refactored `scripts/site/*` to eliminate hardcoded hexes outside `:root`, fix WCAG 2.5.3 Label in Name on `#copy`, bind custom select `<label for>` triggers, convert physical CSS to logical properties, and adapt card plates for dark mode.
- Deepened all 7 existing skill references (full WCAG 2.2 AA & ARIA widget contracts, DTCG handoff, Bento grids, sticky table wrappers, Okabe-Ito charts, `linear()` springs, native `<dialog>`, and toast queue architecture).

## [1.2.0] - 2026-12-09

- Add the `data-table-design` skill and `/design-table` command for work queues, accessible tables and analytical dashboards.
- Add source-backed examples for editable cells, scoped selection, chart gaps, custom controls and interrupted overlays.
- Extend behavioral UX reviews with subscription offer comparisons, return navigation and evidence from a public checkout walkthrough.
- Scope skill lookups, tool calls and verification to the task. The browser audit recipe records measurements on successful steps and captures images on failure or for selected visual evidence.

## [1.1.0] - 2026-12-09

- Add component composition, responsive layout and motion commands for Claude Code and Cursor.
- Expand the six skills with SVG icon guidance, theme management, loading and recovery patterns.
- Redesign the searchable GitHub Pages catalog.

## [1.0.0] - 2026-12-09

### Added
- **6 UI/UX Agent Skills** following the `agentskills.io` / `skills.sh` specification with progressive-disclosure references:
  - `ui-design-system` — OKLCH/HSL semantic color tokens, typography scales, spacing rhythm, and Tailwind v4 `@theme` architecture.
  - `ux-audit-heuristics` — Nielsen's 10 heuristics, Hick/Fitts/Jakob cognitive laws, flow friction checks, and P0–P3 severity reporting.
  - `a11y-wcag-audit` — WCAG 2.2 AA/AAA compliance, landmarks, ARIA patterns, focus management, contrast, and 24px/44px hit targets.
  - `responsive-layout-craft` — Mobile-first CSS Grid/Subgrid, Container Queries, `clamp()` fluid typography, safe-area insets, logical RTL properties, and CLS prevention.
  - `micro-interactions-motion` — Duration/easing tokens, GPU-composited animations, optimistic UI, skeletons, View Transitions API, and `prefers-reduced-motion`.
  - `ui-component-architecture` — Compound components, complete 9-state matrix, accessible forms, and anti-generic-UI aesthetic polish.
- **Cross-Agent Plugin & Marketplace Manifests**:
  - Antigravity (`plugin.json`, `rules/AGENTS.md`)
  - Claude Code (`.claude-plugin/marketplace.json`, `.claude-plugin/plugin.json`)
  - Cursor (`.cursor-plugin/marketplace.json`, `.cursor-plugin/plugin.json`, `.cursor/rules/*.mdc`)
  - OpenAI Codex & Universal Agents (`.agents/plugins/marketplace.json`, `.codex-plugin/plugin.json`, `AGENTS.md`)
  - Gemini CLI (`gemini-extension.json`, `GEMINI.md`)
- **Specialist Subagents & Slash Commands**: `agents/*.md` and `commands/*.md`.
- **Zero-Dependency Tooling**: Universal CLI (`npx ui-ux-agent-skills`), `install.sh`, `install.ps1`, manifest validator, index generator, SEO static site generator, and `node:test` test suite.
- **CI/CD Automation**: Cross-OS CI matrix (`ci.yml`), GitHub Pages Marketplace deployment (`pages.yml`), and Release packager (`release.yml`).
