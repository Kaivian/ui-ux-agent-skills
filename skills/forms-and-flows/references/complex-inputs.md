# Complex Input Patterns

## Date, Time & Timezone Inputs

- For familiar bounded dates (date of birth, card expiry), three labeled numeric inputs or a masked text input with clear format hint (`YYYY-MM-DD`) often beats navigating 30 years in a popover calendar.
- When using a calendar picker, keep direct keyboard entry working in the input (`role="combobox"` or separate calendar button), support `Arrow` keys + `PageUp`/`PageDown` inside the calendar grid, and display the active timezone explicitly whenever timestamps cross regions (`America/Los_Angeles (UTC-8)`).

## Masked, Currency & Phone Inputs

- Never strip cursor position or reject valid paste formats (`(415) 555-0199`, `+84 91 234 5678`, `1,250.00`). Normalize on blur or parse raw characters cleanly without scrambling typing mid-string.
- Render currency symbols (`USD`, `$`) or unit suffixes (`kg`, `ms`) outside the editable value in an `aria-hidden="true"` visual affix while including the unit in the `<label>` or `aria-describedby` (`Monthly budget in USD`).
- Set `inputmode="decimal"` for monetary/fractional values and `inputmode="numeric"` for digits-only codes.

## File Upload & Dropzones

- Always back a drag-and-drop region with a real `<input type="file">` (styled trigger `<button>` or `<label>`) so keyboard and screen-reader users can attach files with one click (WCAG 2.5.7).
- Disclose allowed formats and max file size **before** selection (`PDF or PNG, up to 10 MB`).
- For each queued file show filename, human-readable size, determinate upload progress, **Cancel** while in flight, **Retry** on transient failure without losing valid sibling files, and **Remove** after completion (moving focus to the next file or trigger when removed).

## Searchable Combobox & Multi-Select Chips

- Keep typed filter text distinct from committed chips. Represent selected chips as removable buttons (`<button type="button" aria-label="Remove tag: Accessibility">Accessibility</button>`) rather than plain clickable spans.
- When `Backspace` removes the last chip from an empty query, require explicit confirmation or clear announcement, and keep focus cleanly inside the combobox input.
- Limit visible results cleanly in a scrollable `role="listbox"` (`max-block-size: min(17.5rem, 45dvh)`) with `aria-activedescendant` highlighting active options.

## Passwords, OTP & Passkeys

- Include a labeled **Show password** toggle (`type="button"`, `aria-pressed="true|false"`), explicit password requirements visible before typing (updating live as met without color alone), and `autocomplete="current-password"` or `"new-password"`.
- For one-time verification codes, use a single input with `autocomplete="one-time-code"` and `inputmode="numeric"` (or synchronized split boxes that support pasting the full 6-digit string into box 1).
- Offer WebAuthn passkeys (`autocomplete="username webauthn"`) and magic-link fallbacks alongside passwords.
