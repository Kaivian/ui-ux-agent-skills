---
name: micro-interactions-motion
description: Design CSS-first motion for navigation, component handoffs and newly created records. Use when directing attention, tuning reveal order and duration, or handling pending, interrupted and reduced-motion states.
license: MIT
metadata:
  display-name: Interaction & motion
  summary: Guide attention through navigation, new content and interrupted transitions.
  author: Kaivian
  version: "1.1.0"
  category: motion
  tags: micro-interactions, css-animations, view-transitions, performance, reduced-motion
---

# Motion for navigation and components

Give the user a reason to track something: an item opens into its detail view, a panel belongs to a trigger, or a pending action reaches an outcome. Keep unrelated content still. A focus ring, validation message or fast route replacement can appear immediately.

## Define the transition before styling it

1. Name the stable start, the triggering event, and the stable destination. Account for intermediate application states such as waiting for data and for visual phases such as entering or leaving. Focus, selection and pending may coexist.
2. Identify the element that carries continuity. Use one primary cue, such as a small translation from a trigger or a crossfade within a fixed content region. Start around 4–8 CSS pixels for local travel. Keep typography stable and use an ease-out arrival with a shorter departure. Add a second moving element only when it conveys a separate relationship.
3. Specify when the action commits, where focus goes, and which controls accept input during the handoff. An interrupted transition must settle on the latest valid state. Keep navigation, submission and dismissal independent of animation completion.
4. Start with the fully usable static states. Use CSS pseudo-classes, native open states, transitions or keyframes for interpolation. Use JavaScript for routing, data ownership, a native API call or a gesture that needs live coordinates. Limit continuous work to the active gesture.

Use [transition lifecycles](./references/transition-lifecycles.md) to trace a route change, component replacement, overlay or async action. For newly created rows and posts, follow the [collection insertion sequence](./references/collection-insertion.md). Use [CSS motion recipes](./references/motion-curves.md) for timing, disclosure, page navigation and reduced motion.

## Direct attention in reading order

Choose the first thing the person needs to notice for this event. On entry to an invoice page, place the invoice identity, amount and due date together. Let that group lead the reveal. Supporting history can arrive together just behind it. After a failed save on the same page, leave the heading still and give the changed field or recovery message priority.

Set DOM order, heading weight, spacing and contrast so the sequence still reads clearly in a static screenshot and on mobile. Keep essential text, focused controls and the primary action usable from the first render. Overlap related entrances. Give a secondary group a short offset only if it clarifies where to look next. Skip per-item delays across a long list.

Test what someone can recover after looking away. For example, change a delivery method while the total recalculates. Once movement ends, the selected method and revised amount should still be identifiable together. When animating sorted data, also check that the person can track the same item through the change. See the [perception checks](./references/transition-lifecycles.md#noticing-a-change) for both cases.

## Verify the cost and the outcome

- Prefer opacity and transform for movement. Layout is appropriate when a disclosure changes document flow. Apply the final layout once and animate only a small indicator when repeated layout would move many descendants. Large snapshots, blur, shadows and retained compositing layers can consume frame time or memory.
- Record the same interaction with motion enabled and disabled on a representative slower device or with CPU throttling. Inspect frame intervals, repeated layout and paint, and response to the next input. At 60 Hz a frame is about 16.7 ms; at 120 Hz it is about 8.3 ms. If the effect causes missed frames, reduce the animated area or remove the effect and recheck.
- Replay with keyboard input, two rapid activations, Back during navigation, a failed or late request, and reduced motion. Verify focus, scroll, the final visible item and its accessible state. The reduced-motion path should reach that same result immediately with a static progress cue if needed.
