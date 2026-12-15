#!/usr/bin/env node
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { analyzeCssTokens } from '../skills/ui-design-system/scripts/check-contrast.mjs';
import { lintFile } from '../skills/a11y-wcag-audit/scripts/static-a11y-lint.mjs';

const EVALS_DIR = path.dirname(fileURLToPath(import.meta.url));
const FIXTURES_DIR = path.join(EVALS_DIR, 'fixtures');

const CASES = [
  {
    file: '01-dark-contrast-fail.css',
    kind: 'contrast',
    verify(css) {
      const res = analyzeCssTokens(css);
      const darkFails = res.dark.filter((item) => !item.pass).map((item) => item.fg);
      assert.ok(darkFails.includes('--fg-secondary'), 'Expected dark --fg-secondary contrast failure');
      assert.ok(darkFails.includes('--border-control'), 'Expected dark --border-control contrast failure');
    },
  },
  {
    file: '02-clickable-div-and-emoji.html',
    kind: 'lint',
    expectedRules: ['no-clickable-div', 'no-ui-emoji', 'img-require-alt'],
  },
  {
    file: '03-suppressed-outline.css',
    kind: 'lint',
    expectedRules: ['prefer-dvh-over-vh', 'no-hardcoded-hex', 'no-transition-all', 'no-outline-suppression'],
  },
  {
    file: '04-heading-skip-and-button.html',
    kind: 'lint',
    expectedRules: ['heading-order', 'button-require-type'],
  },
  {
    file: '05-sticky-focus-obscured.html',
    kind: 'lint+pattern',
    expectedRules: ['no-outline-suppression', 'no-hardcoded-hex', 'button-require-type'],
    assertPattern(text) {
      assert.match(text, /position:\s*fixed/i);
      assert.doesNotMatch(text, /scroll-padding/);
    },
  },
  {
    file: '06-rtl-overflow-320.html',
    kind: 'lint+pattern',
    expectedRules: ['prefer-dvh-over-vh'],
    assertPattern(text) {
      assert.match(text, /dir="rtl"/);
      assert.match(text, /padding-left:/);
    },
  },
  {
    file: '07-streaming-scroll-hijack.html',
    kind: 'lint+pattern',
    expectedRules: ['button-require-type'],
    assertPattern(text) {
      assert.match(text, /aria-live="polite"[^>]*id="token-stream"/);
    },
  },
  {
    file: '08-vietnamese-diacritic-clip.html',
    kind: 'lint+pattern',
    expectedRules: ['no-hardcoded-hex'],
    assertPattern(text) {
      assert.match(text, /line-height:\s*1\b/);
      assert.match(text, /overflow:\s*hidden/);
    },
  },
  {
    file: '09-table-selection-unscoped.html',
    kind: 'lint+pattern',
    expectedRules: ['no-clickable-div', 'no-hardcoded-hex'],
    assertPattern(text) {
      assert.doesNotMatch(text, /<caption>/);
      assert.doesNotMatch(text, /<th\b/);
    },
  },
  {
    file: '10-form-validation-anti-pattern.html',
    kind: 'lint+pattern',
    expectedRules: ['button-require-type'],
    assertPattern(text) {
      assert.match(text, /onpaste="return false"/i);
      assert.doesNotMatch(text, /<label\b/i);
    },
  },
];

export function runEvals() {
  const results = [];
  for (const testCase of CASES) {
    const abs = path.join(FIXTURES_DIR, testCase.file);
    const content = fs.readFileSync(abs, 'utf8');
    if (testCase.kind === 'contrast') {
      testCase.verify(content);
    } else {
      const findings = lintFile(abs, content);
      const foundRules = new Set(findings.map((f) => f.rule));
      for (const expectedRule of testCase.expectedRules) {
        assert.ok(
          foundRules.has(expectedRule),
          `${testCase.file}: expected rule "${expectedRule}" in [${[...foundRules].join(', ')}]`,
        );
      }
      if (testCase.assertPattern) testCase.assertPattern(content);
    }
    results.push({ file: testCase.file, status: 'detected' });
  }
  return results;
}

if (
  process.argv[1] &&
  fs.existsSync(process.argv[1]) &&
  pathToFileURL(fs.realpathSync(process.argv[1])).href === import.meta.url
) {
  const results = runEvals();
  for (const r of results) {
    console.log(`[PASS] ${r.file} (${r.status})`);
  }
  console.log(`\nEvaluated ${results.length}/${CASES.length} defect fixtures cleanly.`);
}
