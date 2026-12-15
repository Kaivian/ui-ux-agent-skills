#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

export const DEFAULT_SEMANTIC_PAIRS = [
  ['--fg-primary', '--bg-canvas', 4.5, 'Primary text on canvas'],
  ['--fg-secondary', '--bg-canvas', 4.5, 'Secondary text on canvas'],
  ['--fg-muted', '--bg-canvas', 4.5, 'Muted text on canvas'],
  ['--fg-primary', '--bg-surface', 4.5, 'Primary text on surface'],
  ['--fg-secondary', '--bg-surface', 4.5, 'Secondary text on surface'],
  ['--fg-primary', '--bg-elevated', 4.5, 'Primary text on elevated'],
  ['--fg-primary', '--bg-field', 4.5, 'Primary text on field'],
  ['--fg-on-accent', '--accent-primary', 4.5, 'Label on primary accent'],
  ['--accent-text', '--bg-canvas', 4.5, 'Accent text on canvas'],
  ['--fg-danger', '--bg-danger-soft', 4.5, 'Danger badge text'],
  ['--fg-success', '--bg-success-soft', 4.5, 'Success badge text'],
  ['--fg-warning', '--bg-warning-soft', 4.5, 'Warning badge text'],
  ['--fg-info', '--bg-info-soft', 4.5, 'Info badge text'],
  ['--ring-focus', '--bg-canvas', 3.0, 'Focus ring on canvas'],
  ['--border-control', '--bg-field', 3.0, 'Control border on field'],
  ['--fg-inverse', '--bg-inverse', 4.5, 'Inverse text on inverse bg'],
  ['--fg-code', '--bg-code', 4.5, 'Code text on code block'],
  ['--border-inverse-control', '--bg-code', 3.0, 'Inverse control border on code block'],
  ['--fg-inverse-success', '--bg-inverse', 4.5, 'Inverse success status'],
  ['--fg-inverse-danger', '--bg-inverse', 4.5, 'Inverse danger status'],
];

const clamp01 = (v) => Math.max(0, Math.min(1, v));

function parseAngleDeg(raw) {
  const s = raw.trim().toLowerCase();
  if (s.endsWith('deg')) return parseFloat(s);
  if (s.endsWith('rad')) return (parseFloat(s) * 180) / Math.PI;
  if (s.endsWith('turn')) return parseFloat(s) * 360;
  return parseFloat(s);
}

function parseAlpha(raw) {
  if (!raw) return 1;
  const s = raw.trim();
  return s.endsWith('%') ? clamp01(parseFloat(s) / 100) : clamp01(parseFloat(s));
}

export function oklchToSrgb(L, C, hDeg, a = 1) {
  const h = (hDeg * Math.PI) / 180;
  const okA = C * Math.cos(h);
  const okB = C * Math.sin(h);
  const l = (L + 0.3963377774 * okA + 0.2158037573 * okB) ** 3;
  const m = (L - 0.1055613458 * okA - 0.0638541728 * okB) ** 3;
  const s = (L - 0.0894841775 * okA - 1.291485548 * okB) ** 3;
  const lin = [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ].map(clamp01);
  const [r, g, b] = lin.map((v) =>
    v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055,
  );
  return { r: clamp01(r), g: clamp01(g), b: clamp01(b), a: clamp01(a) };
}

function hslToSrgb(hDeg, sPct, lPct, a = 1) {
  const h = (((hDeg % 360) + 360) % 360) / 360;
  const s = clamp01(sPct / 100);
  const l = clamp01(lPct / 100);
  if (s === 0) return { r: l, g: l, b: l, a };
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  const hue2rgb = (t) => {
    let x = t;
    if (x < 0) x += 1;
    if (x > 1) x -= 1;
    if (x < 1 / 6) return p + (q - p) * 6 * x;
    if (x < 1 / 2) return q;
    if (x < 2 / 3) return p + (q - p) * (2 / 3 - x) * 6;
    return p;
  };
  return {
    r: hue2rgb(h + 1 / 3),
    g: hue2rgb(h),
    b: hue2rgb(h - 1 / 3),
    a: clamp01(a),
  };
}

