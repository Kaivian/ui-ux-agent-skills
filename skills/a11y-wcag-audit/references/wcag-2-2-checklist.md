# WCAG 2.2 AA/AAA Quick Reference & Widget ARIA Patterns

## WCAG 2.2 Core & High-Impact Criteria (Level A / AA / AAA)

| Criterion | Level | Requirement & Verification Check |
| :--- | :--- | :--- |
| **1.4.3 Contrast (Minimum)** | AA | Ordinary text `>= 4.5:1`; large text (`>= 18pt` / `24px` regular, or `>= 14pt` / `18.67px` bold) `>= 3:1` against composited background. |
| **1.4.4 Resize Text** | AA | Text scales to `200%` without assistive tech and without losing content or functionality; avoid `px` line-heights or fixed container heights on text. |
| **1.4.10 Reflow** | AA | Content reflows cleanly at `320 CSS px` width (and `256 CSS px` height for horizontal layouts) with zero two-dimensional scrolling except essential tables/maps. |
| **1.4.11 Non-text Contrast** | AA | Interactive control boundaries, state indicators (checked/selected/focus), and meaningful chart graphics maintain `>= 3:1` against adjacent colors. |
| **1.4.12 Text Spacing** | AA | Layout tolerates `line-height: 1.5`, paragraph spacing `2x`, letter spacing `0.12em`, and word spacing `0.16em` with no clipped or overlapping text. |
| **1.4.13 Content on Hover or Focus** | AA | Tooltips/popovers opened on hover or focus are **dismissible** (`Esc`), **hoverable** (pointer can move onto tooltip), and **persistent** until dismissed. |
| **2.1.1 Keyboard** | A | All interactive tasks work via keyboard alone without requiring specific keystroke timing. |
| **2.1.4 Character Key Shortcuts** | A | Single-character shortcuts can be turned off, remapped, or are active only when the relevant component has focus. |
| **2.4.1 Bypass Blocks** | A | Provide a skip link (`Skip to main content`) as the first focusable control, or clear landmark regions (`<main>`, `<nav>`). |
| **2.4.7 Focus Visible** | AA | Every keyboard-focusable element displays a clear visible focus indicator. |
| **2.4.11 Focus Not Obscured (Min)** | AA | Focused element is never completely hidden by sticky headers, cookie banners, or drawers (`scroll-padding-top` / `scroll-padding-bottom`). |
| **2.4.13 Focus Appearance** | AAA | Focus indicator `>= 2px` perimeter with `>= 3:1` contrast change (recommended baseline for AA too). |
| **2.5.3 Label in Name** | A | Visible text on a button, link, or input label appears verbatim at the start of its programmatic accessible name (`aria-label`). |
| **2.5.7 Dragging Movements** | AA | Every drag-based action (reordering, slider, split pane) has a single-pointer non-drag equivalent (buttons, steppers, or tap-to-place). [W3C guidance](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html) |
| **2.5.8 Target Size (Minimum)** | AA | Active hit area is `>= 24x24 CSS px` or centered 24px spacing circle intersects no other target (prefer `44x44` for touch comfort). [W3C guidance](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) |
| **3.2.6 Consistent Help** | A | Help links, docs, and support triggers appear in the same relative order across pages. |
| **3.3.1–3.3.4 Errors & Prevention** | A/AA | Identify error fields in text (`aria-describedby`), describe how to fix, and provide confirmation/undo/review for legal or destructive commits. |
| **3.3.7 Redundant Entry** | A | Never ask users to re-type already provided information in the same session/flow. |
| **3.3.8 Accessible Authentication** | AA | Allow password managers and paste (`autocomplete`, no `onPaste` blocking); avoid cognitive puzzles without passkey/email-link alternatives. |
| **4.1.2 Name, Role, Value** | A | Custom controls expose semantic role, programmatic accessible name, and live state (`aria-expanded`, `aria-selected`, `aria-checked`). |
| **4.1.3 Status Messages** | AA | Async feedback (`role="status"` / `aria-live="polite"`) announces outcomes without stealing keyboard focus. |

## Widget ARIA Essentials

### Skip Link (`2.4.1`)
- Place `<a class="skip-link" href="#main">Skip to main content</a>` as the first element inside `<body>`, targeting `<main id="main" tabindex="-1">`.
- Visually hide off-canvas (`transform: translateY(-200%)`) and reveal at `:focus` (`transform: none`) with high contrast and `z-index` above sticky headers.

### Modal Dialog (`role="dialog"`)
- Prefer native `<dialog>` with `showModal()`, or use `role="dialog"`, `aria-modal="true"`, `aria-labelledby="<title-id>"`, optional `aria-describedby`.
- Keyboard: `Esc` closes, `Tab` cycles inside modal (inert background), focus enters dialog on open and **restores** to trigger on close.

