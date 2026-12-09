# Changelog

All notable changes to `ui-ux-agent-skills` are documented in this file.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## Unreleased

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