export function parseCssColor(input) {
  const raw = String(input || '').trim();
  if (!raw) return null;
  if (raw.toLowerCase() === 'transparent') return { r: 0, g: 0, b: 0, a: 0 };
  if (raw.toLowerCase() === 'white') return { r: 1, g: 1, b: 1, a: 1 };
  if (raw.toLowerCase() === 'black') return { r: 0, g: 0, b: 0, a: 1 };

  if (raw.startsWith('#')) {
    const hex = raw.slice(1);
    if (hex.length === 3 || hex.length === 4) {
      const [r, g, b, a = 'f'] = hex.split('').map((c) => parseInt(c + c, 16) / 255);
      return [r, g, b, a].some(Number.isNaN) ? null : { r, g, b, a };
    }
    if (hex.length === 6 || hex.length === 8) {
      const nums = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
      const a = hex.length === 8 ? parseInt(hex.slice(6, 8), 16) / 255 : 1;
      return [...nums, a].some(Number.isNaN) ? null : { r: nums[0], g: nums[1], b: nums[2], a };
    }
    return null;
  }

  const rgbMatch = raw.match(/^rgba?\((.+)\)$/i);
  if (rgbMatch) {
    const [channels, alphaPart] = rgbMatch[1].split('/');
    const parts = channels.trim().split(/[\s,]+/).filter(Boolean);
    if (parts.length < 3) return null;
    const toChan = (v) => clamp01(v.endsWith('%') ? parseFloat(v) / 100 : parseFloat(v) / 255);
    const [r, g, b] = parts.slice(0, 3).map(toChan);
    const a = alphaPart ? parseAlpha(alphaPart) : (parts[3] ? parseAlpha(parts[3]) : 1);
    return [r, g, b, a].some(Number.isNaN) ? null : { r, g, b, a };
  }

  const hslMatch = raw.match(/^hsla?\((.+)\)$/i);
  if (hslMatch) {
    const [channels, alphaPart] = hslMatch[1].split('/');
    const parts = channels.trim().split(/[\s,]+/).filter(Boolean);
    if (parts.length < 3) return null;
    const h = parseAngleDeg(parts[0]);
    const s = parseFloat(parts[1]);
    const l = parseFloat(parts[2]);
    const a = alphaPart ? parseAlpha(alphaPart) : (parts[3] ? parseAlpha(parts[3]) : 1);
    return [h, s, l, a].some(Number.isNaN) ? null : hslToSrgb(h, s, l, a);
  }

  const oklchMatch = raw.match(/^oklch\((.+)\)$/i);
  if (oklchMatch) {
    const [channels, alphaPart] = oklchMatch[1].split('/');
    const parts = channels.trim().split(/[\s,]+/).filter(Boolean);
    if (parts.length < 3) return null;
    const L = parts[0].endsWith('%') ? parseFloat(parts[0]) / 100 : parseFloat(parts[0]);
    const C = parts[1].endsWith('%') ? (parseFloat(parts[1]) / 100) * 0.4 : parseFloat(parts[1]);
    const h = parseAngleDeg(parts[2]);
    const a = parseAlpha(alphaPart);
    return [L, C, h, a].some(Number.isNaN) ? null : oklchToSrgb(L, C, h, a);
  }

  return null;
}

export function compositeOver(fg, bg) {
  const a = fg.a ?? 1;
  if (a >= 1) return { r: fg.r, g: fg.g, b: fg.b, a: 1 };
  const bgA = bg.a ?? 1;
  return {
    r: fg.r * a + bg.r * (1 - a),
    g: fg.g * a + bg.g * (1 - a),
    b: fg.b * a + bg.b * (1 - a),
    a: a + bgA * (1 - a),
  };
}

