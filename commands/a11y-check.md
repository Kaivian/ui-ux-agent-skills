---
description: Audit keyboard access, SVG control names, focus and status announcements against WCAG 2.2 AA.
---

# /a11y-check

Use the installed `a11y-wcag-audit` skill. A targeted question needs the applicable checks below. A requested conformance audit needs every applicable criterion in scope.

1. Inspect landmarks, heading order, form label bindings (`for`/`aria-describedby`/`aria-invalid`), and live status announcements.
2. Trace keyboard focus through standalone and composite controls. Exercise the composite's internal navigation keys and check focus visibility.
3. Measure contrast for the rendered text size and weight, and for essential control features. Measure pointer hit regions and check SC 2.5.8 exceptions. Report the applicable criterion, level, evidence and reproduction steps for each failure.
4. Inspect the accessible name on each icon-only control and hide decorative SVGs from assistive technology. For workflows with saving, insertion or motion, exercise the affected state. Identify remaining manual screen-reader checks.
