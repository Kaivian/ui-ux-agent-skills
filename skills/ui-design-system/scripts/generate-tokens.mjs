#!/usr/bin/env node
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
import { oklchToSrgb, wcagContrast } from './check-contrast.mjs';

function toHex({ r, g, b }) {
  const ch = (v) => Math.round(Math.max(0, Math.min(1, v)) * 255).toString(16).padStart(2, '0');
  return `#${ch(r)}${ch(g)}${ch(b)}`;
}

function oklchHex(L, C, h) {
  return toHex(oklchToSrgb(L, C, h, 1));
}

function findAccessibleLightness({ C, h, targetHex, minRatio, from, to, step }) {
  const target = oklchToSrgbFromHex(targetHex);
  const steps = Math.round(Math.abs(to - from) / Math.abs(step));
  for (let i = 0; i <= steps; i += 1) {
    const L = from + i * step;
    const candidate = oklchToSrgb(L, C, h, 1);
    if (wcagContrast(candidate, target) >= minRatio) {
      return toHex(candidate);
    }
  }
  return oklchHex(to, C, h);
}

function oklchToSrgbFromHex(hex) {
  const clean = hex.replace('#', '');
  return {
    r: parseInt(clean.slice(0, 2), 16) / 255,
    g: parseInt(clean.slice(2, 4), 16) / 255,
    b: parseInt(clean.slice(4, 6), 16) / 255,
    a: 1,
  };
}

function bestForegroundOn(bgHex) {
  const bg = oklchToSrgbFromHex(bgHex);
  const white = { r: 1, g: 1, b: 1, a: 1 };
  const darkInk = oklchToSrgbFromHex('#10151d');
  return wcagContrast(white, bg) >= wcagContrast(darkInk, bg) ? '#ffffff' : '#10151d';
}

