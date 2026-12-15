# Microcopy & Tone Patterns

## Before-and-After Copy Transformations

| Surface | Weak / Ambiguous Copy | Clear, Actionable Copy |
| :--- | :--- | :--- |
| Primary CTA | `Submit` / `OK` | `Create workspace` / `Pay $24.00` |
| Destructive modal | `Are you sure? [Cancel] [Yes]` | `Revoke API key "prod-sync"? Existing integrations using this key will stop immediately. [Keep key] [Revoke key]` |
| Empty table | `No items found.` | `No overdue invoices match "Acme". Adjust your date range or clear filters.` + `[Clear filters]` |
| Validation error | `Invalid input.` | `Enter a start date before the end date (YYYY-MM-DD).` |
| Network failure | `Error 502: Bad Gateway` | `We could not reach the export service. Your selected rows are still intact—try exporting again.` |
| Unsaved changes | `Leave page? [No] [Yes]` | `Discard unsaved changes to "Billing settings"? [Stay on page] [Discard changes]` |

## Consistency & Scannability Principles

- **One Concept, One Term**: Pick either `Remove` (detach from list/team) or `Delete` (permanently destroy) and apply it identically across tooltips, menus, dialogs, and toast confirmations.
- **Front-Load Distinguishing Words**: Put the deciding keyword first (`Save draft`, `Publish invoice`, `Export CSV`) so screen-reader users and scanners recognize the action in the first two words.
- **Keep Instructions Visible**: Put constraints (`Must be at least 12 characters`, `PDF or PNG up to 10 MB`) in persistent helper text wired with `aria-describedby`—never solely inside placeholders or after an error happens.
