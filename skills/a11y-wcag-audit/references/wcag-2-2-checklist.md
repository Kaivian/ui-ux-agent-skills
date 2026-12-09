# WCAG 2.2 AA/AAA Quick Reference & Widget ARIA Patterns

## WCAG 2.2 New & High-Impact Criteria

| Criterion | Level | Requirement |
| :--- | :--- | :--- |
| **2.4.11 Focus Not Obscured (Min)** | AA | Focused element is not completely hidden by sticky headers, cookie banners, or drawers (`scroll-padding-top`). |
| **2.4.13 Focus Appearance** | AAA | Focus indicator >= 2px perimeter with >= 3:1 contrast change (recommended baseline for AA too). |
| **2.5.7 Dragging Movements** | AA | Any drag-and-drop (kanban, sliders, reordering) must have a single-pointer click/tap alternative (e.g., Up/Down buttons). |
| **2.5.8 Target Size (Minimum)** | AA | Pointer targets are at least `24x24 CSS px` or have sufficient 24px spacing around smaller inline targets. |
| **3.2.6 Consistent Help** | A | Help links/chat triggers stay in consistent relative order across pages. |
| **3.3.7 Redundant Entry** | A | Don't ask users to re-type already provided information in the same session/flow. |
| **3.3.8 Accessible Authentication** | AA | Allow password managers/paste (`autocomplete`, no `onPaste` blocking); avoid cognitive puzzles without alternatives. |

## Widget ARIA Essentials

### Modal Dialog (`role="dialog"`)
- Attributes: `role="dialog"`, `aria-modal="true"`, `aria-labelledby="<title-id>"`, optional `aria-describedby`.
- Keyboard: `Esc` closes, `Tab` cycles inside modal, focus returns to trigger on unmount.

### Tabs (`role="tablist"`)
- Container: `role="tablist"`; triggers: `role="tab"`, `aria-selected="true|false"`, `aria-controls="<panel-id>"`, roving `tabindex` (`0` active, `-1` inactive).
- Panels: `role="tabpanel"`, `aria-labelledby="<tab-id>"`.
- Keyboard: `ArrowLeft`/`ArrowRight` (or `ArrowUp`/`ArrowDown` if vertical), `Home`, `End`.

### Accordion / Disclosure
- Use native `<button aria-expanded="true|false" aria-controls="<panel-id>">` inside a heading (`<h3><button>...</button></h3>`) or native `<details><summary>`.

### Icon-Only Buttons
- Must have an accessible name via `aria-label="Close settings"` or `<span class="sr-only">Close settings</span>`, with `aria-hidden="true"` on the decorative SVG icon.

### Images & SVGs
- Meaningful image: concise descriptive `alt="..."` conveying purpose (not "image of...").
- Decorative image / inline SVG: `alt=""` or `aria-hidden="true" focusable="false"`.
