import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import {
  analyzeCssTokens,
  apcaContrast,
  parseCssColor,
  wcagContrast,
} from '../skills/ui-design-system/scripts/check-contrast.mjs';
import { generateTokenPack } from '../skills/ui-design-system/scripts/generate-tokens.mjs';
import { lintDirectory, lintFile } from '../skills/a11y-wcag-audit/scripts/static-a11y-lint.mjs';
import { formatAuditMarkdown, recordAudit } from '../skills/ux-audit-heuristics/scripts/browser-evidence.mjs';
import { buildSite } from '../scripts/build-site.mjs';

const ROOT = fileURLToPath(new URL('../', import.meta.url));

test('check-contrast parses hex, rgb, hsl, oklch, light-dark, and composites alpha', () => {
  const white = parseCssColor('#fff');
  const black = parseCssColor('rgb(0 0 0)');
  assert.ok(Math.abs(wcagContrast(black, white) - 21) < 0.01);
  assert.ok(Math.abs(apcaContrast(black, white)) > 100);

  const translucent = parseCssColor('rgba(0, 0, 0, 0.5)');
  const ratio = wcagContrast(translucent, white);
  assert.ok(ratio > 3.5 && ratio < 4.4, `Unexpected translucent ratio ${ratio}`);

  const badCss = `
    :root {
      --bg-canvas: light-dark(#ffffff, #10151d);
      --fg-primary: light-dark(#999999, #2a3340);
    }
  `;
  const results = analyzeCssTokens(badCss);
  assert.equal(results.light[0].pass, false);
  assert.equal(results.dark[0].pass, false);
});

test('check-contrast passes all semantic pairs on scripts/site/style.css', () => {
  const cli = path.join(ROOT, 'skills/ui-design-system/scripts/check-contrast.mjs');
  const cssFile = path.join(ROOT, 'scripts/site/style.css');
  const run = spawnSync(process.execPath, [cli, cssFile, '--json'], { encoding: 'utf8' });
  assert.equal(run.status, 0, run.stdout + run.stderr);
  const parsed = JSON.parse(run.stdout);
  assert.equal(parsed.passed, true);
  assert.ok(parsed.results.light.length >= 10);
  assert.ok(parsed.results.dark.length >= 10);
});

test('generate-tokens produces WCAG-passing CSS, Tailwind, and W3C DTCG across diverse hues', () => {
  for (const brandHue of [15, 95, 225, 310]) {
    const pack = generateTokenPack({ brandHue, neutralHue: brandHue, format: 'all' });
    const analyzed = analyzeCssTokens(pack.css);
    for (const mode of ['light', 'dark']) {
      for (const item of analyzed[mode]) {
        assert.equal(item.pass, true, `Hue ${brandHue} ${mode} failed ${item.fg}/${item.bg}: ${item.ratio}`);
      }
    }
    const dtcg = JSON.parse(pack.dtcg);
    assert.equal(dtcg.color.light['bg-canvas'].$type, 'color');
    assert.match(pack.tailwind, /@theme inline/);
  }
});

test('static-a11y-lint detects frontend accessibility and CSS violations', () => {
  const html = `<main>
    <h1>Title</h1>
    <h3>Skipped heading &amp; bad badge \u{1F680}</h3>
    <div onClick="open()">Click me</div>
    <img src="hero.png">
    <button>Save</button>
    <!-- uiux-disable-next-line button-require-type -->
    <button>Allowed</button>
  </main>`;
  const htmlFindings = lintFile('sample.html', html);
  const htmlRules = htmlFindings.map((f) => f.rule);
  assert.ok(htmlRules.includes('heading-order'));
  assert.ok(htmlRules.includes('no-ui-emoji'));
  assert.ok(htmlRules.includes('no-clickable-div'));
  assert.ok(htmlRules.includes('img-require-alt'));
  assert.equal(htmlFindings.filter((f) => f.rule === 'button-require-type').length, 1);

  const css = `
    .card { color: #ff0000; height: 100vh; transition: all 200ms; }
    .card:focus { outline: none; }
    /* uiux-disable-next-line no-outline-suppression */
    .safe:focus { outline: 0; }
  `;
  const cssFindings = lintFile('card.css', css);
  const cssRules = cssFindings.map((f) => f.rule);
  assert.ok(cssRules.includes('no-hardcoded-hex'));
  assert.ok(cssRules.includes('prefer-dvh-over-vh'));
  assert.ok(cssRules.includes('no-transition-all'));
  assert.equal(cssFindings.filter((f) => f.rule === 'no-outline-suppression').length, 1);
});

