# Nielsen's 10 Heuristics & Cognitive UX Checklist

## Nielsen's 10 Usability Heuristics (Code & UI Checks)

1. **Visibility of System Status**
   - Active navigation item clearly marked (`aria-current="page"` + visual indicator).
   - Activation is acknowledged promptly. A fast result can appear directly. For longer work, the waiting cue fits the affected region, its expected layout and any measurable progress.
   - Multi-step flows display current step and remaining steps.

2. **Match Between System and the Real World**
   - Copy speaks user domain language rather than internal database fields (`user_uuid_hash`, `HTTP 422`).
   - Dates, numbers, and currencies respect user locale.

3. **User Control and Freedom**
   - Every modal/drawer has a clear close button (`X` / Cancel) and closes on `Escape`.
   - Destructive actions either support Undo toast or require explicit confirmation naming the target item.
   - Back/cancel actions preserve or warn before discarding unsaved form input.

4. **Consistency and Standards**
   - Identical concepts use identical labels (don't mix "Delete", "Remove", and "Archive" for the same action).
   - Primary buttons sit consistently on the same side across dialogs and toolbars.

5. **Error Prevention**
   - Disable or guard invalid state transitions early, OR explain *why* an action is unavailable.
   - Provide inline format hints (`YYYY-MM-DD`, password rules visible *before* typing) rather than punishing on submit.

6. **Recognition Rather Than Recall**
   - Keep context visible (e.g., show selected plan/summary during checkout; show active filters as removable chips).
   - Placeholder text never replaces persistent `<label>` elements.

7. **Flexibility and Efficiency of Use**
   - Provide keyboard shortcuts (`Cmd/Ctrl+K`, `/` search focus, `Enter` submit) without breaking single-key screen-reader navigation.
   - Offer sensible defaults and bulk actions in data tables.

8. **Aesthetic and Minimalist Design**
   - Remove redundant borders, decorative KPIs, or duplicate labels that dilute primary signal.
   - Progressive disclosure for advanced settings (`Advanced options` accordion/drawer).

9. **Help Users Recognize, Diagnose, and Recover from Errors**
   - Error messages state **what happened** and **how to fix it** right beside the offending field.
   - Never clear valid fields or passwords unnecessarily when server validation fails (except high-security re-entry rules).

10. **Help and Documentation**
    - Empty states explain *what goes here*, *why it matters*, and offer a **1-click primary CTA** to populate or create the first item.

## Using cognitive research in a walkthrough

- **Hick studied reaction time when selecting a response to a stimulus.** For navigation, give someone a destination such as “get a copy of last month's bill”. Check their first choice and where similar labels lead. Group or rename ambiguous destinations before hiding frequently used ones behind another level. [Hick's choice-reaction experiments](https://doi.org/10.1080/17470215208416600)
- **Fitts's law relates aimed movement time to distance and target width along the movement.** Trace the path from a selected row to its action. Inspect the interactive rectangle and its nearest neighbor. Try the same task by touch with a scroll starting on the action. Note misses, unintended commits and the cost of undoing them.
- **Familiarity depends on the audience and task.** For an unfamiliar icon or term, ask what will happen before activation. Compare answers from a newcomer and a repeat user if both use the feature. A recognizable symbol can still predict the wrong scope, such as deleting a row or the whole list.
- **Miller studied immediate memory and chunking.** Look for facts that disappear between steps. Keep a plan name, billing period and current selection available while comparing alternatives. Group inputs that answer one question, such as the parts of a date. The task determines where the group ends. [Miller's paper on memory span](https://stanford.edu/~knutson/jdm/miller56.pdf)
