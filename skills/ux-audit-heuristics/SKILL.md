---
name: ux-audit-heuristics
description: Conduct structured UX heuristic evaluations using Nielsen's 10 usability heuristics, cognitive load principles (Hick, Fitts, Jakob, Miller), user flow friction analysis, and P0-P3 severity scoring. Use when reviewing existing interfaces, diagnosing drop-off or user confusion, or validating wireframes and prototypes before shipping.
license: MIT
metadata:
  display-name: UX heuristics
  summary: Find friction in a user journey and prioritize fixes by their impact.
  author: Kaivian
  version: "1.0.0"
  category: ux-audit
  tags:
    - ux-audit
    - heuristics
    - usability
    - cognitive-load
    - conversion
---

# UX Heuristic Audit & Friction Analysis

Evaluate interfaces systematically from a first-time user's perspective, moving from critical task-blocking flaws down to polish improvements. Never give vague praise or generic advice—tie every finding to concrete UI evidence, violated principle, user impact, and an actionable fix.

## Audit Workflow

1. **Define User Goal & Context**
   - Identify the primary persona, target task(s), and success state before inspecting pixels.
   - Inspect both **desktop** (`1280px+`) and **mobile** (`375px–390px`) assumptions, plus keyboard-only interaction.

2. **Walk the Critical Path for Friction**
   - **Clarity in 5 Seconds**: Can a new user tell what the screen is, what value it offers, and what the primary CTA does?
   - **Cognitive Load (Hick's Law)**: Are too many equal-weight actions competing? Separate Primary, Secondary, and Destructive/Tertiary actions clearly.
   - **Target Acquisition (Fitts's Law)**: Are primary CTAs comfortably sized (`>= 44x44px` on touch) and placed near natural focal flow, while destructive actions require deliberate separation or confirmation?
   - **System Feedback**: Does every click/submit produce immediate feedback (`loading`, `optimistic`, `success`, or actionable `error`)?
   - **Forgiveness & Recovery**: Can users undo destructive edits, escape modals with `Esc`, or recover form inputs after a validation error without losing entered data?
   - **Visual hierarchy** — Ask the user to identify an item's title, current status and next action in a list of cards. Check whether competing fills, ambiguous card click areas or detached footers make them act on the wrong item. Repeat with wrapped labels and in both themes.
   - **Attention and recovery** — Try adding a record with a filter active. Can the person find the result with motion on and off? For a rejected submission, can they identify what happened, what was retained and how to recover after any toast disappears?
   - **Icon Recognition**: Compare repeated actions across toolbars, menus, and mobile layouts. Flag glyph changes for the same action, unfamiliar unlabeled actions, or a change of family or weight when it makes one control appear to have a different priority or state.

3. **Score Findings Using P0–P3 Severity**
   - **P0 (Blocker)**: Prevents task completion, causes data loss, or creates severe trust/accessibility failure. Fix before release.
   - **P1 (High Friction)**: Confusing hierarchy, missing empty/error states, or slow multi-step workaround.
   - **P2 (Medium Polish)**: Minor cognitive friction, inconsistent terminology, or suboptimal copy/affordance.
   - **P3 (Enhancement)**: Delight, shortcuts, or microcopy refinement.

4. **Consult the Complete Checklist**
   - Walk through all 10 Nielsen heuristics and cognitive UX patterns in [nielsen-and-cognitive-checklist.md](./references/nielsen-and-cognitive-checklist.md).

## Standard Audit Output Format

Structure every UX audit report as:

1. **Executive Summary**: Overall readiness score + Top 3 high-impact fixes.
2. **Prioritized Findings (`P0` → `P3`)**:
   - `[Severity] Short Title — Location`
   - **Heuristic / Principle**: e.g., *Error Prevention* or *Visual Hierarchy*
   - **Observation**: Exact UI behavior observed
   - **User Impact**: Why the user stalls, errs, or abandons
   - **Recommended Fix**: Specific structural, copy, or interaction change
3. **Quick Wins (< 30 min effort)** vs **Structural Improvements**.
