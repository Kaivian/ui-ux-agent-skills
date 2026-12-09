---
description: Audit a screen across themes, component composition, responsive layout, motion, accessibility and UX.
---

# /ui-audit

Perform a full-spectrum UI/UX engineering audit on the specified files, components, or routes:

1. **Design Tokens & Visual Hierarchy**: Check against `skills/ui-design-system/SKILL.md` for hard-coded hex values, inconsistent spacing, dark-mode contrast defects, and weak focal hierarchy.
2. **UX Heuristics & State Matrix**: Apply `skills/ux-audit-heuristics/SKILL.md` and `skills/ui-component-architecture/SKILL.md` to detect missing loading/empty/error states, unclear copy, and high-friction flows.
3. **WCAG 2.2 Accessibility**: Check against `skills/a11y-wcag-audit/SKILL.md` for clickable `<div>`s, missing `<label>`s, focus-ring removal, and small touch targets.
4. **Responsive & Motion Craft**: Check against `skills/responsive-layout-craft/SKILL.md` and `skills/micro-interactions-motion/SKILL.md` for horizontal overflow at `320px`, layout-thrashing animations, and missing `prefers-reduced-motion`.

Return a prioritized `P0`–`P3` action list with exact file locations and ready-to-apply fixes.

Exercise the real task with long content, a rejected write and a filtered list. Verify SVG-only iconography, skeleton alignment and a reachable recovery action after transient feedback disappears.
