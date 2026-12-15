# UI/UX Agent Skills — Universal Agent Instructions

This repository provides a cross-agent UI/UX engineering toolkit compatible with **Claude Code**, **Cursor**, **OpenAI Codex**, **Google Antigravity**, **Gemini CLI**, **GitHub Copilot**, and **Windsurf**.

## Available UI/UX Skills

| Skill | When to Activate |
| :--- | :--- |
| `ui-design-system` | Semantic color pairs, system/light/dark preferences, theme scope, typography and spacing scales. |
| `ux-audit-heuristics` | Nielsen's 10 heuristics, task-based reviews of findability, product choices and drop-off, P0–P3 findings. |
| `data-table-design` | Data tables, work queues and dashboards with sorting, filtering, bulk actions and metric drill-down. |
| `a11y-wcag-audit` | WCAG 2.2 AA/AAA audits, semantic landmarks, WAI-ARIA patterns, keyboard focus, contrast & hit targets. |
| `responsive-layout-craft` | Mobile-first CSS Grid/Subgrid, Container Queries (`@container`), `clamp()` typography, safe-area insets, RTL logical CSS. |
| `micro-interactions-motion` | CSS-first page and component transitions, interruption, async feedback, reduced motion and performance checks. |
| `ui-component-architecture` | Card anatomy, inset corner geometry, component boundaries and slots, interaction states and form validation. |
| `forms-and-flows` | Multi-step wizards, autosave/unsaved guards, validation timing, and complex inputs (uploads, comboboxes, OTP/passkeys). |
| `navigation-ia-search` | App navigation shells, breadcrumbs, `Cmd/Ctrl+K` command palettes, URL-synced search, and stale-request cancellation. |
| `ux-writing-i18n` | Actionable microcopy, `+40%` text expansion, stacked diacritics, `<bdi>` BiDi isolation, and `Intl.*` formatting. |
| `ai-interface-patterns` | Streaming UIs, user scroll sovereignty, tool transparency, safe approvals, and throttled `aria-live` updates. |
| `design-to-code-handoff` | Mapping Figma variables, Auto Layout, and static mockups to semantic tokens, intrinsic CSS, and complete edge states. |

## Core Guardrails for All Frontend Work

- Start with the skill and reference section that answer the task. Reuse supplied evidence and passing checks from the current revision. Call a tool or expand test coverage when its result could change the decision, or when the user or project requires it. Stop once the requested behavior is verified.
- Use actual SVG assets for authored icons. Never use emoji in the interface, including headings, actions, notifications and empty states.
- Establish semantic tokens before building components; maintain strict contrast (`>= 4.5:1` text, `>= 3:1` UI chrome).
- Use native HTML landmarks and interactive controls; never ship clickable `<div>`s or suppress focus outlines without replacement.
- Cover loading, empty, error, disabled, and focus-visible states explicitly.
- Keep layouts overflow-free from `320px` to `1440px+` and respect `prefers-reduced-motion`.