export function generateTokenPack({
  brandHue = 225,
  neutralHue = 225,
  brandChroma = 0.16,
  format = 'all',
} = {}) {
  const hBrand = ((Number(brandHue) % 360) + 360) % 360;
  const hNeutral = ((Number(neutralHue) % 360) + 360) % 360;
  const chroma = Math.max(0.02, Math.min(0.28, Number(brandChroma)));

  const lightCanvas = oklchHex(0.972, 0.008, hNeutral);
  const lightSurface = '#ffffff';
  const lightSubtle = oklchHex(0.938, 0.012, hNeutral);
  const lightField = '#ffffff';
  const lightFgPrimary = findAccessibleLightness({
    C: 0.016, h: hNeutral, targetHex: lightCanvas, minRatio: 11, from: 0.30, to: 0.16, step: -0.02,
  });
  const lightFgSecondary = findAccessibleLightness({
    C: 0.018, h: hNeutral, targetHex: lightSubtle, minRatio: 5.2, from: 0.55, to: 0.25, step: -0.02,
  });
  const lightBorderSubtle = oklchHex(0.87, 0.014, hNeutral);
  const lightBorderControl = findAccessibleLightness({
    C: 0.02, h: hNeutral, targetHex: lightField, minRatio: 3.6, from: 0.65, to: 0.35, step: -0.02,
  });

  const darkCanvas = oklchHex(0.185, 0.014, hNeutral);
  const darkSurface = oklchHex(0.235, 0.015, hNeutral);
  const darkSubtle = oklchHex(0.285, 0.016, hNeutral);
  const darkElevated = oklchHex(0.315, 0.016, hNeutral);
  const darkField = oklchHex(0.205, 0.014, hNeutral);
  const darkFgPrimary = findAccessibleLightness({
    C: 0.01, h: hNeutral, targetHex: darkElevated, minRatio: 9.5, from: 0.88, to: 0.98, step: 0.01,
  });
  const darkFgSecondary = findAccessibleLightness({
    C: 0.018, h: hNeutral, targetHex: darkElevated, minRatio: 5.2, from: 0.72, to: 0.92, step: 0.01,
  });
  const darkBorderSubtle = oklchHex(0.38, 0.018, hNeutral);
  const darkBorderControl = findAccessibleLightness({
    C: 0.022, h: hNeutral, targetHex: darkSurface, minRatio: 3.6, from: 0.55, to: 0.82, step: 0.02,
  });

  const lightAccent = findAccessibleLightness({
    C: chroma, h: hBrand, targetHex: lightCanvas, minRatio: 4.8, from: 0.56, to: 0.34, step: -0.02,
  });
  const lightOnAccent = bestForegroundOn(lightAccent);
  const lightAccentHover = oklchHex(Math.max(0.28, 0.42), chroma, hBrand);
  const lightAccentPressed = oklchHex(Math.max(0.22, 0.35), chroma, hBrand);

  const darkAccent = findAccessibleLightness({
    C: Math.min(chroma, 0.14), h: hBrand, targetHex: darkSurface, minRatio: 5.5, from: 0.72, to: 0.88, step: 0.02,
  });
  const darkOnAccent = bestForegroundOn(darkAccent);
  const darkAccentHover = oklchHex(0.86, Math.min(chroma, 0.12), hBrand);
  const darkAccentPressed = oklchHex(0.74, Math.min(chroma, 0.15), hBrand);

  const lightRingFocus = findAccessibleLightness({
    C: chroma, h: hBrand, targetHex: lightSurface, minRatio: 4.5, from: 0.55, to: 0.34, step: -0.02,
  });
  const darkRingFocus = findAccessibleLightness({
    C: Math.min(chroma, 0.14), h: hBrand, targetHex: darkElevated, minRatio: 4.5, from: 0.72, to: 0.88, step: 0.02,
  });

  const roles = {
    '--bg-canvas': [lightCanvas, darkCanvas],
    '--bg-surface': [lightSurface, darkSurface],
    '--bg-subtle': [lightSubtle, darkSubtle],
    '--bg-elevated': [lightSurface, darkElevated],
    '--bg-field': [lightField, darkField],
    '--fg-primary': [lightFgPrimary, darkFgPrimary],
    '--fg-secondary': [lightFgSecondary, darkFgSecondary],
    '--border-subtle': [lightBorderSubtle, darkBorderSubtle],
    '--border-control': [lightBorderControl, darkBorderControl],
    '--accent-primary': [lightAccent, darkAccent],
    '--accent-primary-hover': [lightAccentHover, darkAccentHover],
    '--accent-primary-pressed': [lightAccentPressed, darkAccentPressed],
    '--accent-text': [lightAccent, darkAccent],
    '--fg-on-accent': [lightOnAccent, darkOnAccent],
    '--bg-danger-soft': ['#ffe7e5', '#50252c'],
    '--fg-danger': ['#892222', '#ffcccc'],
    '--bg-success-soft': ['#dbf4e6', '#163b30'],
    '--fg-success': ['#175435', '#acf0c8'],
    '--bg-warning-soft': ['#fff0c9', '#46351b'],
    '--fg-warning': ['#684500', '#ffe3a2'],
    '--bg-info-soft': ['#e0f0ff', '#17344f'],
    '--fg-info': ['#0f4c81', '#b8dcff'],
    '--bg-scrim': ['#10151d80', '#05080db3'],
    '--ring-focus': [lightRingFocus, darkRingFocus],
  };

  const cssLines = [
    ':root {',
    '  color-scheme: light dark;',
    ...Object.entries(roles).map(([k, [l, d]]) => `  ${k}: light-dark(${l}, ${d});`),
    '  --radius-md: 0.5rem;',
    '  --radius-lg: 1.25rem;',
    '  --space-1: 0.25rem;',
    '  --space-2: 0.5rem;',
    '  --space-4: 1rem;',
    '  --space-6: 1.5rem;',
    '  --z-base: 0;',
    '  --z-sticky: 20;',
    '  --z-overlay: 40;',
    '  --z-popover: 50;',
    '  --z-toast: 60;',
    '}',
    ':root[data-theme="light"] { color-scheme: light; }',
    ':root[data-theme="dark"] { color-scheme: dark; }',
    '',
    '@supports not (color: light-dark(white, black)) {',
    '  :root {',
    ...Object.entries(roles).map(([k, [l]]) => `    ${k}: ${l};`),
    '  }',
    '  @media (prefers-color-scheme: dark) {',
    '    :root:not([data-theme="light"]) {',
    ...Object.entries(roles).map(([k, [, d]]) => `      ${k}: ${d};`),
    '    }',
    '  }',
    '  :root[data-theme="dark"] {',
    ...Object.entries(roles).map(([k, [, d]]) => `    ${k}: ${d};`),
    '  }',
    '}',
  ].join('\n');

  const tailwindLines = [
    '@theme inline {',
    '  --color-canvas: var(--bg-canvas);',
    '  --color-surface: var(--bg-surface);',
    '  --color-elevated: var(--bg-elevated);',
    '  --color-subtle: var(--bg-subtle);',
    '  --color-ink: var(--fg-primary);',
    '  --color-ink-muted: var(--fg-secondary);',
    '  --color-accent: var(--accent-primary);',
    '  --color-border-subtle: var(--border-subtle);',
    '  --color-border-control: var(--border-control);',
    '  --radius-card: var(--radius-lg);',
    '  --radius-control: var(--radius-md);',
    '}',
  ].join('\n');

  const dtcg = {
    $schema: 'https://tr.designtokens.org/format/',
    color: {
      light: Object.fromEntries(
        Object.entries(roles).map(([k, [l]]) => [k.replace(/^--/, ''), { $type: 'color', $value: l }]),
      ),
      dark: Object.fromEntries(
        Object.entries(roles).map(([k, [, d]]) => [k.replace(/^--/, ''), { $type: 'color', $value: d }]),
      ),
    },
    spacing: {
      1: { $type: 'dimension', $value: '0.25rem' },
      2: { $type: 'dimension', $value: '0.5rem' },
      4: { $type: 'dimension', $value: '1rem' },
      6: { $type: 'dimension', $value: '1.5rem' },
    },
    radius: {
      md: { $type: 'dimension', $value: '0.5rem' },
      lg: { $type: 'dimension', $value: '1.25rem' },
    },
  };

  return {
    roles,
    css: cssLines,
    tailwind: tailwindLines,
    dtcg: JSON.stringify(dtcg, null, 2),
    output:
      format === 'css'
        ? cssLines
        : format === 'tailwind'
          ? tailwindLines
          : format === 'dtcg'
            ? JSON.stringify(dtcg, null, 2)
            : `/* === CSS Semantic Tokens === */\n${cssLines}\n\n/* === Tailwind v4 Mapping === */\n${tailwindLines}\n\n/* === W3C DTCG JSON === */\n${JSON.stringify(dtcg, null, 2)}`,
  };
}

