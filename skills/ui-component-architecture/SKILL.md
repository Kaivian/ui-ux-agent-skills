---
name: ui-component-architecture
description: Architect reusable, accessible UI components with compound composition, a complete 9-state matrix (default, hover, focus, active, disabled, loading, empty, error, success), high-craft form UX, and intentional visual polish free of generic AI template cliches. Use when building React/Vue/Svelte/Web components or refactoring brittle monolithic UIs.
license: MIT
metadata:
  author: Kaivian
  version: "1.0.0"
  category: components
  tags:
    - components
    - form-ux
    - edge-states
    - frontend-craft
    - design-engineering
---

# UI Component Architecture & Visual Craft

Build components that feel intentionally crafted by a senior design engineer—resilient across every data edge case and cleanly composable across frameworks.

## Architectural Rules

1. **Complete State Matrix Before "Done"**
   - Never design or code only the happy path (`populated`). Every interactive view and component must explicitly define its applicable states from the **9-State Matrix** in [component-states.md](./references/component-states.md):
     `default`, `hover`, `focus-visible`, `active/pressed`, `disabled`, `loading`, `empty`, `error`, and `success`.
   - Keep button widths stable during `loading` states (overlay spinner or reserve icon space) so adjacent controls never jump.

2. **Compound Composition Over Prop Explosion**
   - Avoid mega-components with 25 boolean flags (`hasLeftIcon`, `showSubtitleBadge`, `footerVariant`).
   - Prefer clean composable primitives (`<Card><CardHeader /><CardBody /><CardFooter /></Card>`) backed by shared semantic context or CSS data-attributes (`data-variant`, `data-size`, `data-state`).
   - Always forward standard HTML attributes, `className`, `ref`, and ARIA props to the underlying interactive DOM element.

3. **High-Craft Form UX**
   - Top-aligned labels (`12px–14px` medium weight) maximize scan speed on both desktop and mobile.
   - Validate **on blur** (after user leaves field) or **on submit**—never show aggressive red errors on the very first keystroke while typing (`reward early, punish late`: clear error immediately on valid input).
   - Provide smart `inputmode` (`numeric`, `email`, `tel`, `url`) and `autocomplete` attributes for mobile keyboards and password managers.
   - Place helper hints above or directly below inputs via `aria-describedby`—never hide critical constraints inside disappearing placeholders.

4. **Anti-Generic-AI Visual Discipline**
   - Avoid tired visual clichés unless requested by a brand: arbitrary purple-pink gradients, identical 3-card icon grids with glowing neon borders, fake decorative metrics, or bloated padding hiding sparse content.
   - Use crisp typography hierarchy, restrained `1px` structural borders, purposeful whitespace, and real domain microcopy (`"No invoices match 'Q4'"` instead of `"No items found"`).

## Verification Checklist

- [ ] Every async component handles `loading`, `empty`, and recoverable `error` states
- [ ] Forms support `Enter` submit, preserve inputs on validation failure, and wire `<label>` + `aria-describedby`
- [ ] Buttons preserve width during loading and disable duplicate submissions cleanly
- [ ] Component accepts standard DOM/ARIA attributes and works with keyboard navigation
