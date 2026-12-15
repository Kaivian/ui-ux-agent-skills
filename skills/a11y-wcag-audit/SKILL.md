---
name: a11y-wcag-audit
description: Audit and remediate web interfaces for WCAG 2.2 Level AA/AAA accessibility compliance, semantic HTML landmarks, ARIA authoring patterns, keyboard navigation, focus management, color contrast, touch target sizing, and screen-reader ergonomics. Use when reviewing UI components, building interactive widgets, fixing accessibility issues, or verifying inclusive UX.
license: MIT
metadata:
  display-name: Accessibility audits
  summary: Check focus, contrast, keyboard paths and accessible names against WCAG 2.2.
  author: Kaivian
  version: "2.0.0"
  category: accessibility
  tags: accessibility, wcag-2-2, a11y, aria, keyboard-navigation
---

# Accessibility & WCAG 2.2 AA Audit

Accessibility is an engineering requirement, not an optional coat of paint. Favor **native semantic HTML** over custom ARIA whenever possible ("No ARIA is better than bad ARIA").

## Mandatory Audit & Implementation Rules

1. **Semantic Structure First**
   - Use `<main>`, `<header>`, `<nav>`, `<aside>`, `<footer>` with unique `aria-label` when multiple landmarks of the same type exist.
   - Enforce a single logical `<h1>` per view and sequential heading levels (`h1 -> h2 -> h3`) without skipping ranks for styling.
   - Use `<button type="button">` for actions and `<a href="...">` for navigation—never attach `onClick` to `<div>` or `<span>`.

2. **Keyboard & Focus Integrity (Zero Traps)**
   - Follow each task with a keyboard (SC 2.1.1, A). Check that sequential focus preserves meaning and operability (2.4.3, A). In a composite such as a tablist, Tab enters and exits the group. Arrow keys move between tabs. Check Enter or Space for manual activation.
   - Verify a visible keyboard focus indicator (2.4.7, AA). Use a 2px high-contrast ring as a design baseline. The area and contrast-change requirements of Focus Appearance (2.4.13) apply at AAA.
   - For dialogs/drawers: move focus into the dialog on open, trap `Tab` inside while modal is open, close on `Esc`, and **restore focus** to the triggering element on close.
   - Check whether author-created content entirely hides the focused component (2.4.11, AA). Also record partial obstruction if evaluating 2.4.12 at AAA.

3. **Contrast, Color Independence & Sizing**
   - Under SC 1.4.3 (AA), measure ordinary text at 4.5:1 and large text at 3:1. Large starts at 18pt regular or 14pt bold (24 or about 18.67 CSS px). Record font size, weight and the rendered foreground/background. Check exceptions such as inactive controls, logotypes and decorative text.
   - Under SC 1.4.11 (AA), check visual information required to identify active controls, their states and meaningful graphics at 3:1 against adjacent colors. A decorative divider alone does not identify a control.
   - Never rely on color alone for status, errors, or chart series—pair with icons, text labels, or patterns.
   - Under SC 2.5.8 (AA), measure the pointer hit area in CSS pixels. For targets smaller than 24 by 24, check spacing, equivalent control, inline, user agent control and essential exceptions. Use the linked checklist for the spacing test. Prefer 44 by 44 for touch comfort.

4. **Forms, Live Regions & Motion**
   - Every `<input>`, `<select>`, and `<textarea>` must have a programmatic `<label for="...">` (or `aria-labelledby`), plus `aria-describedby` linking hint and error text, and `aria-invalid="true"` when invalid.
   - Announce dynamic async status updates (`toast`, search counts, validation summaries) via `aria-live="polite"` (or `role="alert"` / `aria-live="assertive"` for urgent errors).
   - Respect `@media (prefers-reduced-motion: reduce)` across all transitions and animations.

5. **Deep Checklist & Static Lint**
   - Verify widget-specific ARIA states (`combobox`, `tabs`, `dialog`, `menu`, `listbox`, `tooltip`, `accordion`, `table`) against [wcag-2-2-checklist.md](./references/wcag-2-2-checklist.md).
   - Run the zero-dependency static scanner (`node ./scripts/static-a11y-lint.mjs <target>` inside this skill directory) to catch missing `alt`, `<button>` without `type`, clickable `<div>`s, skipped headings, suppressed focus outlines, and UI emoji.

## Composed Controls and Icon Slots

- Check that authored icons render from SVG geometry and that interface labels, status messages and generated content are free of emoji. Verify the accessible name independently of the visual asset.
- Follow focus through the rendered composition. Check that card links and sibling buttons activate independently, a media crop leaves focus rings visible, and zoomed text or a sticky footer cannot obscure the focused control. Preserve trigger, dialog heading and field associations when customizing slots.
- Give an icon-only control an accessible name on the button, such as `aria-label="Close filters"`. Hide decorative SVGs inside labeled controls from assistive technology and keep them outside the tab order. Preserve the action's meaning when a glyph is loading or unavailable.
- Test the interactive hit area independently of the glyph size. Check essential icon contrast against its actual background in light, dark, and interactive states. Pair status icon variants with text or an equivalent programmatic state. Mirror directional icons in RTL when their meaning follows reading direction.

## Verification Steps

For a targeted fix, check the affected criterion and interaction. For a conformance audit, cover all applicable criteria in the agreed scope. Reserve browser and assistive-technology checks for behavior that needs observation.

1. Inspect DOM landmarks, heading hierarchy, and missing labels/alt attributes.
   On a long page, try finding a specific answer using a screen reader's heading list, then read the content under the chosen heading. Record misleading or indistinguishable headings. In WebAIM's 2026 survey, 67.8% of respondents to this question reported starting with headings. This self-report motivates a task check alongside the applicable WCAG criteria. [WebAIM survey, Finding Information](https://webaim.org/projects/screenreadersurvey11/)
2. Trace full keyboard-only path (`Tab`, `Enter`, `Space`, Arrow keys, `Esc`).
   For author-defined dragging such as reordering a list, also move the same item using taps or clicks alone. Confirm its final position. A keyboard shortcut covers a different input path. Check the exceptions for SC 2.5.7 in the linked checklist.
3. Verify contrast ratios in **both** light and dark themes.
4. For each WCAG finding, give the criterion and level, applicable conditions, route or file, reproduction steps, measured or observed result and fix. Label project conventions separately. State which manual assistive-technology checks remain.
