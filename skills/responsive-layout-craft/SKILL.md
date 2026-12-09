---
name: responsive-layout-craft
description: Engineer responsive, fluid web layouts using mobile-first CSS Grid/Subgrid, Container Queries (@container), clamp() fluid spacing and typography, safe-area insets, CSS logical properties for RTL support, and zero Cumulative Layout Shift (CLS) guards. Use when designing page shells, dashboards, bento grids, responsive navigation, or fixing mobile overflow issues.
license: MIT
metadata:
  display-name: Responsive layout
  summary: Fit real content into grids, narrow panels and layouts that adapt to their container.
  author: Kaivian
  version: "1.2.0"
  category: layout
  tags: responsive-design, css-grid, container-queries, rtl-support, mobile-first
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
   - Reserve media and embed dimensions before loading. A skeleton should use the final component's responsive tracks, type metrics and media slots. When only the container is predictable, keep it stable and use a local loading status.
   - Reserve scrollbar gutter stability with `scrollbar-gutter: stable` on scrollable panels.

5. **Pattern Library**
   - Copy tested CSS shells (App Shell, Bento Grid, Subgrid Cards, Sticky Table Wrapper) from [layout-patterns.md](./references/layout-patterns.md).

## Adapt Compositions to Their Container

- Test the same compact toolbar with touch and a fine pointer. Viewport width tells you how much fits. It cannot tell you how someone will activate a control on a touchscreen laptop. Keep essential actions available without hover and use pointer media queries only to enhance the base layout. [MDN pointer media feature](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/pointer)
- In a timed Android tapping game, Henze and colleagues recorded over 120 million touches and found errors varied with target size and screen position. For neighboring row actions, measure the actual hit areas, then try tapping either action and starting a scroll there on a representative device. Increase the gap or wrap the actions if the neighboring command fires. Record the input and device tested. Emulation can verify geometry but physical use is needed to assess grip and reach. [Henze et al., MobileHCI 2011](https://nhenze.net/uploads/100000000-Taps-Analysis-and-Improvement-of-Touch-Performance-in-the-Large.pdf)
- Let card content and form fields shrink within grid tracks. Keep labels and descriptions readable when density changes. Move button groups onto multiple lines or stack their actions when localized labels no longer fit, preserving the decision order and touch target size.
- Choose the transition by shrinking the actual slot until the longest title, trailing action and required gaps compete. Test the same component in a sidebar and a grid on the same viewport. See the [container and card-grid examples](./references/layout-patterns.md) for slot ownership and fallback order.
- Anchor Select and Popover to their triggers. Use the trigger width as a minimum when the available space permits, cap the panel to the available width, and let a long list scroll within its own bounded region. Test collision handling and long item labels in narrow containers.
- Use centered dialogs for focused decisions and bottom drawers for narrow-screen tasks that benefit from an edge-attached panel. Fit overlays to the dynamic viewport, account for safe-area insets and the on-screen keyboard, and keep dismissal and primary actions reachable while the body scrolls. Preserve shared state and accessible titles when changing placement or presentation.

## Verification Checklist

- [ ] Check overflow at the reported width and around the layout transition affected by the change. Include 320px reflow for a new responsive layout and any widths the project requires.
- [ ] Flex/grid children with text truncation or code use `min-width: 0`
- [ ] Reusable widgets respond to `@container` rather than assuming viewport width
- [ ] Loading and populated layouts align at narrow and wide sizes, including when optional media disappears
