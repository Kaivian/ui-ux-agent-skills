# Search & Command Palette (`Cmd/Ctrl+K`) Patterns

## Global Search & Command Palette Contract

- Expose a visible search trigger button showing its shortcut hint (`Search...` + `<kbd>Ctrl K</kbd>` or `<kbd>Cmd K</kbd>`) so discoverability does not depend on memorizing shortcuts.
- On `Cmd/Ctrl+K` (or `/` when focus is NOT inside an editable input, `<textarea>`, or `contenteditable` element — respecting WCAG 2.1.4), open a modal dialog containing:
  1. Labeled combobox/search input (`role="combobox"`, `aria-autocomplete="list"`, `aria-expanded="true"`, `aria-controls="cmd-results"`, `aria-activedescendant`).
  2. Grouped `role="listbox"` results (`Recent`, `Pages`, `Actions`) with clear category headings (`role="group"` + `aria-labelledby`).
  3. Visible footer legend of keyboard keys (`Up/Down` move, `Enter` run, `Esc` close).
- Keyboard behavior: `ArrowUp`/`ArrowDown` move active option (wrapping cleanly), `Enter` executes active option and closes (restoring focus unless navigating to a new page), `Esc` clears query first if non-empty or closes modal and restores focus to trigger.

## Faceted Search, Async Debouncing & Zero-Result Recovery

- **Debouncing + AbortController**: Wait `180–250ms` after typing before firing remote search requests (skip debounce on explicit submit or facet toggle). Pass an `AbortSignal` and track a monotonic `requestId`; discard stale responses that settle after a newer query started.
- **Loading Stability**: Keep previous visible results dimmed slightly or show a subtle local status (`Updating results...`) without collapsing the result container height while typing.
- **Removable Filter Chips**: Render each active filter as a button with a clear accessible name (`Remove Status: Overdue filter`) and move focus to the search input or **Clear all filters** control when the last chip is removed.
- **Zero-Result Recovery**: Show the exact query/filters that produced zero matches (`No invoices match "Q4" with Status: Paid`), suggest relaxing a specific active filter, and provide a one-click **Clear filters** button.
