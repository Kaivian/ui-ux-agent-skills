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

## Filter, act and recover

| Situation | Expected behavior | Verification |
| --- | --- | --- |
| Search or filter changes | Show the applied values. Reset or clamp pagination to a valid page. While fetching, identify any retained rows as previous results. Only the latest query may update rows, count and totals. | From page 4, narrow the result to one row. Clear the filter before its response arrives. Verify the final result belongs to the cleared query. |
| Select several records | Label the selection scope. Make “Select 25 on this page” distinct from “Select all 184 matching”. Show the affected count and define how a filter change updates or clears the selection. Keep a way to clear it. | Select two records, sort and paginate. Check the same two IDs remain selected or the UI clearly explains a reset. A destructive action must use the displayed scope. |
| Part of a batch fails | Identify the successful, failed and still-pending records. Preserve failed selections when this supports recovery. Retry only eligible failed records. | In a fixture, let one row succeed and one fail. Retry the failure and verify the successful row receives no second action. |
| Rows disappear | Distinguish an empty dataset, no matches and a failed request. After deletion move focus to the next sensible row action, or a surviving control if the page is empty. | Remove the last row on a later page, then try a failed refresh. The displayed range and available next action should still make sense. |

Use row controls for single-record actions and a selection toolbar for batch actions. Give repeated controls a name that includes the record. [Carbon data table guidance](https://carbondesignsystem.com/components/data-table/usage/)
