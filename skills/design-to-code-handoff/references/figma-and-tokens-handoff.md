# Figma Variables, Auto Layout & SVG Export Handoff

## Mapping Figma Auto Layout to CSS

| Design Inspector Property | Anti-Pattern to Reject | Production CSS Equivalent |
| :--- | :--- | :--- |
| Frame `Fill container` | `width: 100%;` without shrink guard | `flex: 1; min-inline-size: 0;` or `minmax(0, 1fr)` inside CSS Grid |
| Frame `Hug contents` | Hardcoded height `height: 44px;` | `min-block-size: var(--target-comfortable);` so multi-line translations expand cleanly |
| `Fixed` card width `380px` | `width: 380px;` (breaks `320px` mobile) | `inline-size: 100%; max-inline-size: 23.75rem;` (or grid track `minmax(min(100%, 18rem), 1fr)`) |
| `Space between` + spacer rects | Empty `<div class="spacer" />` | `justify-content: space-between; gap: var(--space-3);` |
| Absolute badge inside card | `top: 12px; right: 12px;` | `inset-block-start: var(--space-3); inset-inline-end: var(--space-3);` |

## Variables & Token Extraction

- Map Figma **Primitives** (`blue/700`, `gray/900`) only inside token definitions (`tokens.css` / W3C DTCG JSON); reference **Semantic** tokens (`--bg-surface`, `--accent-primary`) inside feature code.
- Check dark-mode Figma collections separately: Figma surface shadows often vanish on dark canvases unless paired with a subtle `1px` border (`var(--border-subtle)`) or elevated surface luminance step.

## SVG Icon Export Hygiene

1. Ensure every exported SVG retains a square `viewBox` (`0 0 24 24`) and explicit dimensions or responsive `inline-size`/`block-size` so CSS layout does not collapse.
2. Replace hardcoded stroke/fill hexes on functional icons with `currentColor` so hover, disabled, and dark-mode color swaps work automatically.
3. Strip duplicate `<clipPath id="a">` or `<mask id="b">` identifiers across repeated icons—inline SVG ID collisions break icons when a second component mounts on the same page.
