# Transition lifecycles

For each interaction, write down the event that starts it, what stays visible, who owns input and focus, and the event that makes it settle. Use only the phases that occur. A retry, reversal or cancellation is its own path through the same states.

## Page to page

| Phase | List to record detail | Back or interrupted navigation |
| --- | --- | --- |
| Ready | The list is readable. A real link identifies the record and its destination. | Preserve the history entry, list filters, scroll position and originating record when the router owns them. |
| Requested | Start navigation on activation. Keep the current view readable while the destination is being prepared. For a slow request, show restrained progress near the changing region. | Another selection supersedes the earlier request. Abort obsolete work where possible and discard stale results before they can commit. |
| Commit | Once the destination can render, update its title, content and navigation state together. With client routing, put focus on the new heading or main region as appropriate. Native navigation can use the browser's normal behavior. | Let history restoration settle the list before restoring its position. Restore focus to the originating link when available and avoid a focus-induced scroll jump. |
| Visual handoff | Keep persistent navigation still. A short crossfade suits peer pages. When one thumbnail truly represents the same record in both views, it can carry the transition by itself. Use a unique shared name on the matching element in each view. | Reverse a spatial cue only when it conveys the return to the same place. Skip a shared-element effect when its source is missing or offscreen. |
| Settled or failed | Destination text is fully legible, its controls work, and pending feedback ends. If loading fails, show the error and a recovery action in the view that owns the failed request. | A skipped animation still commits a valid navigation. A canceled navigation keeps the latest intended page, title and focus. |

For example, opening an invoice from a long table rarely benefits from animating the whole table. Preserve the shell, change the main content, and restore the original row on Back. Under reduced motion, use the same history, focus and scroll sequence with an immediate visual swap.

## Noticing a change

In experiments with alternating photographs and a brief blank interval, observers could miss large changes. A cue helped them locate the difference. Use this as a reason to test what survives a missed transition. After a background save finishes, return to the view with motion disabled and the toast gone. Can the person identify which draft was saved and whether newer edits are still pending? Keep that information with the affected draft. [Rensink, O'Regan & Clark, 1997](https://www2.psych.ubc.ca/~rensink/flicker/abs.97.3a.html)

When the task involves tracking an object, movement can carry information. Heer and Robertson tested transitions between statistical graphics in two controlled experiments. For a sortable chart, keep series identity stable as marks change position. Check whether a viewer can follow one named series and report its final rank. In the static or reduced-motion version, retain its label, selected state and final value. The chart experiments provide a specific use case for motion, with no timing prescription for unrelated controls. [InfoVis paper and demonstration](https://idl.uw.edu/papers/animated-transitions)

## Component to component

| Interaction | Start and trigger | Handoff | Settle, reverse or fail |
| --- | --- | --- | --- |
| Summary to inline editor | A value and Edit button are visible. Activating Edit creates a draft. | Replace the value in its existing slot and focus the labeled field. Keep the surrounding row stable. A short fade is enough when both forms occupy similar space. | Save keeps the editor available until the write succeeds. On success show the new value and restore focus to Edit. On error preserve the draft and show the error beside the field. Cancel before submission restores the original value and focus. |
| Tab to tab | The selected tab owns the visible panel. A click or the appropriate keyboard action selects another tab. | Commit the selected state and panel association together. Keep focus on the tab during keyboard selection. Move only the selection indicator if it helps track nearby tabs. | Only the current panel is interactive. Rapid changes target the latest selection. If data loads later, reserve its region and ignore stale responses. |
| Trigger to popover or dialog | Start closed with the trigger available. Open through the semantic control. | For a modal, move focus inside and make the background inert. For a nonmodal explanatory popover, focus can stay on the trigger. Ease the panel into place from a nearby origin. | Close via the appropriate controls or Escape. Release modal behavior and restore focus appropriately. If an exit is interrupted, a stale cleanup must never remove a reopened panel. Focus and dismissal also work with zero duration. |
| Disclosure | Start with a summary and collapsed content. Activating the summary changes expanded state. | Reveal the content in flow. A chevron can rotate independently while focus stays on the summary. | Collapse removes hidden descendants from keyboard navigation. When collapsing programmatically with focus inside, return focus to the summary. A repeated toggle reverses directly from the current position. |
| Loading to content, empty or error | Use a skeleton when it can share the real layout. For unknown geometry, use a local status. Keep very fast responses on the direct path. | Replace the pending treatment when the current request resolves. Keep loaded siblings still and identify the final status in text. | Content is usable immediately. An empty result offers the relevant next action. A failed result offers recovery. Use a static cue under reduced motion. |

## Overlays with an exit animation

If an overlay stays mounted to finish an exit, track which elements own that exit. A spinner inside the panel can finish first, and a backdrop can finish before the panel. Release the retained elements after the relevant exit effects settle or are canceled. A reopened overlay must discard cleanup from its previous close. HeroUI tracks the overlay and marked exiting descendants. Radix Presence checks the event target and current animation name. Reuse the lifecycle already provided by the project's primitive. [HeroUI exit handling](https://github.com/heroui-inc/heroui/blob/9828b636597175a6f6e120241611afa57ac651a1/packages/react/src/utils/use-overlay-exit-hold.ts) · [Radix Presence](https://github.com/radix-ui/primitives/blob/0c576f6afb3d712766ef027d0da540105c2d52dc/packages/react/presence/src/presence.tsx)

To test it, close a modal whose panel outlasts the backdrop, reopen it during exit, then wait past the original finish time. Verify the reopened panel is visible, keeps its current theme opacity and accepts keyboard input. Close again with reduced motion. Check focus restoration and release of the background scroll lock. With a zero-duration exit, check the immediate state as well as eventual disappearance. [HeroUI modal browser tests](https://github.com/heroui-inc/heroui/blob/9828b636597175a6f6e120241611afa57ac651a1/packages/react/tests/components/modal/modal.browser.test.tsx)

## Async action inside a card

1. **Ready and focused.** The button has a stable label and hit area. Keyboard focus is visible immediately. Hover is optional and can coexist with focus.
2. **Pressed.** A pointer press may briefly change tone or depress the button. A canceled press returns to ready. Start the action on activation so dragging off the target can cancel normally.
3. **Pending.** Mark this record busy, prevent duplicate submission, and keep the label footprint stable. Expose progress in text or an appropriate status region. A static indicator works without motion.
4. **Success.** Commit the returned data, clear busy state and show confirmation near the changed content. If success removes the focused button, move focus to a logical surviving control.
5. **Error and retry.** Clear busy state, retain input, and show the recovery action next to this record. Retry begins a new pending attempt. For optimistic edits, roll back only the failed change and preserve any newer user intent.

The operation or navigation result determines success and failure. Use CSS completion events only for optional visual cleanup. An element can be removed, a transition can be canceled, and a zero-duration change can complete without a transition event.