function relativeLuminance({ r, g, b }) {
  const toLinear = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

export function wcagContrast(fg, bg) {
  const baseBg = (bg.a ?? 1) < 1 ? compositeOver(bg, { r: 1, g: 1, b: 1, a: 1 }) : bg;
  const resolvedFg = (fg.a ?? 1) < 1 ? compositeOver(fg, baseBg) : fg;
  const l1 = relativeLuminance(resolvedFg);
  const l2 = relativeLuminance(baseBg);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

export function apcaContrast(fg, bg) {
  const baseBg = (bg.a ?? 1) < 1 ? compositeOver(bg, { r: 1, g: 1, b: 1, a: 1 }) : bg;
  const resolvedFg = (fg.a ?? 1) < 1 ? compositeOver(fg, baseBg) : fg;
  const toY = ({ r, g, b }) =>
    0.2126729 * r ** 2.4 + 0.7151522 * g ** 2.4 + 0.072175 * b ** 2.4;
  const softClamp = (y) => (y >= 0.022 ? y : y + (0.022 - y) ** 1.414);
  const txtY = softClamp(toY(resolvedFg));
  const bgY = softClamp(toY(baseBg));
  if (Math.abs(bgY - txtY) < 0.0005) return 0;
  if (bgY > txtY) {
    const sapc = (bgY ** 0.56 - txtY ** 0.57) * 1.14;
    return sapc < 0.1 ? 0 : (sapc - 0.027) * 100;
  }
  const sapc = (bgY ** 0.65 - txtY ** 0.62) * 1.14;
  return sapc > -0.1 ? 0 : (sapc + 0.027) * 100;
}

function splitTopLevelComma(expr) {
  let depth = 0;
  for (let i = 0; i < expr.length; i += 1) {
    const ch = expr[i];
    if (ch === '(') depth += 1;
    else if (ch === ')') depth -= 1;
    else if (ch === ',' && depth === 0) {
      return [expr.slice(0, i).trim(), expr.slice(i + 1).trim()];
    }
  }
  return null;
}

function extractCssCustomProperties(cssText) {
  const cleaned = cssText.replace(/\/\*[\s\S]*?\*\//g, '');
  const tokens = { light: new Map(), dark: new Map() };
  const propRe = /(--[a-zA-Z0-9_-]+)\s*:\s*([^;{}]+);/g;

  // Capture base declarations first (last declaration wins per scope)
  for (const match of cleaned.matchAll(propRe)) {
    const [, name, value] = match;
    tokens.light.set(name, value.trim());
    tokens.dark.set(name, value.trim());
  }

  // Apply explicit [data-theme="light|dark"] and prefers-color-scheme overrides
  const themeBlockRe = /(\[data-theme="(light|dark)"\]|@media\s*\(\s*prefers-color-scheme:\s*(light|dark)\s*\)\s*\{[\s\S]*?:root[^{]*)\{([^{}]+)\}/gi;
  for (const match of cleaned.matchAll(themeBlockRe)) {
    const mode = (match[2] || match[3]).toLowerCase();
    const block = match[4];
    for (const inner of block.matchAll(propRe)) {
      tokens[mode].set(inner[1], inner[2].trim());
    }
  }
  return tokens;
}

function resolveTokenValue(raw, mode, tokenMap, visited = new Set()) {
  let val = String(raw || '').trim();
  if (!val) return null;

  const lightDarkMatch = val.match(/^light-dark\((.+)\)$/i);
  if (lightDarkMatch) {
    const pair = splitTopLevelComma(lightDarkMatch[1]);
    if (!pair) return null;
    val = mode === 'dark' ? pair[1] : pair[0];
  }

  const varRe = /var\(\s*(--[a-zA-Z0-9_-]+)\s*(?:,\s*([^)]+))?\)/g;
  if (varRe.test(val)) {
    val = val.replace(varRe, (_, name, fallback) => {
      if (visited.has(name)) return fallback || '';
      const nextVisited = new Set(visited);
      nextVisited.add(name);
      const target = tokenMap.get(name);
      if (!target) return fallback || '';
      return resolveTokenValue(target, mode, tokenMap, nextVisited) || fallback || '';
    });
  }
  return val.trim();
}

export function analyzeCssTokens(cssText, customPairs = []) {
  const tokenMaps = extractCssCustomProperties(cssText);
  const pairs = customPairs.length ? customPairs : DEFAULT_SEMANTIC_PAIRS;
  const results = { light: [], dark: [] };

  for (const mode of ['light', 'dark']) {
    const map = tokenMaps[mode];
    for (const [fgName, bgName, minimum, label = `${fgName} on ${bgName}`] of pairs) {
      const hasFg = map.has(fgName);
      const hasBg = map.has(bgName);
      if (!customPairs.length && (!hasFg || !hasBg)) continue;

      const fgRaw = resolveTokenValue(map.get(fgName), mode, map);
      const bgRaw = resolveTokenValue(map.get(bgName), mode, map);
      const fgColor = parseCssColor(fgRaw);
      const bgColor = parseCssColor(bgRaw);

      if (!fgColor || !bgColor) {
        results[mode].push({
          label,
          fg: fgName,
          bg: bgName,
          minimum,
          ratio: 0,
          apcaLc: 0,
          pass: false,
          error: `Unresolved color (${fgName}=${fgRaw || 'missing'}, ${bgName}=${bgRaw || 'missing'})`,
        });
        continue;
      }

      const ratio = wcagContrast(fgColor, bgColor);
      const apca = apcaContrast(fgColor, bgColor);
      results[mode].push({
        label,
        fg: fgName,
        bg: bgName,
        minimum,
        ratio: Number(ratio.toFixed(2)),
        apcaLc: Number(apca.toFixed(1)),
        pass: ratio + 0.005 >= minimum,
      });
    }
  }
  return results;
}

function parsePairArg(spec) {
  const parts = spec.split(':');
  if (parts.length < 2 || parts.length > 3) {
    throw new Error(`Invalid --pair "${spec}". Expected fg:bg or fg:bg:minRatio`);
  }
  const fg = parts[0].startsWith('--') ? parts[0] : `--${parts[0]}`;
  const bg = parts[1].startsWith('--') ? parts[1] : `--${parts[1]}`;
  const min = parts[2] ? Number(parts[2]) : 4.5;
  if (!Number.isFinite(min) || min <= 0) throw new Error(`Invalid ratio in --pair "${spec}"`);
  return [fg, bg, min, `${fg} on ${bg}`];
}

function runCli(argv) {
  const args = argv.slice(2);
  let filePath = '';
  let jsonOut = false;
  const customPairs = [];

  for (let i = 0; i < args.length; i += 1) {
    const arg = args[i];
    if (arg === '--json') jsonOut = true;
    else if (arg === '--pair') {
      const val = args[++i];
      if (!val) throw new Error('Missing value for --pair');
      customPairs.push(parsePairArg(val));
    } else if (arg === '--help' || arg === '-h') {
      console.log('Usage: check-contrast.mjs <tokens.css> [--pair --fg:--bg:4.5] [--json]');
      return;
    } else if (!arg.startsWith('-')) {
      filePath = arg;
    } else {
      throw new Error(`Unknown option: ${arg}`);
    }
  }

  if (!filePath) throw new Error('Provide a CSS file path to inspect.');
  const abs = path.resolve(filePath);
  const cssText = fs.readFileSync(abs, 'utf8');
  const results = analyzeCssTokens(cssText, customPairs);
  const allChecks = [...results.light, ...results.dark];
  if (!allChecks.length) {
    throw new Error('No matching semantic CSS token pairs found. Use --pair fg:bg:min to specify custom pairs.');
  }
  const failures = allChecks.filter((entry) => !entry.pass);

  if (jsonOut) {
    console.log(JSON.stringify({ file: abs, passed: failures.length === 0, results }, null, 2));
  } else {
    for (const mode of ['light', 'dark']) {
      console.log(`\n[${mode.toUpperCase()} THEME]`);
      for (const item of results[mode]) {
        const tag = item.pass ? 'PASS' : 'FAIL';
        const detail = item.error ? item.error : `${item.ratio}:1 (min ${item.minimum}:1, APCA Lc ${item.apcaLc})`;
        console.log(`  ${tag}  ${item.fg} / ${item.bg} — ${detail}`);
      }
    }
    console.log(`\nSummary: ${allChecks.length - failures.length}/${allChecks.length} pairs passed.`);
  }

  if (failures.length) process.exitCode = 1;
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
