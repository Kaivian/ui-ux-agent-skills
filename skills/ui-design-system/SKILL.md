---
name: ui-design-system
description: Design and implement cohesive design systems with semantic OKLCH/HSL color tokens, light/dark surface hierarchies, fluid typography scales, spacing rhythm, elevation, and Tailwind CSS v4 @theme or CSS custom properties. Use when building a UI from scratch, establishing design tokens, theming dark/light mode, or unifying inconsistent styles.
license: MIT
metadata:
  author: Kaivian
  version: "1.0.0"
  category: design-system
  tags:
    - design-tokens
    - color-palette
    - typography
    - tailwind-v4
    - dark-mode
---

# UI Design System & Token Architecture

Create disciplined, multi-theme design token architectures before authoring individual components. Never hardcode arbitrary hex colors, ad-hoc pixel spacing, or random font sizes inside component files.

## Core Workflow

1. **Establish the Domain Personality & Contrast Polarity**
   - Pick **one** dominant neutral base (`slate`, `zinc`, `stone`, or tinted neutral) and **one** primary brand accent, plus **one** optional secondary accent.
   - Define explicit surface layering rather than flat monochrome backgrounds:
     - `--bg-canvas` (page base)
     - `--bg-surface` (cards, panels)
     - `--bg-elevated` (popovers, modals, sticky headers)
     - `--bg-subtle` (hover wells, muted badges, zebra rows)
   - Pair every foreground text token (`--fg-primary`, `--fg-secondary`, `--fg-muted`) against its intended surface so contrast passes WCAG AA (`>= 4.5:1` body, `>= 3:1` UI/large text).

2. **Use Three-Tier Semantic Token Naming**
   - **Primitive tokens** (raw values): `--palette-indigo-500`, `--space-4`.
   - **Semantic tokens** (intent): `--color-action-primary`, `--border-subtle`, `--text-danger`.
   - **Component tokens** (scoped overrides, only when needed): `--btn-primary-bg`.
   - Components consume **semantic tokens only**. Switching themes (light, dark, high-contrast) happens solely by remapping semantic tokens.

3. **Typography & Spacing Rhythm**
   - Use a modular type scale (e.g., `1.200` Minor Third for compact SaaS dashboards; `1.250` Major Third for marketing/editorial) with explicit `line-height` and `letter-spacing` pairs.
   - Restrict body text line length to `55ch–72ch` for comfortable scanning.
   - Apply `font-variant-numeric: tabular-nums` to prices, counters, tables, timestamps, and metrics so digits never jitter.
   - Anchor all spacing on a 4px/8px grid (`4, 8, 12, 16, 24, 32, 48, 64, 96`).

4. **Dark Mode Rules (Never Just Invert)**
   - Avoid pure `#000000` canvas + pure `#FFFFFF` text (causes halation); prefer `#090B10`–`#0F172A` canvases and `#F1F5F9`–`#F8FAFC` primary ink.
   - Replace heavy drop shadows with subtle `1px` top/outer borders (`rgba(255,255,255,0.08)`) and progressive surface lightness for elevated layers.
   - Desaturate vibrant brand accents slightly in dark mode to maintain comfortable luminance and WCAG contrast.

5. **Implementation Targets**
   - For Tailwind CSS v4, emit tokens inside `@theme` and semantic variables in `:root` / `[data-theme="dark"]`.
   - For vanilla CSS / CSS Modules / design-token JSON, follow the full scales and examples in [tokens-and-scales.md](./references/tokens-and-scales.md).

## Verification Checklist

- [ ] Zero hardcoded hex/rgb values in component code outside token definition files
- [ ] Every foreground/background semantic pair meets `>= 4.5:1` contrast in both light and dark modes
- [ ] Body (`>= 14px–16px`), headings, and `tabular-nums` roles are clearly defined
- [ ] Focus ring token (`--ring-focus`) has `>= 3:1` contrast against adjacent surfaces
