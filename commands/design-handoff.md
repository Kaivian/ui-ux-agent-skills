---
description: Translate a design spec, Figma frame, or static mockup into tokenized, responsive, accessible production code.
---

# /design-handoff

Use the installed `design-to-code-handoff` skill.

1. Map colors, spacing, typography, and radii to existing semantic design tokens rather than copying raw inspector values. Consult `references/figma-and-tokens-handoff.md` for Auto Layout to CSS Grid/Flexbox translation and SVG export hygiene.
2. Audit the design against `references/missing-states-checklist.md` to supply loading, empty, error, disabled, `:focus-visible`, `320px` reflow, `+40%` i18n, RTL, and reduced-motion behavior omitted from static mockups.
