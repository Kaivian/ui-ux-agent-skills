# Composing components

## A card with an inset action

Start with the user's decision. For an invoice, the heading identifies the record, the amount and due date support the decision, and the footer holds the next action. Keep the title and related facts on one text alignment line. Give the footer its own inset when the action should follow the card contour. Omit empty sections so their padding and gaps disappear too.

On a page titled “Invoices,” a card can read “Invoice 1042,” “$240 due 15 January,” and “Review invoice.” A subtitle explaining that this is an invoice adds another line to scan. Put payment history in the detail view. If payment is overdue or a fee applies, keep that fact beside the amount. Try reading just the headings, values and actions in a narrow column. The reader should still know which invoice needs attention and why.

```html
<article class="invoice-card">
  <div class="invoice-card__details">
    <h2>Invoice 1042</h2>
    <p>$240.00 due on <time datetime="2027-01-15">15 January</time></p>
  </div>
  <form class="invoice-card__footer" action="/invoices/1042/review" method="get">
    <button class="action" type="submit">Review invoice</button>
  </form>
</article>
```

```css
/* Put shared defaults in the theme. System colors also work on an unthemed page. */
:root {
  --radius-panel: var(--radius-lg, 1.25rem);
  --radius-control: var(--radius-md, 0.5rem);
  --line-width: 1px;
  --space-1: 0.25rem;
  --space-2: 0.5rem;
  --space-4: 1rem;
  --target-comfortable: 2.75rem;
}

.invoice-card {
  --edge-inset: var(--space-1); /* Measured between the two outer border edges. */
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  min-inline-size: 0;
  padding: max(0px, calc(var(--edge-inset) - var(--line-width)));
  border: var(--line-width) solid var(--border-subtle, GrayText);
  border-radius: var(--radius-panel);
  background: var(--bg-surface, Canvas);
  color: var(--fg-primary, CanvasText);
}

.invoice-card__details {
  display: grid;
  align-content: start;
  gap: var(--space-1);
  padding: calc(var(--space-4) - var(--edge-inset));
  padding-block-end: 0;
  overflow-wrap: anywhere;
}
.invoice-card__details > * { margin: 0; }
.invoice-card__details p { color: var(--fg-secondary, CanvasText); }
.invoice-card__footer { margin-block-start: auto; }
.action {
  box-sizing: border-box;
  min-block-size: var(--target-comfortable);
  padding: var(--space-2) var(--space-4);
  border: var(--line-width) solid currentColor;
  border-radius: var(--radius-control);
  background: var(--accent-primary, ButtonFace);
  color: var(--fg-on-accent, ButtonText);
  font: inherit;
  overflow-wrap: anywhere;
}
.action:disabled { color: GrayText; background: ButtonFace; }
@media (hover: hover) {
  .action:enabled:hover { background: var(--accent-primary-hover, ButtonFace); }
}
.action:enabled:active { background: var(--accent-primary-pressed, ButtonFace); }
.invoice-card__footer > .action {
  --corner-at-edge: max(0px, calc(var(--radius-panel) - var(--edge-inset)));
  inline-size: 100%;
  border-end-start-radius: var(--corner-at-edge);
  border-end-end-radius: var(--corner-at-edge);
}
.action:focus-visible { outline: 2px solid var(--ring-focus, Highlight); outline-offset: 2px; }
```

With a 16px root font, this gives a 20px outer radius and a 4px inset (1px border + 3px padding). Both **bottom** corners of the full-width button are 16px. Its top corners sit beside content and keep the ordinary control radius. The details start 16px from the card's outside edge. In a stretched grid row, the auto margin keeps the footer low while a longer sibling grows. A standalone card takes its natural height.

## Which corners follow the parent?

