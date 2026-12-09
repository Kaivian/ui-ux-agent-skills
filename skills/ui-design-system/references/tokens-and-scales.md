# Design Tokens, Scales, and Tailwind v4 Reference

## 1. Semantic CSS Custom Properties Template (OKLCH + Fallback)

```css
:root {
  color-scheme: light;

  /* Surfaces */
  --bg-canvas: oklch(0.985 0.004 250);
  --bg-surface: oklch(1 0 0);
  --bg-elevated: oklch(1 0 0);
  --bg-subtle: oklch(0.955 0.008 250);

  /* Foregrounds */
  --fg-primary: oklch(0.18 0.02 255);
  --fg-secondary: oklch(0.42 0.02 255);
  --fg-muted: oklch(0.55 0.015 255);
  --fg-inverse: oklch(0.985 0.004 250);

  /* Borders & Dividers */
  --border-subtle: oklch(0.90 0.008 255);
  --border-strong: oklch(0.76 0.015 255);

  /* Brand & Semantic Status */
  --accent-primary: oklch(0.54 0.21 262);
  --accent-primary-hover: oklch(0.48 0.22 262);
  --status-success: oklch(0.56 0.16 150);
  --status-warning: oklch(0.68 0.16 75);
  --status-danger: oklch(0.56 0.21 25);

  /* Focus Ring */
  --ring-focus: oklch(0.58 0.22 262);

  /* Radius & Elevation */
  --radius-sm: 0.375rem;
  --radius-md: 0.625rem;
  --radius-lg: 1rem;
  --shadow-sm: 0 1px 2px oklch(0.15 0.02 255 / 0.06);
  --shadow-md: 0 8px 24px -4px oklch(0.15 0.02 255 / 0.10);
}

[data-theme="dark"] {
  color-scheme: dark;

  --bg-canvas: oklch(0.14 0.018 258);
  --bg-surface: oklch(0.18 0.02 258);
  --bg-elevated: oklch(0.22 0.022 258);
  --bg-subtle: oklch(0.24 0.02 258);

  --fg-primary: oklch(0.95 0.006 250);
  --fg-secondary: oklch(0.76 0.014 255);
  --fg-muted: oklch(0.62 0.014 255);
  --fg-inverse: oklch(0.16 0.02 255);

  --border-subtle: oklch(0.28 0.018 258);
  --border-strong: oklch(0.40 0.022 258);

  --accent-primary: oklch(0.68 0.18 262);
  --accent-primary-hover: oklch(0.74 0.17 262);
  --shadow-sm: 0 1px 2px oklch(0 0 0 / 0.35), inset 0 1px 0 oklch(1 0 0 / 0.05);
  --shadow-md: 0 12px 32px -4px oklch(0 0 0 / 0.50), inset 0 1px 0 oklch(1 0 0 / 0.07);
}
```

## 2. Tailwind CSS v4 `@theme` Mapping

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

## 3. Typography Pairing Rules

| Role | Size Range | Line Height | Tracking | Font Weight |
| :--- | :--- | :--- | :--- | :--- |
| Display / Hero | `clamp(2.25rem, 4vw + 1rem, 4rem)` | `1.05–1.12` | `-0.03em` | `600–700` |
| Page Title (`h1`) | `clamp(1.625rem, 2vw + 1rem, 2.25rem)` | `1.15–1.25` | `-0.02em` | `600–700` |
| Section Heading (`h2`) | `1.25rem–1.5rem` | `1.25–1.35` | `-0.015em` | `600` |
| Body | `0.9375rem–1rem` (`15–16px`) | `1.5–1.65` | `0em` | `400` |
| UI Control / Label | `0.8125rem–0.875rem` | `1.25–1.4` | `0em` | `500` |
| Caption / Micro | `0.75rem` (`12px` floor) | `1.35–1.45` | `0.01em` | `400–500` |

## 4. 4px / 8px Spacing Scale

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
