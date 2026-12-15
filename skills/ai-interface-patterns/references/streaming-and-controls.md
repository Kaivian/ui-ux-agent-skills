# Streaming Responses & Conversation Controls

## Smart Auto-Scroll State Machine

Track whether the user is pinned to the bottom of the scroll container:

```js
// Pin auto-scroll while within 48px of bottom; yield immediately on upward user scroll.
const NEAR_BOTTOM_PX = 48;
let pinnedToBottom = true;

scrollContainer.addEventListener('scroll', () => {
  const distance = scrollContainer.scrollHeight - scrollContainer.scrollTop - scrollContainer.clientHeight;
  pinnedToBottom = distance <= NEAR_BOTTOM_PX;
  jumpButton.hidden = pinnedToBottom;
}, { passive: true });
```

- When a new user prompt submits, reset `pinnedToBottom = true` and scroll cleanly to the user's message.
- Under `prefers-reduced-motion: reduce`, jump directly (`behavior: 'auto'`) instead of smooth scrolling.
- Reserve `overflow-anchor: auto` on messages and avoid jumping layout dimensions when streaming code blocks or tables (pre-style fenced `<pre><code>` blocks with horizontal scroll `max-inline-size: 100%; overflow-x: auto;` so long tokens never blow out the chat width at `320px`).

## Stop, Regenerate & Prompt Editing

| Control | Expected Behavior |
| :--- | :--- |
| **Stop generating** | Aborts `fetch`/`ReadableStream` via `AbortController`, keeps already streamed partial text readable with a clear `"Stopped"` marker, restores composer submit control, and offers **Retry**. |
| **Regenerate** | Replaces or versions the assistant turn clearly (showing `1 / 2` version navigation if versions are retained) without deleting prior user context. |
| **Edit prompt** | Pre-fills editable text preserving original prompt, clarifies that branching replaces subsequent turns (or keeps history), and cancels cleanly on `Esc`. |
| **Empty conversation** | Show domain-relevant starter prompt buttons (`<button type="button">`) that populate or send real examples, plus clear capability/limitation scope. |

## Composer Ergonomics & Soft Keyboards

- Support `Enter` to send and `Shift+Enter` for newline inside `<textarea>`—except during IME composition (`event.isComposing`), where `Enter` confirms the IME character rather than submitting prematurely!
- Auto-grow the composer smoothly up to a capped height (`max-block-size: min(14rem, 35dvh)`), then scroll locally inside the `<textarea>`.
- Keep the **Send / Stop** button hit area `>= 44x44 CSS px` and prevent double-submission while an initial request handshake is in flight.
