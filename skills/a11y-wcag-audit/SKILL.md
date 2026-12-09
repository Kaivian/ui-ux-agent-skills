---
name: a11y-wcag-audit
description: Audit and remediate web interfaces for WCAG 2.2 Level AA/AAA accessibility compliance, semantic HTML landmarks, ARIA authoring patterns, keyboard navigation, focus management, color contrast, touch target sizing, and screen-reader ergonomics. Use when reviewing UI components, building interactive widgets, fixing accessibility issues, or verifying inclusive UX.
license: MIT
metadata:
  display-name: Accessibility audits
  summary: Check focus, contrast, keyboard paths and accessible names against WCAG 2.2.
  author: Kaivian
  version: "1.0.0"
  category: accessibility
  tags:
    - accessibility
    - wcag-2-2
    - a11y
    - aria
    - keyboard-navigation
---

# Accessibility & WCAG 2.2 AA Audit

Accessibility is an engineering requirement, not an optional coat of paint. Favor **native semantic HTML** over custom ARIA whenever possible ("No ARIA is better than bad ARIA").

## Mandatory Audit & Implementation Rules

1. **Semantic Structure First**
   - Use `<main>`, `<header>`, `<nav>`, `<aside>`, `<footer>` with unique `aria-label` when multiple landmarks of the same type exist.
   - Enforce a single logical `<h1>` per view and sequential heading levels (`h1 -> h2 -> h3`) without skipping ranks for styling.
   - Use `<button type="button">` for actions and `<a href="...">` for navigation—never attach `onClick` to `<div>` or `<span>`.

2. **Keyboard & Focus Integrity (Zero Traps)**
   - Every interactive element must be reachable via `Tab` / `Shift+Tab` in visual reading order.
   - Never remove `:focus-visible` outlines (`outline: none` without a high-contrast replacement is a P0 failure).
   - Use `focus-visible` rings (`>= 2px` solid or offset ring, `>= 3:1` contrast against adjacent colors).
   - For dialogs/drawers: move focus into the dialog on open, trap `Tab` inside while modal is open, close on `Esc`, and **restore focus** to the triggering element on close.
   - Account for WCAG 2.2 **Focus Not Obscured**: sticky headers/footers must not cover focused elements (`scroll-margin-top` / `scroll-padding-top`).

3. **Contrast, Color Independence & Sizing**
   - Body text (`< 18pt` / `< 24px`, or `< 14pt` bold): minimum **`4.5:1`** contrast ratio.
   - Large text (`>= 24px` or `>= 18.67px` bold), icons, borders of inputs, and focus indicators: minimum **`3:1`** contrast ratio.
   - Never rely on color alone for status, errors, or chart series—pair with icons, text labels, or patterns.
   - Interactive targets: minimum **`24x24px`** (WCAG 2.2 2.5.8 Target Size Minimum) and recommended **`44x44px`** on touch interfaces.

4. **Forms, Live Regions & Motion**
   - Every `<input>`, `<select>`, and `<textarea>` must have a programmatic `<label for="...">` (or `aria-labelledby`), plus `aria-describedby` linking hint and error text, and `aria-invalid="true"` when invalid.
   - Announce dynamic async status updates (`toast`, search counts, validation summaries) via `aria-live="polite"` (or `role="alert"` / `aria-live="assertive"` for urgent errors).
   - Respect `@media (prefers-reduced-motion: reduce)` across all transitions and animations.

5. **Deep Checklist**
   - Verify widget-specific ARIA states (`combobox`, `tabs`, `dialog`, `menu`, `accordion`, `table`) against [wcag-2-2-checklist.md](./references/wcag-2-2-checklist.md).

## Composed Controls and Icon Slots

- Check that authored icons render from SVG geometry and that interface labels, status messages and generated content are free of emoji. Verify the accessible name independently of the visual asset.
- Follow focus through the rendered composition. Check that card links and sibling buttons activate independently, a media crop leaves focus rings visible, and zoomed text or a sticky footer cannot obscure the focused control. Preserve trigger, dialog heading and field associations when customizing slots.
- Give an icon-only control an accessible name on the button, such as `aria-label="Close filters"`. Hide decorative SVGs inside labeled controls from assistive technology and keep them outside the tab order. Preserve the action's meaning when a glyph is loading or unavailable.
- Test the interactive hit area independently of the glyph size. Check essential icon contrast against its actual background in light, dark, and interactive states. Pair status icon variants with text or an equivalent programmatic state. Mirror directional icons in RTL when their meaning follows reading direction.

## Verification Steps

1. Inspect DOM landmarks, heading hierarchy, and missing labels/alt attributes.
2. Trace full keyboard-only path (`Tab`, `Enter`, `Space`, Arrow keys, `Esc`).
3. Verify contrast ratios in **both** light and dark themes.
4. Report exact file/line violations with copy-pasteable semantic fixes.
