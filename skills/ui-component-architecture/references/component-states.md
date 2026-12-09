# Component 9-State Matrix & Form UX Reference

## 1. The 9-State Component Matrix

| State | Visual & Behavioral Contract |
| :--- | :--- |
| **1. Default** | Clean baseline resting state with clear affordance (borders, elevation, or contrast). |
| **2. Hover** | Subtle surface tint or elevation shift (`@media (hover: hover)` so mobile taps don't stick). |
| **3. Focus-Visible** | Unmistakable high-contrast outer ring (`outline: 2px solid var(--ring-focus); outline-offset: 2px;`). |
| **4. Active / Pressed** | Tactile feedback (`transform: scale(0.985)` or deeper background shade). |
| **5. Disabled** | Visually muted (`opacity: 0.5`, `cursor: not-allowed`) + tooltip or adjacent helper explaining *why* if non-obvious. Prefer `aria-disabled="true"` when keyboard discoverability matters. |
| **6. Loading** | Mark the updating region busy and prevent duplicate submissions. Keep control width stable. Choose a matched skeleton, a local status or measured progress according to the known layout and work. |
| **7. Empty** | Helpful illustration/icon (optional), concise headline explaining the state, and a primary CTA to create/reset filters. |
| **8. Error** | Preserve input, explain the outcome in user language, and offer the applicable correction, status check or support route. Keep essential recovery available. |
| **9. Success** | Clear confirmation (inline checkmark or `aria-live="polite"` toast) without blocking the next user action. |

## 2. Accessible Form Field Anatomy

```html
<div class="field">
  <label for="project-slug" class="field-label">
    Project slug <span aria-hidden="true">*</span>
  </label>
  <input
    id="project-slug"
    name="slug"
    type="text"
    required
    autocomplete="off"
    aria-invalid="true"
    aria-describedby="project-slug-hint project-slug-error"
  />
  <p id="project-slug-hint" class="field-hint">
    Lowercase letters, numbers, and hyphens only.
  </p>
  <p id="project-slug-error" class="field-error" role="alert">
    Use hyphens instead of spaces (for example: my-design-system).
  </p>
</div>
```

## 3. Destructive Action Safety Matrix

| Risk Level | Example | Required Guardrail |
| :--- | :--- | :--- |
| **Low / Reversible** | Archive note, remove filter chip | Apply the action and offer Undo or an accessible recovery path such as an archive view. |
| **Medium** | Remove team member, reset draft | Inline confirmation popover or modal naming target item |
| **High / Irreversible** | Delete workspace, revoke production key | Modal requiring typing target identifier + non-primary destructive button styling |
