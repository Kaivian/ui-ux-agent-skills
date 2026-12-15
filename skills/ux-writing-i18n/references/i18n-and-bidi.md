# Localization, Script Safety & Bidirectional (`BiDi`) Engineering

## Text Expansion & Wrapping Rules

| English Length | Expected Expansion Allowance | CSS Safeguard |
| :--- | :--- | :--- |
| `1–10` chars (buttons, tabs, badges) | `+60%` to `+100%` | Use `min-inline-size` instead of fixed `inline-size`; allow label wrapping inside flexible rows (`white-space: normal; overflow-wrap: anywhere;`) |
| `11–30` chars (menu items, headings) | `+35%` to `+50%` | Avoid truncating interactive labels with `text-overflow: ellipsis` unless full text remains accessible via inline expand or wrapping |
| `> 30` chars (descriptions, errors) | `+25%` to `+35%` | Let panels grow naturally in block flow; avoid fixed block heights |

## Diacritic & Non-Latin Typography

- **Vietnamese & Thai Stacked Marks**: Characters like `ậ`, `ệ`, `ữ` (Vietnamese) or stacked tone marks (Thai) require vertical headroom above cap height and below baseline. Avoid `line-height: 1` or `overflow: hidden` on single-line chips, headings, and buttons; keep controls at `line-height >= 1.3` and body text at `>= 1.55`.
- **CJK Line Length & Wrapping**: Chinese, Japanese, and Korean carry higher information density per glyph (`28–40` characters per line instead of `55–72ch`), and avoid breaking words awkwardly by relying on standard `word-break: normal` + `overflow-wrap: break-word` (reserve `overflow-wrap: anywhere` for unbroken tokens/URLs).
- **Avoid Concatenated Sentence Fragments**: Never build UI strings like `"Showing " + count + " of " + total + " results"` because word order differs across languages. Pass named variables into full localized message templates (`"Showing {count} of {total} results"`).

## Bidirectional Text (`<bdi>` & `Intl`)

- Wrap user names, invoice IDs (`INV-0072`), phone numbers (`+84 912 345 678`), URLs, and email addresses inside `<bdi>` or set `dir="auto"` on user-generated paragraphs so embedding an English/numeric token inside an Arabic or Hebrew sentence does not scramble segment order.
- Set the document root `<html lang="..." dir="ltr|rtl">` explicitly so logical CSS properties (`padding-inline`, `margin-inline-start`, `inset-inline-end`) and `:dir(rtl)` directional icon rules (`transform: scaleX(-1)`) switch automatically.
- Format numbers, currencies, dates, lists, and plurals with standard browser APIs:

```js
const money = new Intl.NumberFormat(locale, { style: 'currency', currency: 'VND' }).format(240000);
const date = new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeZone }).format(dueDate);
const plural = new Intl.PluralRules(locale).select(count);
```
