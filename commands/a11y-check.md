---
description: Audit keyboard access, SVG control names, focus and status announcements against WCAG 2.2 AA.
---

# /a11y-check

Execute a targeted WCAG 2.2 Level AA audit using `skills/a11y-wcag-audit/SKILL.md` and `skills/a11y-wcag-audit/references/wcag-2-2-checklist.md`:

1. Inspect landmarks, heading order, form label bindings (`for`/`aria-describedby`/`aria-invalid`), and live status announcements.
2. Check keyboard operability (`Tab`, `Enter`, `Space`, `Esc`, arrow navigation) and `:focus-visible` ring contrast.
3. Flag contrast violations (`< 4.5:1` text / `< 3:1` UI) and small touch targets (`< 24x24px`).
4. Inspect the accessible name on each icon-only control and hide decorative SVGs from assistive technology. Verify a failed save, insertion and reduced-motion path. Report observed issues separately from remaining manual screen-reader checks.
