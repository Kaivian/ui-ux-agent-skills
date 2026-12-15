# Framework Component Companion Recipes

## React & Next.js App Router

- **Ref & ARIA Composition**: Forward refs (`ref` prop in React 19 or `forwardRef`) to the actual native `<button>`, `<input>`, or `<a href>` element. Merge caller `aria-describedby` IDs with internal hint/error IDs (`[callerId, hintId, errorId].filter(Boolean).join(' ')`) and compose `onClick` / `onBlur` handlers rather than overwriting them.
- **Stable Pending Buttons**: During async form actions (`useActionState` / `isPending`), keep button width fixed and guard duplicate submits (`aria-disabled={isPending}` or `disabled` while moving focus safely if focus would vanish).
- **Hydration-Safe Theme Script**: Emit the tiny blocking `<script>` before hydration that reads `localStorage.getItem('ui-theme')` and sets `document.documentElement.dataset.theme` cleanly; avoid reading `localStorage` unconditionally inside SSR render bodies.

## Vue 3 / Nuxt

- **Attribute Inheritance & Slots**: Use `defineOptions({ inheritAttrs: false })` on wrapped field containers and bind `v-bind="$attrs"` directly onto the inner `<input>` or `<button>` so `aria-*`, `id`, and event listeners land on the real interactive control.
- **Teleported Overlays & Theme Scope**: When `<Teleport to="body">` renders menus or dialogs outside a locally themed subtree, explicitly bind `data-theme` and brand CSS custom properties onto the teleported container so contrast pairs survive.

## Svelte 5

- **Runes & Snippet Slots**: Accept `children` and optional named snippets (`footer?: Snippet`) cleanly, omit wrapper padding elements when optional snippets are `undefined`, and spread `...restProps` onto the underlying native `<button>`/`<input>`.
- **Progressive Disclosure with `<svelte:element>`**: Keep tag semantics honest (`<a href>` when `href` is defined, `<button type="button">` otherwise) instead of attaching `onclick` handlers to `<div>` containers.