function runCli(argv) {
  const args = argv.slice(2);
  const opts = { brandHue: 225, neutralHue: 225, brandChroma: 0.16, format: 'all' };
  for (let i = 0; i < args.length; i += 1) {
    const arg = args[i];
    if (arg === '--help' || arg === '-h') {
      console.log('Usage: generate-tokens.mjs [--brand-hue 0..360] [--neutral-hue 0..360] [--brand-chroma 0.02..0.28] [--format css|tailwind|dtcg|all]');
      return;
    }
    const val = args[++i];
    if (!val) throw new Error(`Missing value for ${arg}`);
    if (arg === '--brand-hue') opts.brandHue = Number(val);
    else if (arg === '--neutral-hue') opts.neutralHue = Number(val);
    else if (arg === '--brand-chroma') opts.brandChroma = Number(val);
    else if (arg === '--format') {
      if (!['css', 'tailwind', 'dtcg', 'all'].includes(val)) throw new Error(`Invalid format: ${val}`);
      opts.format = val;
    } else {
      throw new Error(`Unknown option: ${arg}`);
    }
  }
  console.log(generateTokenPack(opts).output);
}

if (
  process.argv[1] &&
  fs.existsSync(process.argv[1]) &&
  pathToFileURL(fs.realpathSync(process.argv[1])).href === import.meta.url
) {
  try {
    runCli(process.argv);
  } catch (err) {
    console.error(`Error: ${err.message}`);
    process.exit(1);
  }
}
