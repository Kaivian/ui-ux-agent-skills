---
name: navigation-ia-search
description: Architect information architecture, responsive app navigation shells, breadcrumbs, command palettes (Cmd/Ctrl+K), faceted search, and URL-synchronized filter state. Use when organizing multi-page products, fixing lost context on navigation, or building search and filter experiences.
license: MIT
metadata:
  display-name: Navigation & search
  summary: Structure intuitive app shells, breadcrumbs, command palettes, and URL-backed search.
  author: Kaivian
  version: "2.1.0"
  category: navigation
  tags: navigation, information-architecture, command-palette, search, url-state
---

# Navigation, Information Architecture & Search

People rarely arrive wanting to learn your menu hierarchy—they want to locate a specific record, compare options, or return to work in progress without losing filters or scroll position.

## Architectural Rules

1. **Clear Hierarchy & Active Orientation**
   - Separate **global app navigation** (top-level sections), **local contextual navigation** (tabs/sub-nav inside a section), and **breadcrumbs** (hierarchical ancestry).
   - Mark the active destination semantically with `aria-current="page"` (or `"step"` / `"location"`) paired with a visual indicator that does not rely on color alone.
   - Use real `<a href="...">` links for every routeable view so middle-click, Open in New Tab, and link previews work natively.

2. **URL as Source of Truth**
   - Encode active search queries, facet filters, sort keys, tab selection, and page number in URL query parameters (`?q=invoice&status=overdue&page=2`) using `history.replaceState` for rapid filter updates and `pushState` for distinct navigation steps.
   - Pressing browser **Back** from a detail view must restore the exact filter state, list order, and scroll/focus position.

3. **Search, Command Palettes & Stale Request Safety**
   - Cancel or ignore superseded async search requests (`AbortController` + request sequence counter) so a slow earlier query never overwrites a newer query's results.
   - Expose active filters as removable chips alongside a **Clear all filters** action, and turn zero-result views into actionable recovery (show which filters matched zero records + one-click reset).

4. **Pattern References**
   - Read [Navigation shells and route patterns](./references/navigation-shells.md) for responsive sidebar/topbar/bottom-tab shells, breadcrumbs, master-detail views, and modal routes.
   - Read [Search and command palette patterns](./references/search-and-command-palette.md) for `Cmd/Ctrl+K` ARIA contracts, async debouncing, keyboard navigation, and zero-result recovery.

## Verification Checklist

- [ ] Every navigation destination is a real `<a href>` with `aria-current="page"` on the active item
- [ ] Primary navigation reflows cleanly from desktop sidebar/header to mobile drawer or bottom tabs (`<= 5` items) without overflow
- [ ] Search & filter parameters survive reload and browser Back/Forward navigation
- [ ] Rapid search queries abort stale requests cleanly and announce match counts without stealing input focus
