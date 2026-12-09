---
name: responsive-layout-craft
description: Engineer responsive, fluid web layouts using mobile-first CSS Grid/Subgrid, Container Queries (@container), clamp() fluid spacing and typography, safe-area insets, CSS logical properties for RTL support, and zero Cumulative Layout Shift (CLS) guards. Use when designing page shells, dashboards, bento grids, responsive navigation, or fixing mobile overflow issues.
license: MIT
metadata:
  author: Kaivian
  version: "1.0.0"
  category: layout
  tags:
    - responsive-design
    - css-grid
    - container-queries
    - rtl-support
    - mobile-first
---

# Responsive Layout & Fluid Architecture

Design layouts that adapt intrinsically to container space and viewport constraints rather than scattering brittle media-query breakpoints.

## Core Layout Rules

1. **Mobile-First & Zero Horizontal Overflow**
   - Build single-column mobile layout (`320px–390px`) first; enhance progressively upward.
   - Guard against grid/flex blowout: always set `min-width: 0` on grid/flex children containing long text, code blocks, or tables.
   - Use `overflow-x: clip` (preferred over `hidden`, which breaks `position: sticky`) on outer page wrappers only after fixing root width offenders.
   - Use `min-height: 100dvh` (not `100vh`) for full-viewport app shells so mobile browser address bars never clip bottom controls.

2. **Intrinsic Grid & Container Queries**
   - Use `grid-template-columns: repeat(auto-fit, minmax(min(100%, 280px), 1fr))` for responsive card grids without hardcoding media breakpoints.
   - Use CSS **Container Queries** (`container-type: inline-size`) for reusable cards, widgets, and sidebars so a component adapts to *its slot* whether placed in a narrow sidebar or wide main canvas.
   - Use CSS **Subgrid** (`grid-template-rows: subgrid`) so multi-card grids align titles, descriptions, and footer CTAs across columns cleanly.

3. **Fluidity, Safe Areas & Logical RTL**
   - Scale hero headlines and section gaps smoothly with `clamp(min, preferred, max)`.
   - Use CSS **logical properties** (`padding-inline`, `margin-block`, `inset-inline-start`, `border-inline-end`) instead of `left`/`right` so RTL locales (`ar`, `he`) work automatically.
   - Honor notched mobile devices on fixed headers/bottom bars via `env(safe-area-inset-top)` and `env(safe-area-inset-bottom)`.

4. **Zero Cumulative Layout Shift (CLS)**
   - Always supply explicit `aspect-ratio` or `width` / `height` attributes on images, embeds, and skeletons before content loads.
   - Reserve scrollbar gutter stability with `scrollbar-gutter: stable` on scrollable panels.

5. **Pattern Library**
   - Copy tested CSS shells (App Shell, Bento Grid, Subgrid Cards, Sticky Table Wrapper) from [layout-patterns.md](./references/layout-patterns.md).

## Verification Checklist

- [ ] No unintended horizontal scroll at `320px`, `375px`, `768px`, `1280px`, `1440px`
- [ ] Flex/grid children with text truncation or code use `min-width: 0`
- [ ] Reusable widgets respond to `@container` rather than assuming viewport width
- [ ] Media/skeleton placeholders reserve explicit `aspect-ratio` to keep CLS near `0`
