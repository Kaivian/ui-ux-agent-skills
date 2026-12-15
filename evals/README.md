# UI/UX Skill Evaluation Harness

This directory benchmarks automated UI/UX detection across realistic frontend failure modes covered by `ui-ux-agent-skills`.

## Fixtures

| Fixture | Failure Mode | Expected Guardrail / Skill |
| :--- | :--- | :--- |
| `01-dark-contrast-fail.css` | Low-contrast dark-mode text & control border (`< 4.5:1` / `< 3:1`) | `check-contrast.mjs` (`ui-design-system`) |
| `02-clickable-div-and-emoji.html` | Clickable `<div>`, UI emoji decoration, missing `<img alt>` | `static-a11y-lint.mjs` (`a11y-wcag-audit`) |
| `03-suppressed-outline.css` | Suppressed `:focus` outline, `100vh` mobile shell, `transition: all`, raw hex | `static-a11y-lint.mjs` (`a11y-wcag-audit`, `responsive-layout-craft`, `micro-interactions-motion`) |
| `04-heading-skip-and-button.html` | Skipped `<h1> -> <h3>` heading hierarchy, untyped `<button>` | `static-a11y-lint.mjs` (`a11y-wcag-audit`) |
| `05-sticky-focus-obscured.html` | Sticky top bar covering keyboard-focused control without `scroll-padding` | `a11y-wcag-audit` / `browser-evidence.mjs` (WCAG 2.4.11) |
| `06-rtl-overflow-320.html` | Fixed pixel width + physical left padding causing `320px` overflow | `responsive-layout-craft` |
| `07-streaming-scroll-hijack.html` | AI token stream missing user scroll check (`aria-live` on whole stream) | `ai-interface-patterns` |
| `08-vietnamese-diacritic-clip.html` | Tight `line-height: 1` + `overflow: hidden` clipping stacked Vietnamese marks | `ux-writing-i18n` |
| `09-table-selection-unscoped.html` | Table missing `<caption>`, `<th scope>`, and `tabular-nums` alignment | `data-table-design` |
| `10-form-validation-anti-pattern.html` | Placeholder-only inputs missing `<label>` and blocking password paste | `forms-and-flows` / `a11y-wcag-audit` |

## Running Evaluations

```bash
node evals/run-evals.mjs
```
