# Motion Tokens, Easing Curves & Reduced Motion Reference

## 1. Standard Motion Custom Properties

```css
:root {
  --duration-fast: 120ms;
  --duration-base: 180ms;
  --duration-slow: 260ms;

  /* Snappy deceleration for entrances */
  --ease-out-expo: cubic-bezier(0.16, 1, 0.3, 1);
  /* Crisp acceleration for exits */
  --ease-in-quad: cubic-bezier(0.55, 0.085, 0.68, 0.53);
  /* Balanced symmetric state change */
  --ease-in-out: cubic-bezier(0.4, 0, 0.2, 1);
}

@media (prefers-reduced-motion: reduce) {
  :root {
    --duration-fast: 1ms;
    --duration-base: 1ms;
    --duration-slow: 1ms;
  }

  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
```

## 2. Entry Animation via `@starting-style` (No JS Required)

```css
dialog[open] {
  opacity: 1;
  transform: translateY(0) scale(1);
  transition:
    opacity var(--duration-base) var(--ease-out-expo),
    transform var(--duration-base) var(--ease-out-expo),
    display var(--duration-base) allow-discrete;
}

@starting-style {
  dialog[open] {
    opacity: 0;
    transform: translateY(8px) scale(0.98);
  }
}
```

## 3. Smooth Accordion Without Animating `height`

```css
.accordion-panel {
  display: grid;
  grid-template-rows: 0fr;
  transition: grid-template-rows var(--duration-base) var(--ease-out-expo);
}

.accordion-panel[data-open="true"] {
  grid-template-rows: 1fr;
}

.accordion-inner {
  overflow: hidden;
}
```
