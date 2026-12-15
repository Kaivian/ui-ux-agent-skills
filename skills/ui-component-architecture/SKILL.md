---
name: ui-component-architecture
description: Compose accessible cards, controls, fields, and overlays. Use when editing content hierarchy, deriving nested corner radii, splitting a component API, choosing loading placeholders, or writing actionable errors and toasts.
license: MIT
metadata:
  display-name: Component architecture
  summary: Compose cards, fields and actions with clear boundaries and useful feedback.
  author: Kaivian
  version: "2.1.0"
  category: components
  tags: components, form-ux, edge-states, frontend-craft, design-engineering
---

# UI Component Architecture & Visual Craft

Build components that feel intentionally crafted by a senior design engineer—resilient across every data edge case and cleanly composable across frameworks.

## Compose the Surface and Its Children

- Identify the item, the information needed to decide, and the available actions. Place those in reading order. Let the parent own placement, shared insets and gaps. Let each child own its content, hit area and interaction states.
- Edit the page and its cards together. Name the task in the page heading. Give each card an identifying title, the facts that change the next decision, and a descriptive action where one is needed. Move supporting history into details. Remove introductions, badges and subtitles that repeat the same fact. Keep costs, deadlines and consequences visible at the point of decision.
- Match a child's corner to the parent where two adjacent edges share an inset. A 20px card radius and a 4px total inset produce a 16px child radius at that corner. Use the control's usual radius on free-standing corners. For a worked HTML/CSS example and decisions for fields, rows, overlays and grouped controls, read [Composing components](./references/composing-components.md).
- Keep a single accessible owner for each interaction. A card with multiple actions can have a linked heading and sibling buttons. Use real SVG icons throughout authored UI, including buttons, toasts and empty states. Never use emoji. Give icon-only actions an accessible name.

## Architectural Rules

1. **Complete State Matrix Before "Done"**
   - Never design or code only the happy path (`populated`). Every interactive view and component must explicitly define its applicable states from the **9-State Matrix** in [component-states.md](./references/component-states.md):
     `default`, `hover`, `focus-visible`, `active/pressed`, `disabled`, `loading`, `empty`, `error`, and `success`.
   - Keep button widths stable during `loading` states (overlay spinner or reserve icon space) so adjacent controls never jump.
   - Read [Feedback and recovery](./references/feedback-and-recovery.md) to choose between field errors, persistent messages and toasts, or between a layout-matched skeleton and progress feedback.

2. **Compound Composition Over Prop Explosion**
   - Avoid mega-components with 25 boolean flags (`hasLeftIcon`, `showSubtitleBadge`, `footerVariant`).
   - Use named slots when the caller supplies markup. Use a finite variant when the same structure changes emphasis or density. Keep feature copy, permissions and mutations with the feature that owns them.
   - Forward native attributes, accessible names, events and focus references to the actual control. Work through the [component boundaries example](./references/component-boundaries.md) when factoring repeated UI or deciding which layer owns state and styling.
   - For React/Next.js, Vue/Nuxt, and Svelte 5 attribute-forwarding, slot, and theme-portal specifics, see [Framework companion recipes](./references/framework-recipes.md).

3. **High-Craft Form UX**
   - Keep each question and its label visible together when text wraps or the keyboard opens. Decide who needs to answer it and what the service does with the answer. For example, ask for a delivery phone number only on the fulfillment path that uses it, and explain its use there. Jarrett and Teinaki's workshop calls this inventory a question protocol. [Creating truly accessible forms, SDinGov 2024](https://www.effortmark.co.uk/workshop-accessible-forms-sdingov24/)
   - Validate **on blur** (after user leaves field) or **on submit**—never show aggressive red errors on the very first keystroke while typing (`reward early, punish late`: clear error immediately on valid input).
   - Provide smart `inputmode` (`numeric`, `email`, `tel`, `url`) and `autocomplete` attributes for mobile keyboards and password managers.
   - Place helper hints above or directly below inputs via `aria-describedby`—never hide critical constraints inside disappearing placeholders.
   - For a button inside a scrollable row, keep pressed styling separate from committing the action. Use native button activation. Try a tap, a scroll starting on the button, a release outside with a mouse, and keyboard activation. Confirm that a canceled gesture commits nothing and an intentional activation commits once. Adobe's press implementation handles cancellation and multiple input types explicitly. [React Spectrum press handling](https://github.com/adobe/react-spectrum/blob/main/packages/react-aria/src/interactions/usePress.ts)

4. **Anti-Generic-AI Visual Discipline**
   - Avoid tired visual clichés unless requested by a brand: arbitrary purple-pink gradients, identical 3-card icon grids with glowing neon borders, fake decorative metrics, or bloated padding hiding sparse content.
   - Use crisp typography hierarchy, restrained `1px` structural borders, purposeful whitespace, and real domain microcopy (`"No invoices match 'Q4'"` instead of `"No items found"`).

## Verification Checklist

Choose checks for the state or boundary that changed. Reuse an existing component test when it exercises that transition and asserts its outcome.

- [ ] Every async component handles `loading`, `empty`, and recoverable `error` states
- [ ] Forms support `Enter` submit, preserve inputs on validation failure, and wire `<label>` + `aria-describedby`
- [ ] Buttons preserve width during loading and disable duplicate submissions cleanly
- [ ] Component accepts standard DOM/ARIA attributes and works with keyboard navigation
