---
name: micro-interactions-motion
description: Craft purposeful, accessible UI micro-interactions and animations using GPU-composited properties, duration/easing tokens, optimistic UI updates, shimmer skeletons, View Transitions API, and strict prefers-reduced-motion compliance. Use when polishing interaction feel, adding state transitions, reducing perceived latency, or fixing janky animations.
license: MIT
metadata:
  author: Kaivian
  version: "1.0.0"
  category: motion
  tags:
    - micro-interactions
    - css-animations
    - view-transitions
    - performance
    - reduced-motion
---

# Micro-Interactions & Purposeful Motion

Motion exists to **orient users, communicate spatial hierarchy, and confirm state changes**—never to delay task completion or distract from content.

## Core Principles

1. **GPU-Composited Properties Only (60/120fps)**
   - Animate **only** `transform`, `opacity`, `clip-path`, or lightweight `filter` effects (`will-change` used sparingly on active transitions, never globally).
   - **Never** animate layout-thrashing properties (`width`, `height`, `top`, `left`, `margin`, `padding`). For accordions/collapsibles, use CSS Grid `grid-template-rows: 0fr -> 1fr` or discrete height transitions with `@starting-style`.

2. **Speed & Timing Discipline**
   - Users experience UI sluggishness whenever routine micro-interactions exceed `300ms`:
     - **Instant feedback** (hover, focus ring, button press): `75ms–120ms`
     - **State transitions** (dropdowns, tooltips, switches): `150ms–200ms`
     - **Spatial overlays** (modals, drawers, route view transitions): `220ms–300ms`
   - **Asymmetric enter/exit**: elements enter slightly slower with `ease-out` (`cubic-bezier(0.16, 1, 0.3, 1)`) and exit faster with `ease-in` so dismissal feels snappy.

3. **Perceived Performance Patterns**
   - **Optimistic UI**: Update toggles, likes, and inline edits immediately in UI state; show subtle rollback error toast only if the request fails.
   - **Skeleton Loaders**: Display skeletons only if loading exceeds ~`150ms` (prevent flash of skeleton on fast responses) and match the exact target layout geometry to prevent CLS.
   - **Tactile Press**: Subtle `active:scale-[0.98]` or `translateY(1px)` on buttons provides clear physical confirmation.

4. **Mandatory Reduced Motion Support**
   - Always include `@media (prefers-reduced-motion: reduce)` turning positional slides/bounces into instant swaps or gentle `opacity` fades (`<= 150ms`).
   - Reference full CSS motion tokens, `@starting-style`, and View Transitions snippets in [motion-curves.md](./references/motion-curves.md).

## Verification Checklist

- [ ] No animated layout properties (`width`, `height`, `top`, `left`, `margin`)
- [ ] Routine transitions stay within `100ms–300ms`
- [ ] `@media (prefers-reduced-motion: reduce)` disables spatial/scale motion cleanly
- [ ] Animations never block rapid repeat clicks or keyboard navigation