| Arrangement | Geometry decision |
| --- | --- |
| Uniform inset around an image, inner panel or track | Derive each adjoining corner with `max(0px, outer radius − total inset)`. Include the parent border, padding and any gap or child margin between the two visible edges. Repeat from the immediate enclosing surface for deeper nesting. |
| Different inline and block insets | A circular child corner cannot be concentric on both axes. Align the insets if the contour matters, or use an elliptical corner with horizontal and vertical radii reduced by the corresponding distances. Check short controls where the browser scales overlapping corner radii to fit. |
| Small button beside text in a padded footer | Keep its normal control or pill radius. Match its baseline, gap and hit area to its siblings. A button aligned to only one edge has no shared corner with the card. |
| Bleeding media above a card body | Give the media wrapper the two adjoining top corners, accounting for the border. Crop the image inside that wrapper. Leave the interactive surface and focus outlines unclipped. |
| Joined controls | Keep internal seams straight, draw one separator, and round the exposed ends. In RTL use logical start/end corners. If the group must wrap, switch to separate spaced controls or a stacked group with new end corners. |

## Compose other common surfaces

| Composition | Distribution, emphasis and adaptation |
| --- | --- |
| Results row with a leading icon and trailing action | Reserve the icon and action footprints. Give the text track `minmax(0, 1fr)`. Align multiline copy at the start. Move metadata under the title before the action crowds it. A heading link and a sibling menu button remain separate tab stops. |
| Form inside a panel | Give labels and controls a common start edge. Put units next to their value and hint/error text next to its field. Keep label-to-control spacing tighter than field-to-field spacing. Share columns only while both labels and errors fit. A validation message grows the panel in normal flow. |
| Choice field | Use a labeled native select for a short list of fixed options. If the task calls for a searchable picker, keep the query, highlighted option and committed value distinct. Keep the active option visible as results scroll. Escape dismisses the popup and focus returns to the field. |
| Media card or collection tile | Reserve the media aspect ratio. Keep price, title and primary action readable with missing media and a two-line title. Put text on a solid surface when photo contrast varies. Use a link for navigation and a separate button for save. |
| Dialog or drawer | Let the heading name the task, let the body scroll when height is scarce, and keep actions reachable with zoom and the keyboard open. Use a distinct floating surface. On very short viewports allow the whole panel to scroll if fixed regions would consume the body. |
| Toolbar and list | Group controls by the records they affect. Keep selection count and bulk actions together. Let filters wrap in DOM order. For an empty filtered list, keep filters and their reset action reachable. |
| Tabs and inset tracks | Give the track one inset surface and the selected item a contrasting fill or indicator. Keep selection distinct from keyboard focus. For many sections, allow local scrolling that brings the active tab into view. |

Check the assembly with one optional slot removed, a wrapped action label, keyboard focus on the edge control and a long record next to a short one. Changing the outer radius, border width or spacing scale should preserve the intended relationships.

## Native `<dialog>`, Segmented Control & Toast Queue

### Native `<dialog>` Modal & Drawer Pattern
Prefer `<dialog>.showModal()` for modal tasks so top-layer stacking, `Esc` dismissal, background inertness, and focus restoration work natively. Pair `@starting-style` (guarded by `prefers-reduced-motion`) with `overscroll-behavior: contain` on the scrollable dialog body so scrolling inside the modal never leaks to the page behind it.

```css
dialog.panel {
  margin: auto;
  max-inline-size: min(32rem, calc(100vw - 2rem));
  max-block-size: min(85dvh, 42rem);
  padding: 0;
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-lg);
  background: var(--bg-elevated);
  color: var(--fg-primary);
  overscroll-behavior: contain;
}
dialog.panel::backdrop { background: var(--bg-scrim, rgb(0 0 0 / 50%)); }
```

### Segmented Control vs. Tabs
- Use **Tabs** (`role="tablist"`) when switching between full content panels (`tabpanel`).
- Use a **Segmented Control** (`role="radiogroup"` + native radio inputs, or `<button aria-pressed>` group for view filters) when toggling a display mode or filter (e.g., `Monthly` vs. `Annual`, `List` vs. `Grid`) within the same view. Give the shared outer track `--radius-md` and `--space-1` padding, and compute the active pill radius as `calc(var(--radius-md) - var(--space-1))`.

### Toast Queue Architecture
- Cap simultaneous visible toasts (typically `<= 3`) and deduplicate repeated status alerts by action key.
- Pause auto-dismiss timers on pointer hover (`pointerenter`) and keyboard focus (`focusin`), and never dismiss critical errors or unique Undo actions before the user can reach them (or keep recovery available in the affected panel).
- Announce routine confirmations once via a persistent `role="status"` (`aria-live="polite"`) container rather than moving focus into the toast.
