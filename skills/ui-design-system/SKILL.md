---
name: ui-design-system
description: Design and manage themes using semantic color pairs, surface hierarchy, typography, spacing, shape and icons. Use when establishing tokens, implementing system/light/dark preferences, or adapting a shared theme to nested components and overlays.
license: MIT
metadata:
  display-name: Design systems
  summary: Build semantic themes, type scales and a consistent SVG icon vocabulary.
  author: Kaivian
  version: "2.1.0"
  category: design-system
  tags: design-tokens, color-palette, typography, theme-management, dark-mode
---

# UI Design System & Token Architecture

Create disciplined, multi-theme design token architectures before authoring individual components. Never hardcode arbitrary hex colors, ad-hoc pixel spacing, or random font sizes inside component files.

## Set the Design Baseline

- Honor the product's existing theme. For a new UI, start with CSS custom properties and native controls. Choose the smallest set of roles that distinguishes content, actions, selection, feedback and focus.
- Separate canvas (`background`), inline panels (`surface`), floating panels (`overlay`), form controls (`field-*`), and inset tracks or secondary fields (`fill`). Pair each layer with its foreground and assign surface, field, and overlay shadows by role. Use an accent for the primary action and semantic soft fills for supporting actions and statuses. Measure the resulting color pairs in both themes.
- Use real SVG geometry for every authored icon. Never use emoji in interface copy, decoration or fallbacks. Keep native control indicators and use the same SVG for the same action. Read the [icon guide](./references/iconography.md) for family, alignment and accessible naming.

## Core Workflow

1. **Establish the Domain Personality & Contrast Polarity**
   - Pick **one** dominant neutral base (`slate`, `zinc`, `stone`, or tinted neutral) and **one** primary brand accent, plus **one** optional secondary accent.
   - Use the role names already provided by the project. For a standalone token system, start with these layers:
     - `--bg-canvas` (page base)
     - `--bg-surface` (cards, panels)
     - `--bg-elevated` (popovers, modals, sticky headers)
     - `--bg-subtle` (hover wells, muted badges, zebra rows)
   - Pair every foreground text token (`--fg-primary`, `--fg-secondary`, `--fg-muted`) against its intended surface so contrast passes WCAG AA (`>= 4.5:1` body, `>= 3:1` UI/large text).

2. **Use Three-Tier Semantic Token Naming**
   - **Primitive tokens** (raw values): `--palette-indigo-500`, `--space-4`.
   - **Semantic tokens** (intent): `--color-action-primary`, `--border-subtle`, `--text-danger`.
   - **Component tokens** (scoped overrides, only when needed): `--btn-primary-bg`.
   - Components consume semantic roles directly or through a scoped component alias. Keep structural relationships such as child radius and inset in component CSS. Map a brand or mode at the theme boundary so features can share the same component styles.

3. **Typography & Spacing Rhythm**
   - Use a modular type scale (e.g., `1.200` Minor Third for compact SaaS dashboards; `1.250` Major Third for marketing/editorial) with explicit `line-height` and `letter-spacing` pairs.
   - Start long-form Latin text around `55ch–72ch`, then check the actual script, zoom and content. For a lookup task, make the distinguishing word in each heading easy to spot and keep its answer in the same visual group.
   - For repeated comparisons, align labels, units and values across rows. Use `font-variant-numeric: tabular-nums` where aligning or updating figures helps. Test the hierarchy with a concrete question such as “Which plan bills monthly?” in both themes. Read the [scanning examples](./references/tokens-and-scales.md#visual-search) when choosing which type and spacing roles should stand out.
   - Anchor all spacing on a 4px/8px grid (`4, 8, 12, 16, 24, 32, 48, 64, 96`).

4. **Dark Mode**
   - Choose dark surface and foreground pairs deliberately. Use subtle edge highlights, tonal separation, and restrained shadows to convey elevation on a dark canvas.
   - Adjust brand accents and their foreground pairs based on measured contrast in the rendered theme.

5. **Implementation Targets & Automation**
   - Use the [semantic palette and scales](./references/tokens-and-scales.md) to define paired colors for actual surfaces and states. The optional utility mapping is for projects already using Tailwind.
   - For preference precedence, persistence, first paint, scoped overrides and portaled overlays, use [Managing theme preference and scope](./references/theme-management.md).
   - For W3C Design Tokens JSON handoff and APCA vs. WCAG contrast tuning, see [DTCG handoff and contrast](./references/dtcg-and-handoff.md).
   - Run the zero-dependency scripts inside this skill directory to scaffold contrast-safe tokens (`node ./scripts/generate-tokens.mjs`) or verify rendered CSS pairs (`node ./scripts/check-contrast.mjs path/to/tokens.css`).

## Verification Checklist

For a token edit, trace the changed pairs to their consumers and reuse current measurements for unaffected pairs. Check both resolved themes when a shared role changes.

- [ ] Zero hardcoded hex/rgb values in component code outside token definition files
- [ ] Every foreground/background semantic pair meets `>= 4.5:1` contrast in both light and dark modes
- [ ] Body (`>= 14px–16px`), headings, and `tabular-nums` roles are clearly defined
- [ ] Focus ring token (`--ring-focus`) has `>= 3:1` contrast against adjacent surfaces
