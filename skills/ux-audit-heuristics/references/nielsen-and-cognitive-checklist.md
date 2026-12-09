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

## Cognitive UX Laws

- **Hick's Law**: Decision time grows logarithmically with choices. Cap top-level nav to 5–7 items; group settings into scannable sections.
- **Fitts's Law**: Hit target size + proximity dictate speed. Keep primary action close to the form/content it submits; separate `Delete` from `Save`.
- **Jakob's Law**: Users expect familiar mental models (top-left logo links home, cart/profile top-right, search bar magnifying glass). Innovate on value, not basic navigation conventions.
- **Miller's Law**: Chunk dense forms and tables into digestible groups (`3–5` fields per logical group).
