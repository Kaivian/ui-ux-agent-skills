---
name: ux-audit-heuristics
description: Audit task flows with Nielsen's heuristics and behavioral research. Use when reviewing findability, control errors, onboarding, purchase decisions, cancellation or drop-off. Prioritize reproducible problems with P0–P3 severity and identify hypotheses that need user evidence.
license: MIT
metadata:
  display-name: UX heuristics
  summary: Trace task failures, interpret drop-off and test whether people can make informed choices.
  author: Kaivian
  version: "1.2.0"
  category: ux-audit
  tags: ux-audit, heuristics, usability, cognitive-load, conversion
---

# UX Heuristic Audit & Friction Analysis

Start with the person's reason for using the product. Someone comparing plans, someone ready to pay and someone trying to stop renewal have different success conditions on the same site.

## Audit Workflow

Start with the supplied artifact. Copy and hierarchy can often be reviewed directly. Use a current trace or the [browser evidence workflow](./references/browser-evidence.md) for an unresolved interaction or a requested live review. Record the value or visual state that settles it.

1. **Define User Goal & Context**
   - State the starting condition, task and observable success. Include a returning or interrupted user when their choices or retained state affect the outcome.
   - Start with the affected viewport and input. Add a variant when it exercises a different layout or interaction, or the requested scope calls for it.

2. **Choose the checks that affect the task**
   - **Findability and recognition.** Use the person's vocabulary. In a user session, record first choice and backtracking. In a walkthrough, identify competing labels, glyphs or row actions.
   - **Choice.** Check that comparable units, terms and consequences are visible at the decision.
   - **Control and feedback.** Try adjacent targets with the affected input. Verify the action reaches the intended item and the result remains recognizable after feedback fades.
   - **Recovery.** Follow the relevant exit, undo or retry. For a rejected write, check retained input. For a new record, check where it lands under the active sort and filter.

3. **Score Findings Using P0–P3 Severity**
   - **P0 (Blocker)**: Prevents task completion, causes data loss, or creates severe trust/accessibility failure. Fix before release.
   - **P1 (High Friction)**: Confusing hierarchy, missing empty/error states, or slow multi-step workaround.
   - **P2 (Medium Polish)**: Minor cognitive friction, inconsistent terminology, or suboptimal copy/affordance.
   - **P3 (Enhancement)**: Shortcuts or microcopy refinement.

4. **Look up a reference when needed**
   - For a heuristic in doubt, consult the [cognitive checklist](./references/nielsen-and-cognitive-checklist.md). For a funnel diagnosis, use [product decisions and behavioral evidence](./references/product-decisions.md). For a plan change, jump to [returning to checkout](./references/product-decisions.md#changing-your-mind-at-checkout).

## Standard Audit Output Format

1. Summarize which tasks succeeded or failed and the most consequential fixes.
2. For each P0–P3 finding give the location, starting state, evidence type (source inspection, walkthrough, observed participant or product data), exact observation, consequence and recovery cost. Mark inferred impact as a hypothesis. A high-severity reproducible blocker can be established from one path. Frequency requires separate evidence.
3. Give a concrete fix and a repeatable check that would demonstrate improvement. Distinguish quick fixes from structural work when that helps triage.
