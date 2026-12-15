# Table interactions

## Give each value an identity

Give the table a meaningful caption or accessible name. Use column and row headers where they identify cells. For multi-level headers, keep group associations explicit. Splitting a complex table can help if the comparison survives the split. [WAI table guidance](https://www.w3.org/WAI/tutorials/tables/multi-level/)

```html
<table>
  <caption>Overdue invoices</caption>
  <thead>
    <tr>
      <th scope="col">Invoice</th>
      <th scope="col">Due date</th>
      <th scope="col" aria-sort="descending">
        <button type="button">Balance (USD)</button>
      </th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <th scope="row"><a href="/invoices/0072">INV-0072</a></th>
      <td><time datetime="2026-11-30">30 Nov 2026</time></td>
      <td>1,240.00</td>
    </tr>
  </tbody>
</table>
```

In this example the initial sort is largest balance first. Wire the button to sort the full result by the numeric amount, keep focus on the button, update the visible direction indicator and update `aria-sort` on the sorted header. Use a stable tie-breaker across pages and define where missing values belong. A screen reader should announce the header, its direction and the row identity. [WAI sortable table example](https://www.w3.org/WAI/ARIA/apg/patterns/table/examples/sortable-table/) · [GOV.UK numeric tables](https://design-system.service.gov.uk/components/table/)

For a composite data grid, implement one entry point in the tab order and directional movement between cells. Define how the user enters editing, operates a control inside a cell, commits or cancels, and exits the grid. Keep the active row and column identifiable when scrolling or recycling DOM rows. Test with keyboard and a screen reader on the supported platform. [WAI data grid pattern](https://www.w3.org/WAI/ARIA/apg/patterns/grid/)

Exercise both sides of the edit boundary. In a grid with row typeahead, focus a read-only row header and type a letter that matches a different row. Then enter its inline editor and type the same letter. Check the edited value, caret and focused row. Repeat inside a nested editable element if the component supports rich text. Keep the grid's navigation handler out of text entry and IME composition. HeroUI's table tests include matching letters in both editable and navigable cells and show that changing navigation mode can change which element receives them. [HeroUI table tests](https://github.com/heroui-inc/heroui/blob/9828b636597175a6f6e120241611afa57ac651a1/packages/react/tests/components/table/table.test.tsx)

## Filter, act and recover

When a data engine and a UI library share sorting, choose one owner of the ordered list of sort keys. Project its state onto the column header and translate header changes back to the owner. HeroUI's TanStack demo maps a single active column in both directions. In a product with multi-column sorting, expose precedence and preserve the remaining keys when editing a secondary sort. Test the displayed rows, the announced primary sort and the secondary order using two rows with the same primary value. [HeroUI sorting adapter](https://github.com/heroui-inc/heroui/blob/9828b636597175a6f6e120241611afa57ac651a1/apps/docs/src/demos/en/table/tanstack-table.tsx)

| Situation | Expected behavior | Verification |
| --- | --- | --- |
| Search or filter changes | Show the applied values. Reset or clamp pagination to a valid page. While fetching, identify any retained rows as previous results. Only the latest query may update rows, count and totals. | From page 4, narrow the result to one row. Clear the filter before its response arrives. Verify the final result belongs to the cleared query. |
| Select several records | Label the selection scope. Make “Select 25 on this page” distinct from “Select all 184 matching”. Show the affected count and define how a filter change updates or clears the selection. Keep a way to clear it. | Select two records, sort and paginate. Check the same two IDs remain selected or the UI clearly explains a reset. A destructive action must use the displayed scope. |
| Part of a batch fails | Identify the successful, failed and still-pending records. Preserve failed selections when this supports recovery. Retry only eligible failed records. | In a fixture, let one row succeed and one fail. Retry the failure and verify the successful row receives no second action. |
| Rows disappear | Distinguish an empty dataset, no matches and a failed request. After deletion move focus to the next sensible row action, or a surviving control if the page is empty. | Remove the last row on a later page, then try a failed refresh. The displayed range and available next action should still make sense. |

Use row controls for single-record actions and a selection toolbar for batch actions. Give repeated controls a name that includes the record. [Carbon data table guidance](https://carbondesignsystem.com/components/data-table/usage/)

**Check a partially selectable page.** Take a page with three eligible rows and one locked row. Select one eligible row and verify the header checkbox exposes a mixed state. Select the other two and verify the header is checked, the count is three, and the locked row stays clear. Visit the next page and verify its header reflects its own eligible rows. For a native checkbox, set its `indeterminate` property for the mixed state. Keep the affected IDs or query scope independent of the rows currently rendered. With server pagination, an action on all matching records needs a server-supported scope even when only one page is loaded. [TanStack page selection implementation](https://github.com/TanStack/table/blob/v8.21.3/packages/table-core/src/features/RowSelection.ts) · [HeroUI selection indicator test](https://github.com/heroui-inc/heroui/blob/9828b636597175a6f6e120241611afa57ac651a1/packages/react/tests/components/table/table.browser.test.tsx)

## Sticky Headers, Pinned Columns & Table Edge States

- **Sticky Header & Pinned First Column**: Keep sticky headers (`z-index: 2`), pinned leading columns (`z-index: 1`), and their top-start intersection cell (`z-index: 3`) with opaque surface backgrounds. Always pair sticky offsets with `scroll-padding-block-start` and `scroll-padding-inline-start` on the scroll container so tabbing through links inside scrolled rows never hides focus behind the sticky chrome (WCAG 2.4.11).
- **Table Loading, Empty & Error States**: Keep `<thead>` column headers visible during initial loading (render skeleton rows matching cell alignment and `tabular-nums` column widths) and during error/empty states so the table context and filter toolbar never vanish.
- **Density, Column Visibility & CSV Export**: Store density (`compact`, `comfortable`) and hidden columns per view without mutating underlying sort/filter scope. Before exporting, state whether the export covers **selected rows**, **current page**, or **all matching records**, and include active filter metadata.
- **Master-Detail Row Inspection**: When opening a detail drawer from a row, mark the active row (`aria-current="true"` or subtle row highlight), preserve table scroll/filter state behind the drawer, and restore focus to the originating row trigger on `Esc` or close.
