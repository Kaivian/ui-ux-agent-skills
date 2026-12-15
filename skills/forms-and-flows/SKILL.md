---
name: forms-and-flows
description: Design accessible single-page forms, multi-step wizards, and complex inputs (date pickers, masked fields, file dropzones, searchable comboboxes, OTP/passkeys). Use when creating onboarding, checkout, settings workflows, or fixing validation timing, draft recovery, and form conversion friction.
license: MIT
metadata:
  display-name: Forms & flows
  summary: Engineer clear multi-step flows, resilient validation, and accessible complex inputs.
  author: Kaivian
  version: "2.0.0"
  category: forms
  tags: forms, wizards, validation, file-upload, combobox, authentication
---

# Forms & Multi-Step Flows

Every field in a form has a cognitive and privacy cost. Strip non-essential questions, explain why sensitive data is requested at the point of entry, and make validation guide recovery rather than punish early keystrokes.

## Core Form & Flow Rules

1. **Question Protocol & Single-Column Default**
   - Justify every required field by what the service actually needs to act. Defer optional profile fields until after the user accomplishes their primary task (gradual engagement).
   - Default to a single vertical column (`max-inline-size: 38rem`) so eye travel stays linear; place related fragments on one row only when they form a single mental unit (city/postal code, card expiry/CVC, currency/unit).
   - Keep `<label>` persistent above controls; never replace labels with disappearing `placeholder` attributes.

2. **Reward Early, Punish Late Validation**
   - Validate field syntax **on blur** (after the user leaves the field) or **on submit**—never flash red error borders on the first keystroke while typing.
   - Once a field is invalid (`aria-invalid="true"`), revalidate on input and **clear the error immediately** when the value becomes valid.
   - On form submission with errors across multiple fields, display and focus an error summary above the form linking directly to each invalid input (`scrollIntoView` + focus) while preserving every entered answer.

3. **Accessible Authentication & Zero Redundant Entry**
   - Satisfy **WCAG 3.3.7 (Redundant Entry)**: carry forward verified values (email, address, plan selection) across steps and back/forward navigation.
   - Satisfy **WCAG 3.3.8 (Accessible Authentication)**: never block paste (`onPaste`) into password/OTP inputs, support password managers with semantic `autocomplete` tokens, and offer email magic links or WebAuthn passkeys instead of cognitive puzzles.

4. **Specialized Patterns**
   - Read [Multi-step wizards and draft recovery](./references/multi-step-wizards.md) for step indicators, non-linear navigation, autosave, review summaries, and unsaved-changes guards.
   - Read [Complex input patterns](./references/complex-inputs.md) for date/timezone inputs, currency/phone masks, file upload dropzones, searchable multi-select comboboxes, and OTP/passkey UX.

## Verification Checklist

- [ ] Labels stay visible alongside hints/errors (`aria-describedby`) across narrow `320px` viewports and `200%` text zoom
- [ ] Rejected submissions preserve user input, move focus to an error summary or first invalid field, and explain how to fix each issue
- [ ] Multi-step transitions retain answers across Back/Refresh and confirm before discarding dirty drafts
- [ ] Password/OTP inputs accept clipboard paste and expose semantic `autocomplete` + `inputmode` attributes
