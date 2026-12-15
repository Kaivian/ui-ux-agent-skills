---
description: Structure app navigation, breadcrumbs, command palettes (Cmd/Ctrl+K), and URL-synced faceted search.
---

# /design-nav

Use the installed `navigation-ia-search` skill.

1. Separate global navigation, contextual tabs, and breadcrumbs using native `<a href>` links with `aria-current` on the active view.
2. Consult `references/navigation-shells.md` for responsive sidebar/topbar/bottom-tab shells and master-detail focus/Back restoration.
3. Consult `references/search-and-command-palette.md` for `Cmd/Ctrl+K` ARIA contracts, `AbortController` request cancellation, URL query sync, and zero-result recovery.
