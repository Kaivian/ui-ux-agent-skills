# Metrics and drill-down

## Define the question before the panels

For each headline figure, name the population, unit, aggregation, relevant timestamp, time zone, and active filters. For a rate, define the numerator and denominator. For a comparison, state the baseline and whether the change is a percentage or percentage-point difference. If the baseline is zero or the period is incomplete, show a meaningful comparison or explain why it is unavailable.

Choose a line for a trend over time, aligned bars for comparing categories, and a table for exact lookup. Label units and time intervals directly. Use a zero baseline for bars encoding magnitude. Show a missing observation as a gap or a stated estimate. Give the chart a text summary or a tabular path to the same information, including any detail otherwise available only on hover.

**Verify a missing reporting period.** For a daily series, try values of 4, 0, missing and 7 on consecutive dates. The second point belongs on zero. The line should break across the third date when a gap means unknown. If the service omits missing dates, first align the data with the expected reporting calendar. Dropping the missing point connects its neighbors. Configure a D3 line generator with `.defined(d => Number.isFinite(d.value))` for numeric-or-null values and one row per expected date. A lone valid observation after a gap may need a point marker to remain visible. Check the chart, tooltip and detail table against the same four values. [D3 line generator](https://github.com/d3/d3-shape/blob/v3.2.0/src/line.js)

## Work through an example

A collections manager sees **12 overdue invoices totaling USD 8,400** for one account as of the end of November. Selecting the figure should open those invoices with the account, currency and cutoff still apparent. A five-row page can show “5 of 12” and a separate page subtotal. Only a total computed across all 12 records can represent the headline. If the queue uses live balances and the figure uses a month-end snapshot, identify both dates and explain why they can differ.

- Change the account while the chart loads. Keep the new filter visible and apply its result to each panel. Label a panel with its own scope when it intentionally differs. Offer a local retry when one source fails and preserve usable results from the others.
- Drill into an outlier and use Back. Restore the date range, grouping, sort and position when returning to the same view. If the underlying data changed, identify the latest refresh and keep focus on a surviving record.
- On a narrow screen, place the figure next to its period and unit, allow the filter summary to wrap, and retain access to the underlying values. Try a long localized date, a zero total, a missing interval and multiple currencies. Sum amounts across currencies only when the conversion basis is defined and visible.

## KPI Cards, Colorblind-Safe Palettes & Accessible Charts

- **KPI Card Anatomy**: Group four facts cleanly: (1) metric name with population/filter scope, (2) primary figure in `tabular-nums`, (3) comparison delta with directional icon + sign + explicit baseline period (`+12.4% vs. prior 30d` rather than bare green `+12%`), and (4) data freshness timestamp or drill-down link. Show partial-failure or stale-cache warnings locally on the affected card without blanking healthy sibling cards.
- **Colorblind-Safe Series & Redundant Encoding**: Never distinguish chart series by red vs. green alone. Start from an Okabe-Ito-inspired categorical palette (`#0072B2`, `#E69F00`, `#009E73`, `#CC79A7`, `#56B4E9`, `#D55E00`) tested on both light and dark surfaces (`>= 3:1` against background), and pair hue with distinct stroke patterns (solid/dashed/dotted) or point markers (circle/square/triangle).
- **Accessible Charts & Data-Table View**: Give `<svg role="img" aria-labelledby="chart-title chart-desc">` a concise `<title>` and `<desc>` summarizing the primary takeaway, and provide a visible **View as table** toggle or expandable `<details>` table sharing the exact sorted/filtered data values.
