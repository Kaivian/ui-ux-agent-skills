---
name: ai-interface-patterns
description: Design resilient, accessible AI and streaming user interfaces, covering token streaming, user scroll sovereignty, stop/regenerate controls, tool-call transparency, human-in-the-loop approvals, citations, and throttled aria-live announcements. Use when building chat UIs, copilots, inline AI actions, or agentic workflows.
license: MIT
metadata:
  display-name: AI & streaming UX
  summary: Build predictable streaming UIs with user scroll control, tool transparency, and safe approvals.
  author: Kaivian
  version: "2.1.0"
  category: ai-patterns
  tags: ai-ux, streaming, chat-ui, human-in-the-loop, aria-live, accessibility
---

# AI, Streaming & Agentic Interface Patterns

AI interfaces shift continuously while generating text and calling tools. Poorly engineered streaming UIs hijack scroll position, spam screen readers token-by-token, obscure automated side effects, or trap users with unclear failure recovery.

## Core AI Interaction Rules

1. **User Scroll Sovereignty & Stop Controls**
   - Only auto-scroll during streaming while the user remains anchored near the bottom (`<= 48px` from scroll end). The instant the user scrolls up to read earlier content, **stop auto-scrolling immediately** and show a subtle **Jump to latest** button.
   - Always render an accessible **Stop generating** button (`type="button"`) during active streaming that cancels the `AbortController`, preserves all partial output generated so far, and leaves prompt editing/retry ready.

2. **Throttled Screen Reader Announcements (Never Token-by-Token)**
   - Never place `aria-live="polite"` directly on a rapidly mutating token stream (it floods screen readers with hundreds of partial fragments).
   - Announce concise milestone updates in a separate polite status region: `"Generating response"`, optional tool state (`"Searching documentation"`), and `"Response complete"` once streaming settles (with focus kept on the composer or user control).

3. **Tool Transparency & Human-in-the-Loop Safety**
   - Separate AI **reasoning / tool-call steps** from the final answer in collapsible disclosure blocks (`<details>`) so users can inspect inputs/outputs without cluttering the primary response.
   - Require explicit **Approve / Cancel** confirmation cards before executing irreversible, external, or financial tool actions—naming the exact target, parameters, and consequence.

4. **Pattern References**
   - Read [Streaming and controls](./references/streaming-and-controls.md) for smart auto-scroll state machines, stop/regenerate/edit flows, layout stability during markdown streaming, and starter prompts.
   - Read [Agentic trust and accessibility](./references/agentic-trust-and-a11y.md) for tool-step disclosure, approval gates, inline citations, rate-limit/timeout recovery, and `aria-live` throttling.

## Verification Checklist

- [ ] Scrolling upward mid-stream immediately yields auto-scroll and reveals a keyboard-accessible **Jump to latest** control
- [ ] Activating **Stop** aborts network streaming cleanly and retains partial output + retry option
- [ ] Screen reader `aria-live` announcements fire on milestones rather than every streamed token chunk
- [ ] Sensitive tool calls display clear scope and require explicit confirmation before side effects run
