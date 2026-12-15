# Navigation Shells, Breadcrumbs & Route Patterns

## Choosing the Navigation Shell

| Product Shape | Recommended Shell | Mobile Adaptation (`< 48rem`) |
| :--- | :--- | :--- |
| Focused marketing or docs site (`4–7` top links) | Sticky top bar + optional in-page table of contents | Top bar with brand, theme/search trigger, and `<details>`/drawer menu |
| SaaS workspace (`6–15` sections + workspace switcher) | Collapsible left sidebar (`<nav aria-label="Primary">`) | Off-canvas drawer triggered by Menu button (`aria-expanded`), restoring focus on `Esc` |
| Mobile-first consumer/field app (`3–5` primary hubs) | Left rail on desktop (`>= 60rem`) | Fixed bottom tab bar (`<= 5` items, text + SVG icon, `env(safe-area-inset-bottom)`) |

- Keep workspace/account switching clearly separated from destination navigation so people never mistake changing organization for visiting a subpage.
- Respect `scroll-padding-block-start` on `<html>` matching sticky header height so in-page anchor links and keyboard focus never tuck beneath the fixed header (WCAG 2.4.11).

## Breadcrumbs & Master-Detail Split Views

- Render breadcrumbs inside `<nav aria-label="Breadcrumb"><ol>...</ol></nav>`. Make every ancestor an `<a href>` link and render the current page as plain text (or link with `aria-current="page"`), using CSS or `aria-hidden="true"` SVG dividers (`/` or chevron) hidden from screen readers.
- For master-detail panes (inbox, log viewer, settings split):
  - On desktop, show list and detail side by side with `min-width: 0` on both tracks and `aria-current="true"` on the selected list item.
  - On narrow screens, navigate to a dedicated detail route/view with an explicit Back link preserving list scroll and filters.

## Modal Route vs. Inline Drawer vs. Full Page

- Use a **full page** for deep tasks, shareable URLs, multi-section forms, or flows where users compare content or switch browser tabs.
- Use a **side drawer / modal dialog** for quick edits, record previews, or single-step confirmations where preserving the underlying list context helps orientation. If opened via URL (`?preview=inv-1042`), handle `Esc` and Back consistently to close the overlay and return focus to the originating row trigger.
