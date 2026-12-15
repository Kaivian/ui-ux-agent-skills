# 12-Point Missing-States Checklist for Static Designs

Design canvases typically omit runtime conditions. Before calling a design handoff complete, verify every item below:

| # | Missing State / Condition | Required Engineering Implementation |
| :--- | :--- | :--- |
| 1 | **Initial Loading** | Layout-matched skeleton preserving exact grid tracks and card aspect ratio (or `aria-busy` inline spinner when geometry varies). |
| 2 | **Empty Collection / Zero Matches** | Distinct copy differentiating "no data yet" (with primary Create CTA) from "no filter matches" (with Clear filters CTA). |
| 3 | **Network / Validation Error** | Preserved user input, inline field hint/error via `aria-describedby`, and local Retry or support route. |
| 4 | **Disabled & Read-Only** | Clear visual contrast differentiation + helper text explaining *why* an action is gated when non-obvious. |
| 5 | **Keyboard Focus (`:focus-visible`)** | Unclipped `>= 2px` high-contrast focus ring (`>= 3:1`), logical Tab order matching reading order, `scroll-padding` for sticky headers. |
| 6 | **Active / Pressed Feedback** | Tactile pressed response (`scale(0.985)` or deeper shade) keeping activation separate from scrolling inside touch lists. |
| 7 | **320px Mobile Reflow** | Zero horizontal page overflow (`scrollWidth <= clientWidth`), `min-width: 0` on flex/grid text tracks, `>= 44x44` comfortable hit targets. |
| 8 | **Text Expansion (`+40%`) & Truncation** | Wrapped action labels and multi-line titles that remain scannable instead of clipping mid-word or overlapping sibling buttons. |
| 9 | **RTL & Mixed Directionality** | Logical CSS properties (`padding-inline`, `margin-inline-start`), directional icon mirroring, and `<bdi>` around IDs/emails. |
| 10 | **200% Text Zoom & Text Spacing** | Relative `rem` / `em` line heights (`>= 1.5` body) and `min-block-size` containers that grow vertically without overlap. |
| 11 | **Reduced Motion (`prefers-reduced-motion`)** | Immediate state swaps without losing focus restoration, scroll position, or confirmation messages. |
| 12 | **Forced Colors (`forced-colors: active`)** | System color borders/outlines preserved on checkboxes, active tabs, focus rings, and status indicators. |
