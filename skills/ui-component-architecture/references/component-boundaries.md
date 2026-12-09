# Splitting a composed component in code

Split along decisions that can change independently. Follow the project's module conventions. These boundaries can start in one file.

| Owner | Example responsibility |
| --- | --- |
| Page or collection | Fetch records, choose sort order, render list loading/empty/error states, select columns and gap. Pass the individual record and permitted actions to each feature card. |
| Feature component | Turn an invoice's amount, currency, status and due date into localized content. Choose the available action from product rules and coordinate pending, retry and error state for that invoice. |
| Surface or layout primitive | Place supplied heading, content and actions. Own padding, density and the relationship between the surface and adjacent children. Render optional slots only when populated. |
| Interactive primitive | Render the native button or link, its accessible name, target, focus ring and disabled behavior. Consume the surface's scoped styling override only where its geometry calls for one. |
| Theme | Define the shared spacing and shape scale and assign colors by semantic role. A new theme should be applicable above the feature. |

For example, two billing screens may both show this shape. The following pseudocode describes the data flow. Named slots can be template blocks, function arguments or children in the host stack.

```text
InvoiceList(records, locale, onPay)
  for each invoice keyed by invoice.id
    InvoiceCard(invoice, locale, onPay)

InvoiceCard(invoice, locale, onPay)
  Card(
    heading = invoice.displayNumber,
    content = Money(invoice.amount, invoice.currency, locale),
    actions = invoice.canPay
      ? PayAction(invoice.id, onPay)
      : absent
  )
```

`PayAction` can hold a per-item pending flag while it awaits the feature's mutation callback. If a list-level operation also changes payment state, keep that state in their nearest shared owner and pass it down. A stable record key preserves the association when sorting. Derive visible text and disabled state from the same operation state. Keep error and retry next to the affected invoice.

**Choose the API by what varies**

- Use a value for content (amount, localized label), a slot for arbitrary markup (footer containing one or two actions), and a finite variant for repeated visual intent (primary, quiet, danger). Avoid exposing a prop for every CSS property.
- Use a shared style class when two pieces only share paint. Extract a component when callers share behavior, semantics or a meaningful structure. Keep a one-off wrapper local until another caller needs the same contract.
- Keep raw design values in token definitions. Derive related dimensions where the elements are composed. Keep product records, route construction, translations and date/currency formatting in feature code. Let intrinsic layout determine line count and card height.
- Check the boundary by changing one thing at a time. Adding a refund action should touch billing permissions and the action slot. Moving the card to a sidebar should touch layout. Changing the brand accent should touch theme values. None of these requires adding invoice-specific props to a generic button.

## When a slot supplies the control

Trace the actual DOM element that receives focus. A wrapper and its child can both supply refs, event handlers, styles and IDs for descriptions. Follow the primitive's documented merge order, preserve both refs through mount and cleanup, and combine the relevant description IDs. Keep one accessible name and one owner of the business action. For a state-dependent styling callback, preserve its argument when composing the caller's class with the slot's base style. [Radix Slot property merging](https://github.com/radix-ui/primitives/blob/0c576f6afb3d712766ef027d0da540105c2d52dc/packages/react/slot/src/slot.tsx) · [HeroUI class composition](https://github.com/heroui-inc/heroui/blob/9828b636597175a6f6e120241611afa57ac651a1/packages/react/src/utils/compose.ts)

For example, clear a selected filter while its picker is closed. Check that the selection changes once, the picker stays closed and focus remains available on the trigger after the clear control disappears. Use adjacent native buttons when both trigger and clear are independently actionable. If the product offers a clear shortcut, scope it to the picker and keep ordinary text deletion in editable fields. [HeroUI Select browser tests](https://github.com/heroui-inc/heroui/blob/9828b636597175a6f6e120241611afa57ac651a1/packages/react/tests/components/select/select.browser.test.tsx)
