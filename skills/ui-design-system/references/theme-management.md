# Managing theme preference and scope

## System, light and dark

Keep one preference for the product. Store the user's choice of `light` or `dark`. Represent `system` by removing the override. With the [paired CSS theme](./tokens-and-scales.md), the root's default `color-scheme: light dark` follows the device, including changes while the page is open. An explicit `data-theme` sets a single scheme for the page and its native controls.

For a static or client-rendered page, put this small initializer in the head before the theme stylesheet. A server-rendered product that already stores the preference in a cookie can emit the attribute on the initial HTML and use the same preference during hydration.

```html
<script>
  try {
    const preference = localStorage.getItem("ui-theme");
    if (preference === "light" || preference === "dark") {
      document.documentElement.dataset.theme = preference;
    }
  } catch { /* System colors apply when storage is unavailable. */ }
</script>
```

Use a labeled native selector if the product offers all three choices. In the settings view, render this markup and run the handler after the control exists.

```html
<label for="theme-choice">Appearance</label>
<select id="theme-choice">
  <option value="system">Use device setting</option>
  <option value="light">Light</option>
  <option value="dark">Dark</option>
</select>
<script>
  const root = document.documentElement;
  const choice = document.querySelector("#theme-choice");
  choice.value = root.dataset.theme || "system";
  choice.addEventListener("change", () => {
    const mode = choice.value;
    if (mode === "system") delete root.dataset.theme;
    else root.dataset.theme = mode;
    try {
      if (mode === "system") localStorage.removeItem("ui-theme");
      else localStorage.setItem("ui-theme", mode);
    } catch { /* The current page still uses the selected mode. */ }
  });
</script>
```

## Nested surfaces and overlays

- Give a card a surface token and a matching foreground. Let ordinary children inherit text color. Give an accent button its own paired foreground. A status badge needs both halves of its status pair even when it appears inside an already tinted card.
- Keep page preference on the document root so a dialog mounted under the body inherits it. For a differently themed subtree, mount its overlay within the same theme scope or apply the same resolved scheme **and brand roles** to an overlay host. A DOM portal inherits styles from its mount point. Native top-layer promotion of an existing dialog preserves its DOM ancestry.
- Keep density, shape and brand independent from mode. A user changing to dark mode should still see the same spacing and geometry. Scope a compact density to the table or toolbar that needs it.

## Exercise the theme

| Change | Expected result |
| --- | --- |
| First visit, device switches while open | With System selected, canvas, controls and open overlays follow the device. |
| Pick Dark on a light device, then reload | The first painted page and the selector agree on Dark. Switching back to System removes the saved override. |
| Reload with storage blocked or an obsolete stored value | Initial rendering succeeds using the system setting. Picking another mode still affects the current page. |
| Open a menu inside a branded or oppositely themed region | The floating surface, nested field, text and focus ring use the same theme contract as the trigger. |
| Check hover, press, focus, invalid and selected states | Measure the rendered color pairs, including translucent fills composited on each host surface. Check ordinary text at 4.5:1 and essential control edges and focus indicators at 3:1. In forced colors, preserve native outlines and use text or shape to identify selection and status. |
