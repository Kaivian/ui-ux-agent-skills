# Feedback and recovery

## Write the next useful action

Name the affected item or action in the user's vocabulary. State what is known about the outcome, then give a next step the person can actually perform. Map recognized service errors to product copy at the feature boundary. Keep exception text, HTTP codes, stack traces and raw responses in diagnostics. A short support reference can follow the explanation if support can use it.

| What the product knows | Example copy and action | Where it belongs |
| --- | --- | --- |
| An upload exceeds the configured 10 MB limit | “Choose a file smaller than 10 MB.” Keep the file picker available. | Beside the file field, associated with its accessible description. Preserve other entries. |
| An offline editor still holds the draft on this page | “You’re offline. Your edits are still on this page. Reconnect, then save again.” | In the editor near Save. Offer retry once it can work. Only promise retention the editor actually provides. |
| Publishing requires an editor role | “Ask a workspace owner for permission to publish.” Offer **Request access** if the product supports it. | At the publishing action. Keep the draft accessible and the explanation available. |
| The service failed to generate a report and only support can unblock it | “We couldn’t generate your report. Contact support for help.” Offer **Contact support** through the actual support channel. | In the report panel. Keep the help action available until the issue is resolved or the user leaves. Use an existing administrator or help route if that is who can resolve the issue. |
| A request timed out after submission and the write outcome is unknown | “We couldn’t confirm whether your post was published.” Offer **Check my posts** or a status check. | Near the composer with its contents preserved. Reconcile with the service before offering a retry that could create a duplicate. |

Use a toast for a brief result when work can continue, such as “Report downloaded.” A failed background action can use a toast to point back to its persistent recovery surface. If a message contains the only route to fix a blocking problem, keep it visible and reachable. Reserve a page-level message for an issue affecting the whole task. Skip duplicated announcements when the inline explanation already reaches the user.

Keep focus with the task. A pre-existing polite status region can announce a routine result once. Reserve an alert for urgent feedback that warrants interruption. Put an actionable link or button in the normal tab order. Give timed notifications a persistent way to recover time-sensitive actions and pause dismissal while the user is interacting with them.

For a rejected form with errors across sections, focus an error summary on submission and link each message to its field. Follow a link with the keyboard at high zoom. The field should receive focus with its label or group legend still in view, and the person's other answers should survive correction. GOV.UK Frontend scrolls the relevant question into view before focusing the input. [GOV.UK error summary implementation](https://github.com/alphagov/govuk-frontend/blob/main/packages/govuk-frontend/src/govuk/components/error-summary/error-summary.mjs)

## Choose a loading state by what is known

| Situation | What to render |
| --- | --- |
| First load with a predictable card, row or media slot | Reuse the loaded component's grid tracks, padding, media ratio, line boxes and responsive rules. Put placeholder shapes only in the missing slots. Render real headings and controls as soon as available. |
| Unknown result shape, variable post body or permissions-dependent sections | Keep the known container and title. Use a short local status such as “Loading posts…” and, if helpful, a small indicator. A spinner belongs to the waiting region. |
| Refresh or pagination with useful records already visible | Retain the records and scroll position. Mark the updating region or the Load more control busy. Replace or append content when the current request settles. |
| Measurable work | Use labeled progress based on actual units, such as “Uploading 3 of 8 files.” For an unknown total, show the operation name and an indeterminate state. |

Compare loading and loaded views at the same narrow and wide container sizes, with long titles and optional media. If a desktop thumbnail disappears on mobile, its placeholder must disappear at the same breakpoint. If the final shape still cannot be predicted, switch to local status. Let fast results render directly. Keep decorative skeletons out of the accessibility tree and tab order, expose one meaningful loading status, and clear busy state on success, empty or error. Under reduced motion, static placeholders or progress text carry the same meaning.

## Latency Thresholds for Feedback Timing

| Expected Duration | User Perception | Recommended Feedback |
| :--- | :--- | :--- |
| `< 150ms` | Feels instantaneous | Render result directly without a spinner or skeleton flash. |
| `150ms – 300ms` | Subtle threshold | Disable duplicate submit and hold visual indicator (`150ms` delay before showing spinner) so fast responses stay flicker-free. |
| `300ms – 10s` | Noticeable wait | Show layout-matched skeleton or inline busy indicator (`aria-busy="true"`) keeping button width fixed. |
| `> 10s` | Long operation | Show determinate progress (`3 of 8 files`, percentage, or named stage), provide **Cancel**, and support navigating away / resuming cleanly. |
