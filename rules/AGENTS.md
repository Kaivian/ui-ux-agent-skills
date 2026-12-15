# UI/UX Engineering Rules

Apply these standards whenever building, styling, reviewing, or refactoring user interfaces:

Use actual SVG assets for authored icons. Never use emoji in interface copy, feedback or decoration.

1. **Design Tokens First**: Use semantic CSS custom properties or Tailwind `@theme` tokens for surfaces, text, borders, accents, radii, and elevation. Never scatter raw hex values or arbitrary magic numbers.
2. **Complete State Coverage**: Account for default, hover (`@media (hover: hover)`), `:focus-visible`, active, disabled, loading, empty, error, and success states on interactive UI.
3. **WCAG 2.2 Accessibility Baseline**:
   - Prefer native `<button>`, `<a href>`, `<label>`, `<main>`, `<nav>`, and `<dialog>` elements before adding ARIA.
   - Use visible focus, 4.5:1 ordinary text contrast and 3:1 for large text and essential control features. Aim for 44px touch targets. In audits, apply SC 2.5.8 to the actual hit area and check its exceptions.
4. **Responsive & Internationalized Layouts**: Build mobile-first with CSS Grid, Container Queries, `clamp()` fluid typography, `100dvh`, safe-area insets, and logical properties (`margin-inline`, `padding-block`).
5. **Motion** — Prefer CSS opacity and transform transitions for visual continuity. Preserve keyboard behavior, handle interrupted transitions and honor the user's reduced-motion preference.
6. **Tables & Data Views**: Keep row identities unambiguous, align comparable numerals (`tabular-nums`), preserve scoped bulk selection, and link summary metrics to their underlying records (`data-table-design`).
7. **Forms, Navigation & Search**: Validate on blur/submit while preserving drafts, encode search/filter state in URLs, use `<a href>` with `aria-current`, and abort stale async queries (`forms-and-flows`, `navigation-ia-search`).
8. **Microcopy, i18n & AI Streaming**: Use clear Verb + Object labels, allow `+40%` text expansion and stacked-diacritic headroom, never hijack user scroll during AI streaming, and throttle `aria-live` to milestones (`ux-writing-i18n`, `ai-interface-patterns`).
9. **Design-to-Code Handoff**: Map Figma variables and Auto Layout frames into semantic tokens and fluid CSS rather than raw inspector literals, and supply loading/empty/error/focus states omitted in mockups (`design-to-code-handoff`).
10. Load the skill and reference section that answer the task. Reuse current evidence, run the smallest check that resolves an open question, and stop when the requested and project-required checks are covered.