### Combobox (`role="combobox"`)
- Input uses `role="combobox"`, `aria-autocomplete="list"`, `aria-expanded="true|false"`, `aria-controls="<listbox-id>"`, `aria-activedescendant="<active-option-id>"`.
- Popup list uses `role="listbox"` with `role="option"` children (`aria-selected="true|false"`).
- Keyboard: `ArrowDown`/`ArrowUp` move active option (`aria-activedescendant`) keeping DOM focus in input; `Enter` commits; `Esc` closes popup (second `Esc` clears query if desired); never steal spacebar for selection while typing. [WAI Combobox Pattern](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/)

### Menu & Menubar (`role="menu"`)
- Action menus only (not site navigation): trigger has `aria-haspopup="menu"`, `aria-expanded`, `aria-controls`.
- Popup container has `role="menu"`; items use `role="menuitem"`, `role="menuitemcheckbox"`, or `role="menuitemradio"` with roving `tabindex`.
- Keyboard: `ArrowDown`/`ArrowUp` cycle items, `Home`/`End` jump ends, `Enter`/`Space` activate and close, `Esc` closes and restores focus to trigger. [WAI Menu Pattern](https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/)

### Listbox (`role="listbox"`)
- Use for custom select or multi-select when native `<select>` cannot meet formatting needs.
- Keep selection (`aria-selected`) distinct from active keyboard focus (`aria-activedescendant` or roving `tabindex`).
- Support single-character typeahead (debounced `500ms`) without firing commit when typing a space inside a multi-word option.

### Tabs (`role="tablist"`)
- Container: `role="tablist"`; triggers: `role="tab"`, `aria-selected="true|false"`, `aria-controls="<panel-id>"`, roving `tabindex` (`0` active, `-1` inactive).
- Panels: `role="tabpanel"`, `aria-labelledby="<tab-id>"`.
- `Tab` enters on the selected tab and exits the tablist. `ArrowLeft`/`ArrowRight` move between horizontal tabs; `ArrowUp`/`ArrowDown` for vertical lists. Use `Enter`/`Space` for manual activation when panel loading is expensive. [WAI Tabs Pattern](https://www.w3.org/WAI/ARIA/apg/patterns/tabs/)

### Accordion / Disclosure
- Use native `<button aria-expanded="true|false" aria-controls="<panel-id>">` inside a heading (`<h3><button>...</button></h3>`) or native `<details><summary>`.

### Tooltip vs. Popover (`1.4.13`)
- **Tooltip** (`role="tooltip"`, `aria-describedby` on trigger): plain supplemental text only, never contains interactive buttons/links, dismisses on `Esc`, stays open when hovered.
- **Popover**: interactive surface triggered by click (`aria-expanded`, `aria-controls` or HTML `popovertarget`), manages focus intentionally, closes on `Esc` and outside click.

### Switch & Radio Group
- **Switch**: `<button type="button" role="switch" aria-checked="true|false">`; conveys immediate on/off binary state without form submit; toggle on `Space` and `Enter`.
- **Radio Group**: `<fieldset><legend>...</legend>` with native `<input type="radio">`; `Tab` enters/exits the group, Arrow keys move and select.

### Data Table vs. Interactive Grid
- **Table** (`<table>` + `<caption>` + `<th scope="col|row">` + `aria-sort`): use for reading, sorting, and row links/checkboxes.
- **Grid** (`role="grid"`): use only when spreadsheet cell-to-cell keyboard navigation and inline cell editing are required; trap grid Arrow keys only in navigation mode, never inside an active text input or IME composition.

### Toast / Live Region (`4.1.3`)
- Mount `role="status"` (`aria-live="polite"`) or `role="alert"` (`aria-live="assertive"`) **empty on initial page load**, then inject message text on update.
- Never place interactive recovery buttons exclusively inside a timed toast that auto-dismisses; keep a persistent action near the affected region.

### Icon-Only Buttons & SVGs
- Icon-only buttons require a programmatic name via `aria-label="..."` matching any visible label (2.5.3) or `<span class="sr-only">...</span>`, with `aria-hidden="true" focusable="false"` on the decorative SVG.
- Meaningful standalone image: concise descriptive `alt="..."` conveying purpose. Decorative image: `alt=""`.

### Range Filters & Timeline Windows
- Give each adjustable endpoint its own name, current value, and effective bounds (`aria-valuemin`, `aria-valuemax`, `aria-valuenow`, `aria-valuetext` with units).
- Provide a single-pointer / input-field alternative for any dragged slider thumb (SC 2.5.7). [WAI multi-thumb slider pattern](https://www.w3.org/WAI/ARIA/apg/patterns/slider-multithumb/)
