export type TokenFormat = 'css' | 'tailwind' | 'dtcg';

export interface GeneratedTokenPack {
  lCanvas: string;
  lSurface: string;
  lFg: string;
  lAccent: string;
  lOnAccent: string;
  lBorder: string;
  dCanvas: string;
  dSurface: string;
  dFg: string;
  dAccent: string;
  dOnAccent: string;
  dBorder: string;
  curSurface: string;
  curFg: string;
  curAccent: string;
  curOnAccent: string;
  textRatio: string;
  accentRatio: string;
  focusRatio: string;
  accentLc: string;
  codeText: string;
}

const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));

export function oklchToSrgb(L: number, C: number, hDeg: number): { r: number; g: number; b: number } {
  const h = (hDeg * Math.PI) / 180;
  const a = C * Math.cos(h);
  const b = C * Math.sin(h);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const lin = [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ].map(clamp01);
  const [r, g, bl] = lin.map((v) => (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055));
  return { r: clamp01(r), g: clamp01(g), b: clamp01(bl) };
}

function toHex({ r, g, b }: { r: number; g: number; b: number }): string {
  const ch = (v: number) => Math.round(clamp01(v) * 255).toString(16).padStart(2, '0');
  return `#${ch(r)}${ch(g)}${ch(b)}`;
}

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const clean = hex.replace('#', '');
  return {
    r: parseInt(clean.slice(0, 2), 16) / 255,
    g: parseInt(clean.slice(2, 4), 16) / 255,
    b: parseInt(clean.slice(4, 6), 16) / 255,
  };
}

function relLum({ r, g, b }: { r: number; g: number; b: number }): number {
  const f = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}

