# UI/UX Agent Skills — Universal Agent Instructions

This repository provides a cross-agent UI/UX engineering toolkit compatible with **Claude Code**, **Cursor**, **OpenAI Codex**, **Google Antigravity**, **Gemini CLI**, **GitHub Copilot**, and **Windsurf**.

## Available UI/UX Skills (`./skills/`)

| Skill | When to Activate |
| :--- | :--- |
| `ui-design-system` | Semantic color palettes (OKLCH/HSL), typography scales, 4/8px spacing, light/dark surface tokens, Tailwind v4 `@theme`. |
| `ux-audit-heuristics` | Nielsen's 10 heuristics, Hick/Fitts/Jakob laws, flow friction reviews, P0–P3 UX audit scoring. |
| `a11y-wcag-audit` | WCAG 2.2 AA/AAA audits, semantic landmarks, WAI-ARIA patterns, keyboard focus, contrast & hit targets. |
| `responsive-layout-craft` | Mobile-first CSS Grid/Subgrid, Container Queries (`@container`), `clamp()` typography, safe-area insets, RTL logical CSS. |
| `micro-interactions-motion` | Duration/easing tokens, GPU-composited transitions, optimistic UI, skeletons, View Transitions, `prefers-reduced-motion`. |
| `ui-component-architecture` | Compound component APIs, complete 9-state matrix, reward-early/punish-late form validation, crisp UI craft. |

## Core Guardrails for All Frontend Work

- Establish semantic tokens before building components; maintain strict contrast (`>= 4.5:1` text, `>= 3:1` UI chrome).
- Use native HTML landmarks and interactive controls; never ship clickable `<div>`s or suppress focus outlines without replacement.
- Cover loading, empty, error, disabled, and focus-visible states explicitly.
- Keep layouts overflow-free from `320px` to `1440px+` and respect `prefers-reduced-motion`.
