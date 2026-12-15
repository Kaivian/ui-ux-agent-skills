import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import test from 'node:test';
import { installForAgents } from '../bin/cli.mjs';

const require = createRequire(import.meta.url);
const fixture = fileURLToPath(new URL('./fixtures/audit.html', import.meta.url));

test('installed audit workflow records real Chromium interactions', async t => {
  let modulePath = process.env.UIUX_PLAYWRIGHT_MODULE;
  if (!modulePath) {
    try { modulePath = require.resolve('playwright'); }
    catch { return t.skip('Set UIUX_PLAYWRIGHT_MODULE to an installed Playwright package'); }
  }
  const { chromium } = require(modulePath);
  const browser = await chromium.launch({ executablePath: process.env.UIUX_CHROMIUM_PATH });
  t.after(() => browser.close());

  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'uiux audit '));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  installForAgents({ agents: ['claude'], targetDir: dir });
  const installed = path.join(dir, '.claude/skills/ux-audit-heuristics/scripts/browser-evidence.mjs');
  const { recordAudit } = await import(pathToFileURL(installed));
  const page = await browser.newPage({ viewport: { width: 320, height: 720 }, reducedMotion: 'reduce' });
  await page.route('http://audit.test/invoices', route => route.fulfill({ path: fixture, contentType: 'text/html' }));
  await page.route('http://audit.test/draft', route => route.fulfill({ status: 422, body: 'Invalid' }));
  const visit = () => page.goto('http://audit.test/invoices');
  const audit = (task, run, options) => recordAudit(page, { task, outputDir: dir, ...options }, run);
  const read = file => JSON.parse(fs.readFileSync(file));

  await t.test('one tab stop, arrow navigation and exit focus', async () => {
    await visit();
    const report = await audit('Review invoice tabs using the keyboard', async step => {
      await step('Tab into tablist', () => page.keyboard.press('Tab'));
      await step('Next tab', () => page.keyboard.press('ArrowRight'), page.locator('#paid'));
      await step('Leave tablist', () => page.keyboard.press('Tab'));
    });
    const { steps } = read(report);
    assert.deepEqual(steps.map(item => item.focus.id), ['open', 'paid', 'draft']);
    assert.equal(steps[1].target.selected, 'true');
    assert.equal(steps[1].target.bounds.height, 20);
    for (const item of steps) {
      assert.equal(item.route, '/invoices');
      assert.equal(item.status, 'completed');
      const png = fs.readFileSync(path.join(path.dirname(report), item.screenshot));
      assert.deepEqual([...png.subarray(0, 8)], [137, 80, 78, 71, 13, 10, 26, 10]);
    }
  });

  await t.test('a rejected save preserves the draft and exposes recovery', async () => {
    await visit();
    const draft = page.getByRole('textbox');
    const save = page.locator('.save');
    const report = await audit('Recover a draft after rejection', async step => {
      await step('Write draft', () => draft.fill('Ghi chú mẫu'), draft);
      await step('Save and observe rejection', async () => {
        await save.click();
        await page.getByText('Chưa lưu. Hãy thử lại.').waitFor();
        assert.equal(await draft.inputValue(), 'Ghi chú mẫu');
        assert.ok(await save.isEnabled());
      }, save, { screenshot: true });
    }, { screenshots: 'on-failure' });
    const [write, rejection] = read(report).steps;
    assert.equal(write.screenshot, undefined);
    assert.equal(rejection.status, 'completed');
    assert.deepEqual(fs.readdirSync(path.dirname(report)).sort(), ['evidence.json', rejection.screenshot]);
  });

  await t.test('captures the large-text and target-spacing evidence needed for an AA decision', async () => {
    await visit();
    const report = await audit('Check title contrast and tab hit areas', async step => {
      for (const selector of ['h1', '#open', '#paid']) {
        const target = page.locator(selector);
        await step('Measure ' + selector, () => target.waitFor(), target);
      }
    });
    const [title, first, second] = read(report).steps.map(entry => entry.target);
    assert.equal(title.fontSize, '32px');
    assert.equal(title.color, 'rgb(136, 136, 136)');
    assert.equal(title.compositedBackground, 'rgb(255, 255, 255)');
    assert.ok(title.contrastRatio >= 3 && title.contrastRatio < 4.5);
    assert.equal(first.bounds.height, 20);
    assert.equal(second.bounds.height, 20);
    assert.ok(second.bounds.x >= first.bounds.x + first.bounds.width + 16);
  });

  await t.test('detects WCAG 2.4.11 focus occlusion by sticky headers', async () => {
    await visit();
    await page.addStyleTag({
      content: 'header.sticky-blocker { position: fixed; top: 0; left: 0; right: 0; height: 100vh; z-index: 999; background: rgba(0,0,0,0.5); }',
    });
    await page.evaluate(() => {
      const h = document.createElement('header');
      h.className = 'sticky-blocker';
      document.body.prepend(h);
    });
    const report = await audit('Verify focus obscured detection', async step => {
      await step('Focus save under overlay', () => page.locator('.save').focus(), page.locator('.save'));
    }, { screenshots: 'on-failure', auditChecks: true });
    const data = read(report);
    assert.equal(data.steps[0].focus.focusObscured.occluded, true);
    assert.ok(data.a11ySummary.headings.length >= 1);
  });

  await t.test('long localized label fits at 320px and failed assertions retain evidence', async () => {
    await visit();
    const report = await audit('Read the full Save label at 320px', async step => {
      await step('Inspect save control', () => page.locator('.save').focus(), page.locator('.save'));
    });
    const [entry] = read(report).steps;
    assert.equal(entry.viewport.width, 320);
    assert.equal(entry.scrollWidth, entry.clientWidth);
    assert.ok(entry.target.bounds.x + entry.target.bounds.width <= 320);
    assert.equal(entry.reducedMotion, true);

    await page.addStyleTag({ content: '.save { min-width: 480px }' });
    await assert.rejects(audit('Reproduce overflow', async step => {
      await step('Check document width', async () => {
        const width = await page.evaluate(() => document.documentElement.scrollWidth);
        assert.ok(width <= 320, 'unexpected horizontal overflow');
      }, page.locator('.save'));
    }, { screenshots: 'on-failure' }), error => {
      const saved = error.evidencePath;
      const [failed] = read(saved).steps;
      assert.equal(failed.status, 'failed');
      assert.ok(failed.scrollWidth > failed.clientWidth);
      assert.ok(fs.existsSync(path.join(path.dirname(saved), failed.screenshot)));
      assert.match(error.cause.message, /unexpected horizontal overflow/);
      return true;
    });
  });
});
