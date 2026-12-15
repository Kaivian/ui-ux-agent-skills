# Multi-Step Wizards & Draft Recovery

## Step Anatomy & Navigation

- **Explicit Progress**: Show step number, total steps, and named current step (`Step 2 of 4: Shipping address`) in a semantic `<nav aria-label="Checkout steps"><ol>...</ol></nav>` with `aria-current="step"` on the active item.
- **Back Navigation & Review**: Allow moving back to completed steps without losing downstream entries unless an upstream change genuinely invalidates dependent selections (in which case preview what will reset before committing). Provide a dedicated **Review** step before irreversible commits.
- **One Primary Goal per Step**: Keep each step focused on a coherent decision (e.g., Account -> Workspace -> Billing) rather than arbitrary pagination of unrelated questions.

## Autosave, Draft Persistence & Unsaved Guard

| Situation | Required Behavior |
| :--- | :--- |
| User edits a long multi-step form | Persist draft locally (`sessionStorage` / IndexedDB) or via debounced server save (`500–1000ms`), displaying subtle status (`Draft saved at 14:22` or `Saving...` / `Saved`). |
| Conditional reveal (`[type="radio"]` reveals nested section) | Reveal inline directly beneath the triggering choice in normal DOM order; do not steal focus away from the radio/checkbox control. |
| User clicks Cancel or navigates away with dirty state | Check `isDirty`; if unmodified, exit immediately. If modified without save, show an accessible confirmation dialog naming what will be lost (`Discard unsaved invoice edits?`). |
| Step commit fails (`422` / `500` / offline) | Keep the user on the active step with all values intact, keep the submit control re-enabled, and offer inline error guidance or retry. |

## Keyboard & Focus Handoff Across Steps

When advancing to step `N + 1` in a single-page wizard:
1. Wait for step `N + 1` DOM to commit, then move focus to the new step heading (`<h2 tabindex="-1">`) or first logical input so screen readers announce the new step context rather than sitting on a disappeared Continue button.
2. Scroll the step container cleanly into view (`scroll-padding-top` accounting for sticky headers).
3. Update the URL query or route segment (`?step=2`) when back/forward browser history is expected to step backward rather than exiting the whole wizard.
