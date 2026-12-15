# Semantic colors, type and spacing

## Assign colors by what the user sees

| Where | Fill and foreground | Decision |
| --- | --- | --- |
| Page, card and nested panel | `--bg-canvas`, `--bg-surface`, `--bg-subtle` with `--fg-primary` or `--fg-secondary` | Keep text hierarchy consistent across adjacent surfaces. A nested group often needs only a quieter fill or extra spacing. |
| Menu or dialog | `--bg-elevated` with `--fg-primary` | Give the panel an edge or shadow that separates it from its host. Use a backdrop for a modal. |
| Fields | `--bg-field`, `--fg-primary`, `--border-control` | Check input boundaries against the surrounding card. A decorative divider can be quieter than an edge needed to recognize a control. |
| Primary action | `--accent-primary` with `--fg-on-accent` | Check the label at rest, hover and press. A light accent in dark mode may need a dark label. Keep selection, focus and press independently identifiable. |
| Feedback | Paired subtle fills and readable foregrounds for danger, success and warning | Use the pair for compact inline feedback. Add the status in words. Reserve a strong danger fill for an action whose consequence warrants it. |
| Focus | `--ring-focus` | Verify the ring against the surface it actually touches. Use an offset or two-color treatment where the same control can appear on varied fills. |

## System colors for custom controls