test('static-a11y-lint passes cleanly on scripts/site and built site-dist', () => {
  const siteSrcReport = lintDirectory(path.join(ROOT, 'scripts/site'));
  assert.equal(siteSrcReport.errors, 0, JSON.stringify(siteSrcReport.findings));
  assert.equal(siteSrcReport.warnings, 0, JSON.stringify(siteSrcReport.findings));

  const tmpSiteDir = fs.mkdtempSync(path.join(os.tmpdir(), 'uiux-site-lint-'));
  try {
    const { outDir } = buildSite(ROOT, { outDir: tmpSiteDir });
    const builtReport = lintDirectory(outDir);
    assert.equal(builtReport.errors, 0, JSON.stringify(builtReport.findings));
    assert.equal(builtReport.warnings, 0, JSON.stringify(builtReport.findings));
  } finally {
    fs.rmSync(tmpSiteDir, { recursive: true, force: true, maxRetries: 3, retryDelay: 100 });
  }
});

test('formatAuditMarkdown highlights overflow, focus occlusion, and contrast warnings', () => {
  const md = formatAuditMarkdown({
    task: 'Save settings',
    steps: [
      {
        label: 'Focus submit',
        status: 'completed',
        route: '/settings',
        viewport: { width: 320, height: 640 },
        clientWidth: 320,
        scrollWidth: 340,
        focus: { focusObscured: { occluded: true, coveredBy: 'header#sticky' } },
        target: { contrastRatio: 2.1 },
      },
    ],
    a11ySummary: { unnamedControls: [{ tag: 'button' }], undersizedTargets24: [] },
  });
  assert.match(md, /horizontal overflow/);
  assert.match(md, /WCAG 2\.4\.11/);
  assert.match(md, /low contrast 2\.1:1/);
  assert.match(md, /Unnamed controls: 1/);
});

test('recordAudit serializes self-contained browser evaluation functions without Node closure leaks', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'uiux-rec-'));
  try {
    const fakeEl = {
      localName: 'button',
      id: 'save-btn',
      parentElement: null,
      nodeType: 1,
      getAttribute: () => null,
      getBoundingClientRect: () => ({ x: 10, y: 10, left: 10, top: 10, right: 110, bottom: 54, width: 100, height: 44 }),
      contains: (other) => other === fakeEl,
    };
    const fakeGlobals = {
      location: { pathname: '/test' },
      innerWidth: 1280,
      innerHeight: 720,
      document: {
        documentElement: { clientWidth: 1280, scrollWidth: 1280 },
        elementsFromPoint: () => [fakeEl],
      },
      matchMedia: () => ({ matches: false }),
      getComputedStyle: () => ({ fontSize: '16px', fontWeight: '600', color: 'rgb(23, 32, 46)', backgroundColor: 'rgb(255, 255, 255)' }),
    };
    const evalIsolated = (fn, ...args) => {
      const argNames = Object.keys(fakeGlobals);
      const argVals = Object.values(fakeGlobals);
      const compiled = new Function(...argNames, `return (${fn.toString()})`);
      return compiled(...argVals)(...args);
    };
    const fakeLocator = {
      last: () => fakeLocator,
      count: async () => 1,
      evaluate: async (fn, arg) => evalIsolated(fn, fakeEl, arg),
    };
    const fakePage = {
      evaluate: async (fn) => evalIsolated(fn),
      locator: () => fakeLocator,
      screenshot: async ({ path: out }) => fs.writeFileSync(out, 'png'),
    };
    const reportPath = await recordAudit(
      fakePage,
      { task: 'Isolated eval check', outputDir: dir, screenshots: 'on-failure' },
      async (step) => {
        await step('Check focus', async () => {}, fakeLocator);
      },
    );
    const data = JSON.parse(fs.readFileSync(reportPath, 'utf8'));
    assert.equal(data.steps[0].focus.id, 'save-btn');
    assert.equal(data.steps[0].focus.focusObscured.occluded, false);
    assert.ok(data.steps[0].target.contrastRatio > 15);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('static-a11y-lint CLI exits non-zero when errors exist in a directory', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'uiux-lint-'));
  try {
    fs.writeFileSync(path.join(dir, 'bad.html'), '<img src="a.png">');
    const cli = path.join(ROOT, 'skills/a11y-wcag-audit/scripts/static-a11y-lint.mjs');
    const run = spawnSync(process.execPath, [cli, dir, '--json'], { encoding: 'utf8' });
    assert.equal(run.status, 1);
    const out = JSON.parse(run.stdout);
    assert.equal(out.errors, 1);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
