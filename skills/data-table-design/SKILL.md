---
name: data-table-design
description: Design and review data tables, work queues, editable grids and analytical dashboards. Use when people need to find or compare records, apply filters, act on a selection, or trace a summary metric to the rows behind it.
license: MIT
metadata:
  display-name: Tables & data screens
  summary: Design tables and dashboards for comparison, bulk actions and drill-down.
  author: Kaivian
  version: "1.1.0"
  category: data-views
  tags: data-tables, data-grids, dashboards, sorting, filters, bulk-actions
---

# Tables and data-heavy screens

Start with a question the person can answer using the data. “Which overdue invoice has the largest outstanding balance?” calls for comparable amounts, an overdue filter, an unambiguous row identity and a route to the invoice. Build the columns and controls around that task.

## Choose the surface

- Use a semantic HTML table for scanning records and comparing exact values across rows. A sort button, row link or checkbox can live inside a native table. Choose a composite grid when the task needs cell-to-cell keyboard navigation or spreadsheet-style editing. Test what happens when a cell editor and grid navigation both recognize the same keystroke. For editing, mixed selection and sorting, use [Table interactions](./references/table-interactions.md).
- Use a chart for a trend or distribution, a summary for a decision-relevant figure, and a detail view for the records and exceptions that explain it. Define how filters, periods and units travel between them. For analytical screens, use [Metrics and drill-down](./references/analytical-screens.md).

## Keep the data legible

1. Choose a recognizable row identifier and put the attributes people compare in a consistent order. Put units in headers when shared, and label mixed units at the value. Align comparable quantities to the inline end with tabular numerals. Format identifiers as text so leading zeros survive. Use explicit states for zero, unknown and unavailable values.
2. Set density using representative records: a wrapped name, a negative amount, a large value and a translated action. Keep the row identity, value and unit visually associated at high zoom. Show a status in words as well as any color cue.
3. On a narrow screen, preserve the comparison task. A horizontally scrollable table can retain aligned columns. Give the scroll area a discoverable name and keyboard access when needed, keep overflow local, and check that a pinned column leaves space for the values. A stacked row works for item-by-item lookup when its field labels remain visible.
4. Choose pagination or virtualization according to volume and the task. Keep the sort and filters over the entire agreed dataset. Use stable record IDs for focus, selection and edits as rows move. When only part of the dataset is available, expose the scope of counts and totals.

## Verify through a real task

At desktop and 320 CSS px, find a record with the keyboard, compare it with another, open it and return to the same context. Change a filter while a previous request is pending. Verify the visible rows, count and active filter agree when the requests settle. For multi-select, name the records affected across a page boundary before executing an action in a fixture. For a dashboard, reproduce one displayed figure from its underlying records or explain the difference in scope.
