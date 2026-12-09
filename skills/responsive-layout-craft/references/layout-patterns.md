# Responsive Layout Patterns Reference

## 1. Intrinsic Auto-Fit Card Grid (Zero Breakpoints)

```css
.card-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 17.5rem), 1fr));
  gap: clamp(1rem, 2vw, 1.5rem);
}

/* Aligned internal rows across cards using Subgrid */
.card {
  display: grid;
  grid-row: span 3;
  grid-template-rows: subgrid;
  gap: 0.75rem;
  min-width: 0;
}
```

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
}

@container widget (min-width: 26rem) {
  .stat-card {
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
  }
}
```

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

- Never squish 8+ table columns into unreadable 1-word-per-line slivers on mobile.
- Either wrap tables in a horizontally scrollable container (`overflow-x: auto; -webkit-overflow-scrolling: touch;`) with a subtle scroll shadow **and** `tabindex="0"` + `aria-label`, OR collapse secondary columns into key-value stacked cards below `40rem`.
