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

## 4. Responsive Data Table Strategy

Keep the grid track shrinkable with `minmax(0, 1fr)`. Give the table its own horizontal scroll container and place the filter toolbar, result count and pagination outside that container. At 320 CSS px, scroll to the last column, then use Next page. The pager should stay in view and the page itself should keep its width. Give a keyboard-focusable scroll region an accessible name. For item-by-item lookup, a stacked row with visible field labels can use the available space. Preserve aligned columns when the task requires cross-row comparison. [HeroUI table layout and scroll container](https://github.com/heroui-inc/heroui/blob/9828b636597175a6f6e120241611afa57ac651a1/packages/styles/components/table.css)

For resizable columns, test the hit area at both edges of a header in LTR and RTL. Dragging the divider should resize the intended column. Clicking the neighboring sort button should sort once and preserve column width. Provide a single-pointer alternative for resizing, such as a column-width menu, and a keyboard path. Test a wrapped header at high zoom before pinning its width.
