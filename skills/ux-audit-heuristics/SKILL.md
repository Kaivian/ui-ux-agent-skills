---
name: ux-audit-heuristics
description: Audit task flows with Nielsen's heuristics and behavioral research. Use when reviewing findability, control errors, onboarding, purchase decisions, cancellation or drop-off. Prioritize reproducible problems with P0–P3 severity and identify hypotheses that need user evidence.
license: MIT
metadata:
  display-name: UX heuristics
  summary: Trace task failures, interpret drop-off and test whether people can make informed choices.
  author: Kaivian
  version: "1.1.0"
  category: ux-audit
  tags: ux-audit, heuristics, usability, cognitive-load, conversion
---

# UX Heuristic Audit & Friction Analysis

Start with the person's reason for using the product. Someone comparing plans, someone ready to pay and someone trying to stop renewal have different success conditions on the same site.

## Audit Workflow

When a route or story is available, use the [browser evidence workflow](./references/browser-evidence.md) to record the user task, observed focus, measurements and screenshots. Use source locations for findings based on code inspection.

1. **Define User Goal & Context**
   - State the starting condition, task and observable success. Include a returning or interrupted user when their choices or retained state affect the outcome.
   - Inspect both **desktop** (`1280px+`) and **mobile** (`375px–390px`) assumptions, plus keyboard-only interaction.

2. **Walk the Critical Path for Friction**
   - **Findability.** Give a task in the person's vocabulary without naming the control. In user sessions, record the first selection, backtracking and eventual outcome. In an expert walkthrough, record the available labels and plausible competing paths.
   - **Choice.** Name the differences a person needs to compare. Check whether units, consequences and alternatives are visible when the decision is made.
   - **Target acquisition.** Try adjacent controls from the preceding action with the relevant input. Check actual hit areas, accidental activation and whether the person can recover.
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
   - Use the [heuristic and cognitive checklist](./references/nielsen-and-cognitive-checklist.md) for inspection. For onboarding, repeat use, cancellation or a funnel diagnosis, use [Product decisions and behavioral evidence](./references/product-decisions.md) to choose a task and a measure. For subscriptions, follow [changing your mind at checkout](./references/product-decisions.md#changing-your-mind-at-checkout) through the second visit to the payment screen.

## Standard Audit Output Format

1. Summarize which tasks succeeded or failed and the most consequential fixes.
2. For each P0–P3 finding give the location, starting state, evidence type (source inspection, walkthrough, observed participant or product data), exact observation, consequence and recovery cost. Mark inferred impact as a hypothesis. A high-severity reproducible blocker can be established from one path. Frequency requires separate evidence.
3. Give a concrete fix and a repeatable check that would demonstrate improvement. Distinguish quick fixes from structural work when that helps triage.
