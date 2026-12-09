---
description: Audit a route and user task in the browser with reproducible steps, screenshots and measured findings. Also supports source-only reviews.
---

# /ui-audit

Use the requested route or component, starting state and user task. If the request names files, find their route, story or existing browser test. For example, on `/invoices`, open the status filter with the keyboard, select Overdue and apply it. State what should change and where focus should land.

1. Open the route using the project's existing browser harness or the host's browser tools. Follow the task and record what actually happens. For Playwright, use the browser evidence reference and recorder bundled with the installed `ux-audit-heuristics` skill. With another browser tool, collect equivalent screenshots or measurements. For a source-only request or an unavailable runtime, cite the file and line and identify the browser checks still needed.
2. Choose checks that could affect this task. Use `ui-design-system` for themes, contrast and hierarchy, `ui-component-architecture` for component states and recovery, `responsive-layout-craft` for overflow and `micro-interactions-motion` for transitions or interruptions. Use `a11y-wcag-audit` for keyboard behavior, hit areas, accessible names and applicable WCAG criteria. Resolve references from each installed skill's directory.
3. At the relevant step, record route, viewport, input, actual result and the affected control. Capture a viewport screenshot for visual issues. For focus, geometry or state, record the browser value that establishes the issue. Replay at the affected size, theme or motion setting when it changes the result. Use a fixture for submissions that need a rejection or retry.
4. Report prioritized P0–P3 findings. Give the impact, expected and observed behavior, shortest reproduction, evidence file or measurement, and a concrete fix. Include the source location when traced and criterion/level for WCAG findings. Link artifacts produced by this run. If the task succeeds, say which path was exercised. Identify untested states and pending manual assistive-technology checks.
