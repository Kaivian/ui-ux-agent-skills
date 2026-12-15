---
name: design-to-code-handoff
description: Translate Figma designs, design mockups, and component specs into tokenized, responsive, accessible production code. Use when converting Figma frames, variables, Auto Layout, or static mockups into CSS/React/Vue/Svelte components without copying brittle pixels or missing interactive edge states.
license: MIT
metadata:
  display-name: Design-to-code handoff
  summary: Map design variables, Auto Layout, and variants into resilient production UI code.
  author: Kaivian
  version: "2.1.0"
  category: handoff
  tags: design-to-code, figma, handoff, auto-layout, variables, tokens
---

# Design-to-Code Handoff & Mockup Completion

Static design frames capture one happy-path snapshot at fixed canvas coordinates. Shipping that snapshot verbatim produces brittle pixel positioning, raw hex literals, missing keyboard focus states, and overflow when real text arrives.

## Handoff Translation Rules

1. **Map Design Variables Before Copying Values**
   - Bind colors, spacing, typography, and radii to the project's semantic CSS tokens (`--bg-surface`, `--fg-primary`, `--space-4`) or W3C DTCG aliases—never paste hardcoded `#xxxxxx` swatches from inspector panels into components.
   - Verify every paired text/surface and control-border combination in both light and dark modes (or run `check-contrast.mjs`).

2. **Translate Auto Layout to Intrinsic Fluid CSS**
   - Convert fixed frame widths (`width: 420px`) into fluid constraints (`inline-size: min(100%, 26.25rem)`, `minmax(0, 1fr)`), Auto Layout **Hug** into intrinsic sizing (`fit-content`, natural flow), and **Fill container** into `flex: 1` / `1fr` with `min-inline-size: 0` so long content wraps instead of overflowing.
   - Replace stacked spacer frames with explicit `gap` rules on Grid/Flex parents, and inspect component responsiveness at its slot boundary via `@container`.

3. **Convert Variants to Finite APIs & Complete Missing States**
   - Group visual variants by intent (`variant`, `size`, `density`) and named slots rather than creating duplicate components or boolean prop explosions.
   - Clean up exported SVG icons (`viewBox`, `currentColor`, `aria-hidden="true"` when decorative, zero hardcoded `<defs>` ID collisions).
   - Consult [Figma variables and Auto Layout mapping](./references/figma-and-tokens-handoff.md) and systematically fill every state missing from the canvas using the [missing-states checklist](./references/missing-states-checklist.md).

## Verification Checklist

- [ ] Zero raw inspector hex colors or fixed desktop pixel widths copied into component styles
- [ ] All 9 interaction states (`loading`, `empty`, `error`, `disabled`, `focus-visible`, etc.) implemented even when absent from the static mockup
- [ ] Exported SVGs use `currentColor` for functional glyphs and expose proper accessible names when standalone
- [ ] Translated layout holds cleanly across `320px`, `200%` text zoom, `+40%` localized copy, and `dir="rtl"`
