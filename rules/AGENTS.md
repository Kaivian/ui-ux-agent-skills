# UI/UX Engineering Rules

Apply these standards whenever building, styling, reviewing, or refactoring user interfaces:

Use actual SVG assets for authored icons. Never use emoji in interface copy, feedback or decoration.

1. **Design Tokens First**: Use semantic CSS custom properties or Tailwind `@theme` tokens for surfaces, text, borders, accents, radii, and elevation. Never scatter raw hex values or arbitrary magic numbers.
2. **Complete State Coverage**: Account for default, hover (`@media (hover: hover)`), `:focus-visible`, active, disabled, loading, empty, error, and success states on interactive UI.
3. **WCAG 2.2 Accessibility Baseline**:
   - Prefer native `<button>`, `<a href>`, `<label>`, `<main>`, `<nav>`, and `<dialog>` elements before adding ARIA.
   - Maintain `>= 4.5:1` body text contrast, `>= 3:1` UI border/icon contrast, visible `:focus-visible` rings, and `>= 24x24px` (`44x44px` preferred on touch) targets.
4. **Responsive & Internationalized Layouts**: Build mobile-first with CSS Grid, Container Queries, `clamp()` fluid typography, `100dvh`, safe-area insets, and logical properties (`margin-inline`, `padding-block`).
5. **Motion** — Prefer CSS opacity and transform transitions for visual continuity. Preserve keyboard behavior, handle interrupted transitions and honor the user's reduced-motion preference.
6. **Progressive Disclosure**: Activate the relevant UI/UX skill (`ui-design-system`, `ux-audit-heuristics`, `a11y-wcag-audit`, `responsive-layout-craft`, `micro-interactions-motion`, `ui-component-architecture`) when deeper guidelines or checklists are needed.
