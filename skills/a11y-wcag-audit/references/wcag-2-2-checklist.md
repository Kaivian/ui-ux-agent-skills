# WCAG 2.2 AA/AAA Quick Reference & Widget ARIA Patterns

## WCAG 2.2 New & High-Impact Criteria

| Criterion | Level | Requirement |
| :--- | :--- | :--- |
| **2.4.11 Focus Not Obscured (Min)** | AA | Focused element is not completely hidden by sticky headers, cookie banners, or drawers (`scroll-padding-top`). |
| **2.4.13 Focus Appearance** | AAA | Focus indicator >= 2px perimeter with >= 3:1 contrast change (recommended baseline for AA too). |
| **2.5.7 Dragging Movements** | AA | Check that the same function can be performed with a single pointer without dragging, unless dragging is essential or the user agent determines the functionality and the author has left it unmodified. For a board, try selecting a card and tapping its destination. [W3C guidance](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html) |
| **2.5.8 Target Size (Minimum)** | AA | Measure the active hit area. For each undersized target, center a 24 CSS px diameter circle on its bounding box. The spacing exception applies if that circle intersects neither another target nor the corresponding circle of another undersized target. Also check equivalent controls, inline targets, user agent controls and essential presentation. [W3C guidance](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) |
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
- Tab enters on the selected tab and exits the tablist. Horizontal arrows move focus between horizontal tabs. Vertical lists use Up/Down. For manual activation use Enter or Space. Home and End are optional. [W3C Tabs Pattern](https://www.w3.org/WAI/ARIA/apg/patterns/tabs/)

### Accordion / Disclosure
- Use native `<button aria-expanded="true|false" aria-controls="<panel-id>">` inside a heading (`<h3><button>...</button></h3>`) or native `<details><summary>`.

### Icon-Only Buttons

- Must have an accessible name via `aria-label="Close settings"` or `<span class="sr-only">Close settings</span>`, with `aria-hidden="true"` on the decorative SVG icon.

### Range filters and timeline windows

- Give each adjustable endpoint its own name, current value and effective bounds. Expose human-readable units when the numeric value alone is ambiguous. Keep the tab order stable and update the dependent thumb's bounds when its neighbor moves. Try keyboard adjustment to each limit and a tap-only or field-based alternative for a custom drag control. [WAI multi-thumb slider pattern](https://www.w3.org/WAI/ARIA/apg/patterns/slider-multithumb/)
- A fixed-width window and two adjustable endpoints have different outcomes. For a 30-second window on a two-minute track, moving the window to the end should yield 1:30–2:00. When editing one endpoint, the other should stay put within the product's duration constraints. If an annotation is separately actionable, activating it should only perform its labeled task. Check keyboard focus and the announced value after each action.

### Images & SVGs
- Meaningful image: concise descriptive `alt="..."` conveying purpose (not "image of...").
- Decorative image / inline SVG: `alt=""` or `aria-hidden="true" focusable="false"`.
