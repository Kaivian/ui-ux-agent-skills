# UI/UX Agent Skills — Gemini CLI Extension Context

Load the skill and reference section that answer the task. Reuse current evidence and run the smallest check needed to verify the change. Expand coverage when a remaining question, the user or the project requires it.

Use actual SVG assets for authored icons. Never use emoji in interface copy, feedback or decoration.

1. **Design Tokens (`ui-design-system`)**: Define semantic light/dark color, surface, border, typography, and spacing variables before implementing components.
2. **UX Heuristics (`ux-audit-heuristics`)** — Define the task, inspect what the person can find, choose and recover, and ground P0–P3 findings in observed evidence.
3. **Accessibility (`a11y-wcag-audit`)**: Enforce WCAG 2.2 AA semantics, keyboard navigation, `aria-describedby` form errors, and WCAG contrast thresholds for the rendered text size and control state.
4. **Responsive Layout (`responsive-layout-craft`)**: Use mobile-first Grid/Subgrid, `@container` queries, `100dvh`, and logical CSS properties (`inline`/`block`).
5. **Motion (`micro-interactions-motion`)** — Map page and component state changes before adding motion. Prefer CSS opacity or transform transitions and preserve focus and the final state under reduced motion.
6. **Components (`ui-component-architecture`)**: Design composable compound components covering all 9 lifecycle states and accessible form validation.
7. **Tables and dashboards (`data-table-design`)** — Preserve row identity, selection scope and the relationship between a summary metric and its underlying records.
8. **Forms and flows (`forms-and-flows`)** — Validate on blur/submit, retain answers across Back/Refresh, and support paste + `autocomplete` (WCAG 3.3.7/3.3.8).
9. **Navigation and search (`navigation-ia-search`)** — Use real `<a href>` links with `aria-current`, sync filters to the URL, and abort stale search requests cleanly.
10. **UX writing and i18n (`ux-writing-i18n`)** — Write Verb + Object copy, tolerate `+40%` text expansion and Vietnamese/CJK/Thai line-height, and isolate mixed-direction tokens with `<bdi>`.
11. **AI and streaming UX (`ai-interface-patterns`)** — Yield auto-scroll immediately when users scroll up, retain partial output on Stop, gate sensitive tools behind approvals, and throttle `aria-live` milestones.
12. **Design-to-code handoff (`design-to-code-handoff`)** — Map Figma variables and Auto Layout into semantic tokens and fluid CSS rather than raw pixels, and implement missing runtime states.
