---
description: Design an accessible single-page form, multi-step wizard, or complex input flow with resilient validation and recovery.
---

# /design-form

Use the installed `forms-and-flows` skill in the current stack.

1. Apply the question protocol and default to a single-column layout keeping labels, hints, and `aria-describedby` bindings intact.
2. Enforce reward-early, punish-late validation timing, preserve user input on failed submission, and wire an accessible error summary for multi-field forms.
3. For multi-step workflows consult `references/multi-step-wizards.md` for step state, autosave, and unsaved guards; for specialized controls (dates, masks, uploads, comboboxes, OTP/passkeys) consult `references/complex-inputs.md`.