Test custom checkboxes with forced colors active as well as with both theme preferences. Compare unchecked, mixed, checked, disabled and keyboard-focused states on the actual surface. A fill or shadow can disappear when the browser substitutes system colors. Keep the boundary and check or dash discernible and give focus its own outline. For disabled controls, use an appropriate system color such as `GrayText` when an override is needed. Fluent UI assigns it to both the disabled label and indicator. Check that the drawn mixed state also matches the native checkbox state. [Fluent UI checkbox styles](https://github.com/microsoft/fluentui/blob/b230589f642b1e62f0bd01ac056c104e2a6eba70/packages/react-components/react-checkbox/library/src/components/Checkbox/useCheckboxStyles.styles.ts)

## A standalone CSS theme

These example pairs use sRGB values for easy sampling. OKLCH or HSL palettes can supply the same roles. When varying lightness or chroma, measure the resulting foreground/background contrast. The same lightness step can produce different contrast at different hues.

```css
:root {
  color-scheme: light dark;
  --blue-700: #1749a5;
  --blue-300: #a9c7ff;
  --bg-canvas: light-dark(#f3f5f8, #10151d);
  --bg-surface: light-dark(#ffffff, #1b2330);
  --bg-subtle: light-dark(#e9eef5, #283343);
  --bg-elevated: light-dark(#ffffff, #303d50);
  --bg-field: light-dark(#ffffff, #151c26);
  --fg-primary: light-dark(#17202e, #f4f7fb);
  --fg-secondary: light-dark(#475569, #c2cddd);
  --border-subtle: light-dark(#d1d9e4, #425067);
  --border-control: light-dark(#65758a, #94a6bf);
  --accent-primary: light-dark(var(--blue-700), var(--blue-300));
  --accent-primary-hover: light-dark(#103a89, #bdd4ff);
  --accent-primary-pressed: light-dark(#0b2b69, #93b8ff);
  --fg-on-accent: light-dark(#ffffff, #10203e);
  --bg-danger-soft: light-dark(#ffe7e5, #50252c);
  --fg-danger: light-dark(#892222, #ffcccc);
  --bg-success-soft: light-dark(#dbf4e6, #163b30);
  --fg-success: light-dark(#175435, #acf0c8);
  --bg-warning-soft: light-dark(#fff0c9, #46351b);
  --fg-warning: light-dark(#684500, #ffe3a2);
  --bg-info-soft: light-dark(#e0f0ff, #17344f);
  --fg-info: light-dark(#0f4c81, #b8dcff);
  --bg-scrim: light-dark(#10151d80, #05080db3);
  --ring-focus: light-dark(#064fc4, #a2cbff);
  --shadow-surface: light-dark(0 1px 3px #10151d14, 0 0 0 1px #ffffff14);
  --shadow-elevated: light-dark(0 12px 32px #10151d24, 0 16px 40px #05080d80);
  --z-base: 0;
  --z-sticky: 20;
  --z-overlay: 40;
  --z-popover: 50;
  --z-toast: 60;
  --radius-md: 0.5rem;
  --radius-lg: 1.25rem;
}
[data-theme="light"] { color-scheme: light; }
[data-theme="dark"] { color-scheme: dark; }

@media (prefers-contrast: more) {
  :root {
    --border-subtle: light-dark(#65758a, #9fb1c9);
    --border-control: light-dark(#243247, #d7e3f4);
    --fg-secondary: light-dark(#17202e, #f4f7fb);
  }
}

body { background: var(--bg-canvas); color: var(--fg-primary); }
```

## Legacy Browser Fallback & State Derivation (`color-mix()`)

For targets that lack CSS `light-dark()`, keep identical semantic token names across `:root`, `@media (prefers-color-scheme: dark)`, `[data-theme="light"]`, and `[data-theme="dark"]`. Derive subtle hover tints cleanly with `color-mix()` instead of hardcoding extra shades:

```css
:root {
  --surface-hover: color-mix(in oklch, var(--bg-surface) 92%, var(--fg-primary));
}

@supports not (color: light-dark(white, black)) {
  :root {
    --bg-canvas: #f3f5f8;
    --fg-primary: #17202e;
  }
  @media (prefers-color-scheme: dark) {
    :root:not([data-theme="light"]) {
      --bg-canvas: #10151d;
      --fg-primary: #f4f7fb;
    }
  }
  :root[data-theme="dark"] {
    --bg-canvas: #10151d;
    --fg-primary: #f4f7fb;
  }
}
```

For a brand override, set accent values together with their hover, pressed and foreground roles on the themed root. Declare derived aliases within that scope when they reference locally overridden primitives.

## Optional mapping for an existing Tailwind CSS v4 project

```css
@import "tailwindcss";

@theme inline {
  --color-canvas: var(--bg-canvas);
  --color-surface: var(--bg-surface);
  --color-elevated: var(--bg-elevated);
  --color-ink: var(--fg-primary);
  --color-ink-muted: var(--fg-secondary);
  --color-accent: var(--accent-primary);
  --color-border-subtle: var(--border-subtle);

  --radius-card: var(--radius-lg);
  --radius-control: var(--radius-md);
}
```

## Visual search

Eye tracking on text-heavy web pages shows that a reader looking for a particular fact may scan headings or pick out a distinctive number. A dense passage can produce a different path. Choose type roles for the task and language. A gaze plot alone cannot tell you whether someone understood the answer. [NN/g eye-tracking examples](https://www.nngroup.com/articles/text-scanning-patterns-eyetracking/)

For example, on a list of invoices the question “Which overdue invoice is due first?” requires an invoice identity, status and date in each row. Keep those attributes in the same order, use a textual status and reserve enough space for localized dates. Compare it with the narrow layout where the columns stack. Record which row the person selects and whether they read the issue date as the due date. That error points to a label or grouping change even when every color pair passes contrast.

## Typography pairing

| Role | Size Range | Line Height | Tracking | Font Weight |
| :--- | :--- | :--- | :--- | :--- |
| Display / Hero | `clamp(2.25rem, 4vw + 1rem, 4rem)` | `1.05–1.12` | `-0.03em` | `600–700` |
| Page Title (`h1`) | `clamp(1.625rem, 2vw + 1rem, 2.25rem)` | `1.15–1.25` | `-0.02em` | `600–700` |
| Section Heading (`h2`) | `1.25rem–1.5rem` | `1.25–1.35` | `-0.015em` | `600` |
| Body | `0.9375rem–1rem` (`15–16px`) | `1.5–1.65` | `0em` | `400` |
| UI Control / Label | `0.8125rem–0.875rem` | `1.25–1.4` | `0em` | `500` |
| Caption / Micro | `0.75rem` (`12px` floor) | `1.35–1.45` | `0.01em` | `400–500` |

## 4px / 8px spacing scale

| Token | Value | Primary Usage |
| :--- | :--- | :--- |
| `--space-1` | `4px` (`0.25rem`) | Icon-to-text tight gap, badge padding |
| `--space-2` | `8px` (`0.5rem`) | Inline control gap, compact input padding |
| `--space-3` | `12px` (`0.75rem`) | Form field vertical rhythm, small card gap |
| `--space-4` | `16px` (`1rem`) | Standard card padding (mobile), stack gap |
| `--space-6` | `24px` (`1.5rem`) | Desktop card padding, section sub-group |
| `--space-8` | `32px` (`2rem`) | Grid gutters, major component separation |
| `--space-12` | `48px` (`3rem`) | Page section rhythm |
| `--space-16` | `64px` (`4rem`) | Hero / major vertical breathing room |
