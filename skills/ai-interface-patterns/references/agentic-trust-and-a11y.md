# Agentic Trust, Approvals & Screen-Reader Accessibility

## Throttled `aria-live` Strategy for Streaming

1. Maintain a visually hidden `role="status"` (`aria-live="polite" aria-atomic="true"`) **outside** the streaming message container.
2. When generation starts, set status to `"Generating response..."`.
3. Update status only on major transitions (`"Running check-contrast tool"`, `"Waiting for approval"`, `"Response complete"`, or `"Generation stopped"`).
4. Keep the streaming response container itself free of `aria-live` so screen readers never stutter or restart reading mid-sentence; once complete, users can navigate cleanly by heading or article landmark (`<article aria-label="Assistant response">`).

## Tool Transparency & Human-in-the-Loop Approvals

- **Progressive Tool Logs**: Display tool executions in structured steps (`<details>`) showing tool name, concise input summary, status (`Pending`, `Completed`, `Failed`), and duration—collapsed or compact by default once finished so the primary answer stays prominent.
- **Explicit Approval Cards**: Before actions with external impact (sending emails, charging payments, deleting records, modifying production settings):
  - State the exact action, target entity, and key arguments clearly in plain text.
  - Render explicit secondary **Decline / Edit** and primary **Approve** buttons (avoid auto-focusing Approve so accidental `Enter` presses cannot trigger destructive actions).
  - Record the resolved state (`Approved by you` or `Declined`) inline so scrolling back shows what actually executed.

## Citations, Uncertainty & Failure Recovery

- **Verifiable Citations**: Render inline source chips as real links (`<a href="...">`) or buttons opening the exact quoted snippet/line range, distinguishing direct source matches from synthesized summaries.
- **Rate Limits, Timeouts & Partial Failures**:
  - Preserve the unsent or partially answered prompt on failure; never clear the composer.
  - Distinguish transient rate limits (`"Too many requests—try again in 15 seconds"` with countdown or Retry) from auth/permission failures (`"Sign in again to continue"`).
  - When a response fails mid-stream, retain any partial output above an inline recovery banner with **Retry** and **Dismiss**.
