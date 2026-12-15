# Responsive Layout Patterns Reference

## 1. Intrinsic Auto-Fit Card Grid (Zero Breakpoints)

Use a grid when the records share a reading pattern. Choose the minimum track width by fitting a realistic title, value, controls and insets. The minimum below is an example. The collection owns track widths and gaps, while each card owns internal spacing.

```css
.card-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 17.5rem), 1fr));
  gap: clamp(1rem, 2vw, 1.5rem);
}

/* Use this variant on direct grid children with header, body and footer slots. */
.card-grid > .card--aligned {
  display: grid;
  grid-row: span 3;
  grid-template-rows: subgrid;
  gap: 0.75rem;
  min-width: 0;
}
```

Use the three-row variant when all three slots participate in comparisons across a row. For mixed card anatomies, use normal flex-column cards and an auto block-start margin on the footer. Let cards expand for long content and translated labels. Subgrid needs the card itself to span the parent tracks, so account for any wrapper that becomes the direct grid child.

## 2. Container-Adaptive Component

```css
.widget-slot {
  container-type: inline-size;
  container-name: widget;
}

.stat-card {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  min-inline-size: 0;
  overflow-wrap: anywhere;
}

.stat-card__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}
.stat-card__actions > * {
  min-inline-size: 0;
  max-inline-size: 100%;
  white-space: normal;
  overflow-wrap: anywhere;
}

@container widget (min-width: 26rem) {
  .stat-card {
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
  }
}
```

Place `.stat-card` **inside** `.widget-slot`. The wrapper measures the available inline space and the query changes the descendant. Start stacked, then use a row once the value, actions and gap fit side by side. The 26rem switch is illustrative. Keep the same DOM and tab order at both sizes.

| Constraint | Adaptation to check |
| --- | --- |
| Narrow sidebar on a wide screen | Keep title, summary and actions in reading order. Wrap secondary actions or give each a row when labels need the width. |
| Wide grid with a mixture of content lengths | Let body text grow and align comparable actions at the end of stretched cards. Keep short standalone cards at their natural height. |
| Long unbroken value or 200% text | Let the text track shrink and break long identifiers. Keep button labels visible. Allow a true data table or code block to scroll locally. |
| RTL or optional media | Align using logical edges. Keep navigation arrows directional, preserve non-directional status symbols and release the media track when the slot is absent. |

## 3. Modern Sticky App Shell (`100dvh` + Safe Area)

```css
.app-shell {
  display: grid;
  grid-template-rows: auto 1fr auto;
  min-height: 100dvh;
}

.app-header {
  position: sticky;
  inset-block-start: 0;
  z-index: 40;
  padding-block-start: max(0.75rem, env(safe-area-inset-top));
  padding-inline: clamp(1rem, 3vw, 2rem);
}
```

## 4. Responsive Data Table Strategy & Sticky Table Wrapper

Keep the grid track shrinkable with `minmax(0, 1fr)`. Give the table its own horizontal scroll container and place the filter toolbar, result count and pagination outside that container. At 320 CSS px, scroll to the last column, then use Next page. The pager should stay in view and the page itself should keep its width. Give a keyboard-focusable scroll region an accessible name. For item-by-item lookup, a stacked row with visible field labels can use the available space. Preserve aligned columns when the task requires cross-row comparison. [HeroUI table layout and scroll container](https://github.com/heroui-inc/heroui/blob/9828b636597175a6f6e120241611afa57ac651a1/packages/styles/components/table.css)

```css
.table-scroll {
  overflow: auto;
  max-block-size: min(70dvh, 40rem);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-md);
  scroll-padding-block-start: 2.75rem;
  scroll-padding-inline-start: 10rem;
}

.table-scroll thead th {
  position: sticky;
  inset-block-start: 0;
  z-index: 2;
  background: var(--bg-elevated);
}

.table-scroll :is(th, td):first-child {
  position: sticky;
  inset-inline-start: 0;
  z-index: 1;
  background: var(--bg-surface);
}

.table-scroll thead th:first-child {
  z-index: 3;
}
```

For resizable columns, test the hit area at both edges of a header in LTR and RTL. Dragging the divider should resize the intended column. Clicking the neighboring sort button should sort once and preserve column width. Provide a single-pointer alternative for resizing, such as a column-width menu, and a keyboard path. Test a wrapped header at high zoom before pinning its width.

## 5. Bento Grid (Asymmetric Editorial & Dashboard Grid)

Use `grid-auto-flow: dense` sparingly when cards can swap order without confusing keyboard Tab sequence; otherwise place featured spans explicitly in DOM order so visual reading matches focus order.

```css
.bento-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: var(--space-4);
}

@media (min-width: 48rem) {
  .bento-grid {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
  .bento-card--wide { grid-column: span 2; }
  .bento-card--tall { grid-row: span 2; }
}
```

## 6. Collapsible App Shell & Dynamic Viewport Units

- **Viewport unit selection**: Use `100svh` for above-the-fold hero sections that must stay steady when mobile browser toolbars appear/hide; use `100dvh` for full-viewport app shells, bottom drawers, and fixed overlays; avoid raw `100vh` (clips bottom bars on mobile Safari/Chrome).
- **Virtual keyboard & sticky bars**: When an input inside a bottom sheet or chat composer opens the mobile soft keyboard, listen to `window.visualViewport` (or set `<meta name="viewport" content="width=device-width, initial-scale=1, interactive-widget=resizes-content">` where supported) so fixed action bars stay above the keyboard rather than disappearing behind it.
- **Container Query Units**: Prefer `cqi` / `cqb` inside `@container` components (`font-size: clamp(1rem, 4cqi, 1.5rem)`) when typography scales with the slot rather than the viewport.
- **CSS Anchor Positioning**: For menus and tooltips anchored to triggers near viewport edges, pair `anchor-name` / `position-anchor` with `position-try-fallbacks: flip-block, flip-inline;` and measure fallback collisions when native anchor positioning is unavailable.
- **Responsive Media & Zero CLS**: Provide explicit `width`, `height`, or `aspect-ratio` on `<img>`/`<video>`, use `srcset` + `sizes` for responsive raster images, set `fetchpriority="high"` on the primary hero visual, and `loading="lazy"` on below-the-fold media.

```css
.workspace-shell {
  display: grid;
  grid-template-rows: auto 1fr;
  min-block-size: 100dvh;
}

@media (min-width: 60rem) {
  .workspace-shell {
    grid-template-columns: minmax(14rem, 17rem) minmax(0, 1fr);
    grid-template-rows: auto 1fr;
  }
  .workspace-nav {
    grid-row: 1 / -1;
    border-inline-end: 1px solid var(--border-subtle);
  }
}
```