export function contrastRatio(fgHex: string, bgHex: string): number {
  const l1 = relLum(hexToRgb(fgHex));
  const l2 = relLum(hexToRgb(bgHex));
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

export function apcaLc(fgHex: string, bgHex: string): number {
  const toY = ({ r, g, b }: { r: number; g: number; b: number }) =>
    0.2126729 * r ** 2.4 + 0.7151522 * g ** 2.4 + 0.072175 * b ** 2.4;
  const clampY = (y: number) => (y >= 0.022 ? y : y + (0.022 - y) ** 1.414);
  const txtY = clampY(toY(hexToRgb(fgHex)));
  const bgY = clampY(toY(hexToRgb(bgHex)));
  if (Math.abs(bgY - txtY) < 0.0005) return 0;
  if (bgY > txtY) {
    const sapc = (bgY ** 0.56 - txtY ** 0.57) * 1.14;
    return sapc < 0.1 ? 0 : (sapc - 0.027) * 100;
  }
  const sapc = (bgY ** 0.65 - txtY ** 0.62) * 1.14;
  return sapc > -0.1 ? 0 : (sapc + 0.027) * 100;
}

function findLightness(
  C: number,
  h: number,
  targetHex: string,
  minRatio: number,
  from: number,
  to: number,
  step: number,
): string {
  const steps = Math.round(Math.abs(to - from) / Math.abs(step));
  for (let i = 0; i <= steps; i += 1) {
    const hex = toHex(oklchToSrgb(from + i * step, C, h));
    if (contrastRatio(hex, targetHex) >= minRatio) return hex;
  }
  return toHex(oklchToSrgb(to, C, h));
}

function bestInk(bgHex: string): string {
  return contrastRatio('#ffffff', bgHex) >= contrastRatio('#10151d', bgHex) ? '#ffffff' : '#10151d';
}

export function buildLabTokens(
  brandHue: number,
  neutralHue: number,
  chroma: number,
  format: TokenFormat,
  isDark: boolean,
): GeneratedTokenPack {
  const lCanvas = toHex(oklchToSrgb(0.972, 0.008, neutralHue));
  const lSurface = '#ffffff';
  const lFg = findLightness(0.016, neutralHue, lCanvas, 11, 0.3, 0.16, -0.02);
  const lAccent = findLightness(chroma, brandHue, lSurface, 4.8, 0.56, 0.34, -0.02);
  const lOnAccent = bestInk(lAccent);
  const lBorder = findLightness(0.02, neutralHue, lSurface, 3.4, 0.65, 0.35, -0.02);

  const dCanvas = toHex(oklchToSrgb(0.185, 0.014, neutralHue));
  const dSurface = toHex(oklchToSrgb(0.235, 0.015, neutralHue));
  const dFg = findLightness(0.01, neutralHue, dSurface, 11, 0.88, 0.98, 0.01);
  const dAccent = findLightness(Math.min(chroma, 0.14), brandHue, dSurface, 5.5, 0.72, 0.88, 0.02);
  const dOnAccent = bestInk(dAccent);
  const dBorder = findLightness(0.022, neutralHue, dSurface, 3.4, 0.55, 0.82, 0.02);

  const curSurface = isDark ? dSurface : lSurface;
  const curFg = isDark ? dFg : lFg;
  const curAccent = isDark ? dAccent : lAccent;
  const curOnAccent = isDark ? dOnAccent : lOnAccent;

  const textRatio = contrastRatio(curFg, curSurface).toFixed(2);
  const accentRatio = contrastRatio(curOnAccent, curAccent).toFixed(2);
  const focusRatio = contrastRatio(curAccent, curSurface).toFixed(2);
  const accentLc = Math.abs(apcaLc(curOnAccent, curAccent)).toFixed(0);

  let codeText = '';
  if (format === 'tailwind') {
    codeText = [
      '@theme inline {',
      '  --color-canvas: var(--bg-canvas);',
      '  --color-surface: var(--bg-surface);',
      '  --color-ink: var(--fg-primary);',
      '  --color-accent: var(--accent-primary);',
      '  --color-on-accent: var(--fg-on-accent);',
      '  --color-border-control: var(--border-control);',
      '}',
    ].join('\n');
  } else if (format === 'dtcg') {
    codeText = JSON.stringify(
      {
        color: {
          light: {
            'bg-canvas': { $type: 'color', $value: lCanvas },
            'bg-surface': { $type: 'color', $value: lSurface },
            'fg-primary': { $type: 'color', $value: lFg },
            'accent-primary': { $type: 'color', $value: lAccent },
            'fg-on-accent': { $type: 'color', $value: lOnAccent },
            'border-control': { $type: 'color', $value: lBorder },
          },
          dark: {
            'bg-canvas': { $type: 'color', $value: dCanvas },
            'bg-surface': { $type: 'color', $value: dSurface },
            'fg-primary': { $type: 'color', $value: dFg },
            'accent-primary': { $type: 'color', $value: dAccent },
            'fg-on-accent': { $type: 'color', $value: dOnAccent },
            'border-control': { $type: 'color', $value: dBorder },
          },
        },
      },
      null,
      2,
    );
  } else {
    codeText = [
      ':root {',
      '  color-scheme: light dark;',
      `  --bg-canvas: light-dark(${lCanvas}, ${dCanvas});`,
      `  --bg-surface: light-dark(${lSurface}, ${dSurface});`,
      `  --fg-primary: light-dark(${lFg}, ${dFg});`,
      `  --accent-primary: light-dark(${lAccent}, ${dAccent});`,
      `  --fg-on-accent: light-dark(${lOnAccent}, ${dOnAccent});`,
      `  --border-control: light-dark(${lBorder}, ${dBorder});`,
      '}',
    ].join('\n');
  }

  return {
    lCanvas,
    lSurface,
    lFg,
    lAccent,
    lOnAccent,
    lBorder,
    dCanvas,
    dSurface,
    dFg,
    dAccent,
    dOnAccent,
    dBorder,
    curSurface,
    curFg,
    curAccent,
    curOnAccent,
    textRatio,
    accentRatio,
    focusRatio,
    accentLc,
    codeText,
  };
}
