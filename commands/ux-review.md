---
description: Review task clarity, feedback and recovery, then prioritize usability fixes by user impact.
---

# /ux-review

Use the installed `ux-audit-heuristics` skill for a task-based usability review.

1. Identify the person's intent, starting state and observable success. If the evidence is a screenshot, describe what is visible and which interaction needs testing.
2. Use the evidence already supplied. Open the relevant section of `references/nielsen-and-cognitive-checklist.md` for a disputed heuristic or `references/product-decisions.md` for a purchase or funnel question. Run a live path when requested or when the finding depends on unobserved behavior.
3. Exercise the recovery path that fits the task. For plan checkout, start with a non-default term, inspect and reverse any term change, then use browser Back and re-enter checkout. Compare the original and final amounts and billing periods. For a write, check that the result can be located, a rejection preserves work, and support is reachable when it owns the recovery.
4. Report concrete `P0`–`P3` findings with the evidence type, consequence, proposed fix and a way to verify it. Label explanations for user behavior as hypotheses unless supported by user evidence.
