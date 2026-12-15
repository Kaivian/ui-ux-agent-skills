---
name: ux-writing-i18n
description: Craft clear, actionable UI microcopy and engineer layouts that survive localization, text expansion, stacked diacritics (Vietnamese, Thai), CJK scripts, and RTL bidirectional text. Use when writing CTAs, confirmations, empty/error states, or preparing interfaces for multi-language deployment.
license: MIT
metadata:
  display-name: UX writing & i18n
  summary: Write clear action-oriented microcopy and build layouts safe for global scripts and RTL.
  author: Kaivian
  version: "2.1.0"
  category: ux-writing
  tags: ux-writing, microcopy, i18n, l10n, rtl, typography
---

# UX Writing, Microcopy & Internationalization

Interface copy is part of the interaction design, not decoration added afterward. Every label should clarify what happens next, and every layout should survive translation expansion and non-Latin typography without clipping.

## Microcopy & Content Design Rules

1. **Action-Oriented Controls (Verb + Object)**
   - Name buttons after the exact outcome (`Delete invoice`, `Save changes`, `Download CSV`) instead of vague pairs (`OK` / `Cancel` or `Yes` / `No`).
   - Pair destructive confirmation dialogs cleanly (`Delete "Q4 Invoice"?` with `Delete invoice` and `Keep invoice`, never `Cancel` vs `OK`).

2. **Honest, Blame-Free Feedback**
   - State what happened in the user's vocabulary, why if helpful, and the exact next action (`"Could not connect to the billing service. Your draft is saved here—try saving again."`).
   - Never expose raw stack traces, internal UUIDs, or bare HTTP codes as primary copy.

## Internationalization (i18n) & Script Resilience

1. **Plan for Text Expansion (`+35%` to `+45%`)**
   - English labels are among the shortest. Translated German, French, Spanish, or Vietnamese strings routinely grow `30–45%` longer.
   - Never give buttons, nav tabs, or badges fixed pixel widths (`width: 96px`) or `white-space: nowrap` inside cramped tracks; use `min-inline-size`, `flex-wrap`, and `overflow-wrap: anywhere`.

2. **Diacritic & Script Line-Height Safety**
   - Stacked diacritics (Vietnamese `ệ`, `ữ`, `ậ` or Thai tone marks) collide or clip when line-height drops below `1.35` or `overflow: hidden` clips tight containers. Keep body line-height `>= 1.55` and button/heading line-height `>= 1.25`.

3. **Bidirectional (BiDi) & Locale Formatting**
   - Isolate user-supplied identifiers, emails, filenames, and timestamps inside `<bdi>` or `dir="auto"` so RTL/LTR boundaries never reverse punctuation or numbers.
   - Format numbers, currencies, dates, relative time, and plurals with `Intl.NumberFormat`, `Intl.DateTimeFormat`, and `Intl.PluralRules` rather than string concatenation (`+ " items"`).

4. **Pattern References**
   - Read [Microcopy and tone](./references/microcopy-and-tone.md) for CTA rewrites, confirmation dialogs, error recovery templates, and empty states.
   - Read [Localization and bidirectional text](./references/i18n-and-bidi.md) for expansion budgets, Vietnamese/CJK/Thai typography safety, `<bdi>` usage, and RTL mirroring.

## Verification Checklist

- [ ] Every CTA and destructive dialog names the specific action and target item
- [ ] All containers survive `+40%` longer translated labels (including Vietnamese/German test strings) at `320px` without clipping or overflow
- [ ] Mixed LTR/RTL strings (emails, IDs, filenames) render cleanly inside `<bdi>` / `dir="auto"`
- [ ] Numbers, dates, and plural counts use standard `Intl.*` formatters rather than hardcoded English templates
