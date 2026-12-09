# Showing where a new item landed

Follow a user's create action from the initiating control to the record's real destination. Use the collection's sort, filter, pagination and grouping rules to establish that destination. Keep the rest of the collection readable during the change.

| Phase | Visible behavior | State and interaction |
| --- | --- | --- |
| Submit | Acknowledge Add or Publish at the control. Keep the draft available while the result is uncertain. | Associate the request with the draft or pending item. Repeated activation must not create another copy. |
| Make room | If the visible position and footprint are known, allocate the final row or card slot in one layout update. For a slow request, the slot may show the entered name and “Adding…”. | Use the same row markup, density and column tracks as the result. If the server assigns the position or the height is unpredictable, keep feedback by the composer until the result arrives. |
| Reveal | Fill that slot with the new record. A short entrance on its leading content or a temporary edge marker draws the eye to the destination. Other rows keep their normal appearance. | Commit according to the actual result. A fast confirmation can allocate and reveal in the same render. Keep pending and confirmed states distinguishable and announce confirmation once. |
| Settle | Remove the arrival treatment once. Keep the record in its normal sort order. | Reconcile the pending record with its server identity in place and deduplicate a later refresh or subscription update. Keep focus on Add for repeated entry. If the workflow explicitly continues into the new item, move focus to its first meaningful control after commit. |
| Failure or uncertain result | For a known rejection, restore the editable draft or keep the failed pending entry with its recovery action. | Roll back only this item. If the server may have accepted it, check by request or record identity before resubmitting. Preserve other inserts, edits and the current scroll position. |

**Sorted table.** Adding “Maple” between “Larch” and “Oak” reserves one normal row between them. Reveal the name in that row, then announce “Maple added.” If the active filter excludes Maple, leave the filter in place and report “Maple added. Hidden by the current filter.” Offer **View Maple** when a direct destination exists. For another page or an offscreen row, a **Show item** action can take the user there deliberately.

**Post feed.** In a newest-first feed with the composer at the top, show the confirmed post directly below the composer. If someone is reading older posts farther down, preserve their visible reading position and offer **View new post**. Batch arriving records into one update, with a count such as “3 posts added.” For recycled rows, bind the arrival treatment to the newly created record's identity so scrolling an existing record back into view does not replay it.

The following CSS marks the title in either a table cell or a post. The collection applies `data-arrival="new"` once to the inserted record. The marker sits in the reserved start padding, stays visible briefly and fades without shifting text. Use a status message for the outcome in both motion modes.

```css
.collection-title {
  position: relative;
  padding-inline-start: var(--space-2, 0.5rem);
}

@media (prefers-reduced-motion: no-preference) {
  [data-arrival="new"] .collection-title::before {
    content: "";
    position: absolute;
    inset-inline-start: 0;
    inset-block: 0.15em;
    inline-size: 0.15em;
    border-radius: 1em;
    background: currentColor;
    opacity: 0;
    transform-origin: center;
    animation: mark-arrival 1s ease-out;
  }

  @keyframes mark-arrival {
    0% { opacity: 0; transform: scaleY(0.5); }
    18%, 84% { opacity: 1; transform: scaleY(1); }
    100% { opacity: 0; transform: scaleY(1); }
  }
}
```

The marker enters in 180 ms, holds still for 660 ms and leaves in 160 ms. The record is readable and usable throughout. An interruption or a reduced-motion preference leaves the same record, focus and confirmation. Verify a fast success, a slow success, two concurrent adds, an offscreen result and an unsuccessful or uncertain write.
