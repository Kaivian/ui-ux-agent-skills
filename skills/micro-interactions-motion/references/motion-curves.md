# CSS motion recipes

## Shared timing

Use these as starting values. Choose the shortest duration that lets someone follow the change at normal speed. A local state change can use the fast timing, while an incoming surface can take slightly longer to settle.

| What the eye must follow | Starting range | How to tune it |
| --- | --- | --- |
| Press or small indicator change | 90–140 ms | Start feedback on input. Use the short end for repeated actions. Keep keyboard focus visible immediately. |
| Newly inserted item or local panel | 160–240 ms | Use a short ease-out arrival. If placement is hard to see, strengthen the cue at the destination before adding travel or duration. |
| Handoff between larger regions | 200–300 ms | Shorten the travel on small screens. Overlap outgoing and incoming surfaces so their durations do not add up. |

For example, a summary can start at 0 ms and settle at 180 ms. If supporting content needs a separate entrance, start it at 40 ms and settle it at 220 ms. Those groups share most of their duration. Try the sequence at normal speed, then repeat it several times. If the result seems to blink, extend the arrival slightly. If someone has to wait to read or act, remove the delay or reduce the moving area. Expose the final state directly under reduced motion. Time spent reading a message or waiting on data is independent of these animation durations.

```css
:root {
  --motion-fast: 100ms;
  --motion-enter: 180ms;
  --motion-exit: 120ms;
  --ease-arrive: cubic-bezier(0.2, 0.8, 0.2, 1);
  --ease-leave: cubic-bezier(0.4, 0, 1, 1);
}
```

## Disclosure with no script

The native summary owns activation, focus and expanded state. The browser lays out the contents when the state changes. Only the small decorative chevron rotates. Rapid toggles can reverse its CSS transition from the current angle.

```html
<details class="delivery">
  <summary>
    Delivery details
    <svg class="chevron" aria-hidden="true" width="16" height="16" viewBox="0 0 16 16">
      <path d="m4 6 4 4 4-4" fill="none" stroke="currentColor" stroke-width="2"/>
    </svg>
  </summary>
  <p>Standard delivery takes three business days.</p>
</details>
```

```css
.delivery > summary {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  list-style: none;
  cursor: pointer;
}
.delivery > summary::-webkit-details-marker { display: none; }
.delivery .chevron { flex: none; }
.delivery[open] .chevron { transform: rotate(180deg); }

@media (prefers-reduced-motion: no-preference) {
  .delivery .chevron { transition: transform var(--motion-fast) var(--ease-arrive); }
}
```

## A page change that keeps the shell still

For ordinary same-origin links, include this CSS in both pages. Give the one changing region on each page the same unique name. The navigation still works with plain links when transitions are unavailable. This fade suits short comparable views. For large documents, costly snapshots or unrelated tasks, use an immediate navigation.

```css
@media (prefers-reduced-motion: no-preference) {
  @view-transition { navigation: auto; }
  :root { view-transition-name: none; }
  main { view-transition-name: page-content; }

  ::view-transition-group(page-content) { animation-duration: 0s; }
  ::view-transition-old(page-content) {
    animation: page-leave var(--motion-exit) var(--ease-leave) both;
  }
  ::view-transition-new(page-content) {
    animation: page-enter var(--motion-enter) var(--ease-arrive) both;
  }
}
@keyframes page-leave { to { opacity: 0; } }
@keyframes page-enter { from { opacity: 0; } }
```

In an existing client-side router, prepare the destination first. At its DOM commit point, an optional `document.startViewTransition(commit)` can wrap the update when supported and motion is allowed. The callback must apply the new view and finish after its DOM is ready. Recheck navigation identity inside the callback if a newer route can supersede it. Call the same commit directly in the fallback. Keep history, focus and scroll restoration in the router and avoid waiting for the visual effect to finish before rendering.

## Small anchored surfaces

For a native popover, keep trigger activation, Escape and dismissal with the native control. This CSS adds a short entrance and exit. The unanimated base uses normal popover behavior.

```html
<button type="button" popovertarget="tax-note">How is tax calculated?</button>
<div id="tax-note" class="tax-note" popover>Tax is based on the delivery address.</div>
```

```css
@media (prefers-reduced-motion: no-preference) {
  .tax-note[popover] {
    opacity: 0;
    transform: translateY(4px);
    transition:
      opacity var(--motion-exit) var(--ease-leave),
      transform var(--motion-exit) var(--ease-leave),
      display var(--motion-exit) allow-discrete,
      overlay var(--motion-exit) allow-discrete;
  }
  .tax-note:popover-open {
    opacity: 1;
    transform: none;
    transition-duration: var(--motion-enter);
    transition-timing-function: var(--ease-arrive);
  }
  .tax-note[popover]:not(:popover-open) { pointer-events: none; }
  @starting-style {
    .tax-note:popover-open { opacity: 0; transform: translateY(4px); }
  }
}
```

Position the open surface in the layout before adding motion. The discrete display and overlay transitions keep the closing pixels available for the exit where supported. Reopening uses the native open state. For a modal with interactive descendants, use the dialog's focus and dismissal lifecycle and check focus restoration separately.

## CSS `linear()` Springs & Auto-Height Disclosures

Use CSS `linear()` for crisp spring curves without a JavaScript physics runtime, and `interpolate-size: allow-keywords` (with immediate fallback where unsupported) when a disclosure panel transitions cleanly to `height: auto`.

```css
:root {
  --ease-spring: linear(
    0, 0.009, 0.035 2.1%, 0.141, 0.281 6.7%, 0.723 12.9%,
    0.938 16.7%, 1.017, 1.077, 1.107 24.3%, 1.11 26.8%,
    1.092, 1.028 38.4%, 1.001, 0.989 49.4%, 0.996 63.3%, 1
  );
  interpolate-size: allow-keywords;
}
```

## Skeleton Shimmer & Swipe Gestures

- **Reduced-Motion Skeletons**: Under `prefers-reduced-motion: reduce`, freeze skeleton shimmer sweeps and render a quiet static tonal block (`var(--bg-subtle)`) paired with a text status or `aria-busy="true"` indicator.
- **Swipe / Bottom-Sheet Thresholds**: Only track continuous `translateY` along the active pointer drag; commit dismissal when either drag distance exceeds `40%` of sheet height or release velocity exceeds a quick flick threshold, and immediately spring back on cancel. Always provide an adjacent visible Close button and `Esc` shortcut (WCAG 2.5.7).

## Motion Anti-Patterns to Reject

| Anti-Pattern | Failure Mode | Replacement |
| :--- | :--- | :--- |
| `transition: all 200ms` | Animates unintended layout/color props, causes jank and flash on theme toggle | Explicitly list `opacity, transform` (or discrete `display`/`overlay`) |
| Animating `width`, `height`, `top`, `left` across lists | Triggers layout + paint on every frame (`CLS`, dropped frames) | Use `transform: translate(...) scale(...)` or `interpolate-size` for single disclosures |
| Per-item stagger across 20+ rows (`i * 50ms`) | Delays interactive reading by > 1s; irritates repeat users | Reveal group together or cap total sequence `<= 250ms` |
| Scroll-jacking / hijacking wheel inertia | Breaks assistive scroll, trackpads, and user reading control | Use CSS `scroll-timeline` / `view-timeline` on decorative media only, guarded by `prefers-reduced-motion` |
