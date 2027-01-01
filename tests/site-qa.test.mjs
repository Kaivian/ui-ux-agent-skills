import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { buildSite } from '../scripts/build-site.mjs';

const require = createRequire(import.meta.url);
const ROOT = fileURLToPath(new URL('../', import.meta.url));
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
// Poll a page expression until it returns the expected value, so assertions
// tolerate slow CI runners instead of relying on fixed delays.
async function waitForValue(driver, expression, expected, timeoutMs = 5000) {
  const deadline = Date.now() + timeoutMs;
  let value = await driver.evaluate(expression);
  while (value !== expected && Date.now() < deadline) {
    await sleep(50);
    value = await driver.evaluate(expression);
  }
  return value;
}

const MIME_TYPES = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.txt': 'text/plain; charset=utf-8',
  '.woff2': 'font/woff2',
  '.xml': 'application/xml; charset=utf-8',
};

function startStaticServer(outDir) {
  const root = path.resolve(outDir);
  const server = http.createServer((req, res) => {
    const pathname = decodeURIComponent(new URL(req.url, 'http://127.0.0.1').pathname);
    const relative = pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, '');
    const filePath = path.resolve(root, relative);
    if (filePath !== root && !filePath.startsWith(`${root}${path.sep}`)) {
      res.writeHead(403).end('Forbidden');
      return;
    }
    fs.stat(filePath, (err, stat) => {
      if (err || !stat.isFile()) {
        res.writeHead(404).end('Not found');
        return;
      }
      res.writeHead(200, {
        'Content-Type': MIME_TYPES[path.extname(filePath)] || 'application/octet-stream',
        'Cache-Control': 'no-store',
      });
      fs.createReadStream(filePath).pipe(res);
    });
  });
  return new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({
        url: `http://127.0.0.1:${addr.port}/`,
        close: () => new Promise((done) => server.close(done)),
      });
    });
  });
}

function findChromeExecutable() {
  if (process.env.UIUX_CHROMIUM_PATH && fs.existsSync(process.env.UIUX_CHROMIUM_PATH)) {
    return process.env.UIUX_CHROMIUM_PATH;
  }
  const candidates =
    process.platform === 'win32'
      ? [
          'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
          'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
          'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
          'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
        ]
      : process.platform === 'darwin'
        ? [
            '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
            '/Applications/Chromium.app/Contents/MacOS/Chromium',
          ]
        : ['google-chrome', 'chromium', 'chromium-browser'];

  for (const candidate of candidates) {
    if (candidate.includes('/') || candidate.includes('\\')) {
      if (fs.existsSync(candidate)) return candidate;
    } else {
      for (const dir of (process.env.PATH || '').split(path.delimiter)) {
        const full = path.join(dir, candidate);
        if (fs.existsSync(full)) return full;
      }
    }
  }
  return null;
}

class CDPClient {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl);
    this.nextId = 1;
    this.pending = new Map();
    this.listeners = [];
    this.ready = new Promise((resolve, reject) => {
      this.ws.addEventListener('open', resolve, { once: true });
      this.ws.addEventListener('error', reject, { once: true });
    });
    this.ws.addEventListener('message', (event) => {
      const msg = JSON.parse(event.data);
      if (msg.id) {
        const entry = this.pending.get(msg.id);
        if (!entry) return;
        this.pending.delete(msg.id);
        if (msg.error) entry.reject(new Error(JSON.stringify(msg.error)));
        else entry.resolve(msg.result);
        return;
      }
      for (const listener of this.listeners) listener(msg);
    });
  }
  async send(method, params = {}, sessionId) {
    await this.ready;
    const id = this.nextId++;
    const payload = { id, method, params };
    if (sessionId) payload.sessionId = sessionId;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify(payload));
    });
  }
  on(fn) { this.listeners.push(fn); }
  close() { this.ws.close(); }
}

async function openBrowserDriver(baseUrl) {
  let pwPath = process.env.UIUX_PLAYWRIGHT_MODULE;
  if (!pwPath) {
    try { pwPath = require.resolve('playwright'); } catch { /* fallback to CDP */ }
  }
  if (pwPath) {
    const { chromium } = require(pwPath);
    const browser = await chromium.launch({ executablePath: process.env.UIUX_CHROMIUM_PATH });
    const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
    const page = await context.newPage();
    const errors = [];
    const badResponses = [];
    page.on('pageerror', (err) => errors.push(err.message));
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });
    page.on('response', (res) => {
      if (res.status() >= 400) badResponses.push(`${res.status()} ${res.url()}`);
    });
    return {
      errors,
      badResponses,
      async goto(url = baseUrl) {
        await page.goto(url, { waitUntil: 'load' });
        await page.evaluate(() => document.fonts.ready);
      },
      evaluate: (fnOrExpr) => page.evaluate(fnOrExpr),
      setViewport: (width, height = 900) => page.setViewportSize({ width, height }),
      setMedia: ({ scheme = 'light', reducedMotion = 'no-preference', forcedColors = 'none' } = {}) =>
        page.emulateMedia({ colorScheme: scheme, reducedMotion, forcedColors }),
      async click(selector) {
        await page.locator(selector).click();
      },
      async pressKey(key) {
        await page.keyboard.press(key === ' ' ? 'Space' : key);
      },
      async close() {
        await browser.close();
      },
    };
  }

  if (typeof globalThis.WebSocket !== 'function') return null;

  const chromePath = findChromeExecutable();
  if (!chromePath) return null;

  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'uiux-qa-chrome-'));
  const chrome = spawn(
    chromePath,
    [
      '--headless=new',
      '--disable-gpu',
      '--no-first-run',
      '--no-default-browser-check',
      '--remote-debugging-port=0',
      ...(process.platform === 'linux' && process.env.CI ? ['--no-sandbox', '--disable-setuid-sandbox'] : []),
      `--user-data-dir=${profile}`,
      'about:blank',
    ],
    { stdio: ['ignore', 'ignore', 'pipe'] },
  );

  let cdp;
  try {
    const wsUrl = await new Promise((resolve, reject) => {
      let buffer = '';
      const timer = setTimeout(() => reject(new Error('Chrome DevTools startup timed out')), 15000);
      chrome.stderr.on('data', (chunk) => {
        buffer += chunk.toString();
        const match = buffer.match(/DevTools listening on (ws:\/\/[^\s]+)/);
        if (match) {
          clearTimeout(timer);
          resolve(match[1]);
        }
      });
      chrome.once('exit', (code) => {
        clearTimeout(timer);
        reject(new Error(`Chrome exited early: ${code}`));
      });
    });

    cdp = new CDPClient(wsUrl);
  } catch (err) {
    try { cdp?.close(); } catch {}
    try { chrome.kill(); } catch {}
    try { fs.rmSync(profile, { recursive: true, force: true, maxRetries: 3, retryDelay: 100 }); } catch {}
    throw err;
  }
  const errors = [];
  const badResponses = [];
  let sessionId;
  cdp.on((msg) => {
    if (msg.sessionId !== sessionId) return;
    if (msg.method === 'Runtime.exceptionThrown') {
      errors.push(msg.params.exceptionDetails?.exception?.description || msg.params.exceptionDetails?.text || 'Runtime exception');
    }
    if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') {
      errors.push(msg.params.args.map((a) => a.value || a.description || '').join(' '));
    }
    if (msg.method === 'Network.responseReceived' && msg.params.response.status >= 400) {
      badResponses.push(`${msg.params.response.status} ${msg.params.response.url}`);
    }
  });

  const { targetId } = await cdp.send('Target.createTarget', { url: 'about:blank' });
  ({ sessionId } = await cdp.send('Target.attachToTarget', { targetId, flatten: true }));
  await Promise.all([
    cdp.send('Page.enable', {}, sessionId),
    cdp.send('Runtime.enable', {}, sessionId),
    cdp.send('Network.enable', {}, sessionId),
  ]);
  try {
    await cdp.send('Browser.grantPermissions', {
      origin: new URL(baseUrl).origin,
      permissions: ['clipboardReadWrite', 'clipboardSanitizedWrite'],
    });
  } catch { /* clipboard fallback is tested separately if denied */ }

  const evalExpr = async (expr) => {
    const res = await cdp.send('Runtime.evaluate', {
      expression: typeof expr === 'function' ? `(${expr.toString()})()` : expr,
      returnByValue: true,
      awaitPromise: true,
      userGesture: true,
    }, sessionId);
    if (res.exceptionDetails) throw new Error(JSON.stringify(res.exceptionDetails));
    return res.result.value;
  };

  const keyMap = {
    Tab: ['Tab', 9],
    Enter: ['Enter', 13],
    Escape: ['Escape', 27],
    ' ': ['Space', 32, ' '],
    End: ['End', 35],
    Home: ['Home', 36],
    ArrowUp: ['ArrowUp', 38],
    ArrowDown: ['ArrowDown', 40],
  };

  return {
    errors,
    badResponses,
    async goto(url = baseUrl) {
      await cdp.send('Page.navigate', { url }, sessionId);
      const start = Date.now();
      while (Date.now() - start < 10000) {
        if (await evalExpr(`document.readyState === 'complete'`)) break;
        await sleep(30);
      }
      await evalExpr(`(async () => { await document.fonts.ready; return true; })()`);
    },
    evaluate: evalExpr,
    setViewport: (width, height = 900) =>
      cdp.send('Emulation.setDeviceMetricsOverride', {
        width,
        height,
        deviceScaleFactor: 1,
        mobile: width < 768,
      }, sessionId),
    setMedia: ({ scheme = 'light', reducedMotion = 'no-preference', forcedColors = 'none' } = {}) =>
      cdp.send('Emulation.setEmulatedMedia', {
        features: [
          { name: 'prefers-color-scheme', value: scheme },
          { name: 'prefers-reduced-motion', value: reducedMotion },
          { name: 'forced-colors', value: forcedColors },
        ],
      }, sessionId),
    async click(selector) {
      const point = await evalExpr(`(() => {
        const el = document.querySelector(${JSON.stringify(selector)});
        el.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'instant' });
        const rect = el.getBoundingClientRect();
        return { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 };
      })()`);
      await cdp.send('Input.dispatchMouseEvent', { type: 'mouseMoved', ...point }, sessionId);
      await cdp.send('Input.dispatchMouseEvent', { type: 'mousePressed', ...point, button: 'left', clickCount: 1 }, sessionId);
      await cdp.send('Input.dispatchMouseEvent', { type: 'mouseReleased', ...point, button: 'left', clickCount: 1 }, sessionId);
    },
    async pressKey(key) {
      const mapped = keyMap[key];
      const code = mapped ? mapped[0] : `Key${key.toUpperCase()}`;
      const vk = mapped ? mapped[1] : key.toUpperCase().charCodeAt(0);
      const text = mapped ? mapped[2] : (key.length === 1 ? key : undefined);
      await cdp.send('Input.dispatchKeyEvent', {
        type: text ? 'keyDown' : 'rawKeyDown',
        key,
        code,
        windowsVirtualKeyCode: vk,
        ...(text ? { text, unmodifiedText: text } : {}),
      }, sessionId);
      await cdp.send('Input.dispatchKeyEvent', {
        type: 'keyUp',
        key,
        code,
        windowsVirtualKeyCode: vk,
      }, sessionId);
    },
    async close() {
      const exited = new Promise((resolve) => {
        if (chrome.exitCode !== null || chrome.killed) return resolve();
        chrome.once('exit', resolve);
        setTimeout(resolve, 1500);
      });
      try { await cdp.send('Browser.close'); } catch { chrome.kill(); }
      cdp.close();
      await exited;
      if (chrome.exitCode === null) chrome.kill();
      try {
        fs.rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
      } catch { /* Windows file locks may linger briefly after browser exit */ }
    },
  };
}

test('catalog site passes tokenization, a11y, contrast, responsive, and RTL checks', async (t) => {
  const css = fs.readFileSync(path.join(ROOT, 'scripts/site/style.css'), 'utf8');
  const lines = css.split(/\r?\n/);
  let inRoot = false;
  const hardcodedHexOutsideRoot = [];
  lines.forEach((line, idx) => {
    if (line.startsWith(':root {')) inRoot = true;
    if (inRoot && line.startsWith('}')) { inRoot = false; return; }
    if (!inRoot && /#[0-9a-fA-F]{3,8}\b/.test(line)) {
      hardcodedHexOutsideRoot.push(`${idx + 1}: ${line.trim()}`);
    }
  });
  assert.deepEqual(hardcodedHexOutsideRoot, [], `Hardcoded hex outside :root: ${hardcodedHexOutsideRoot.join('; ')}`);

  const tmpSiteDir = fs.mkdtempSync(path.join(os.tmpdir(), 'uiux-site-qa-'));
  t.after(() => fs.rmSync(tmpSiteDir, { recursive: true, force: true, maxRetries: 3, retryDelay: 100 }));
  const { outDir, indexData, hasShowroomBundle } = buildSite(ROOT, { outDir: tmpSiteDir });
  const server = await startStaticServer(outDir);
  t.after(() => server.close());

  const driver = await openBrowserDriver(server.url);
  if (!driver) {
    return t.skip('No Playwright or Chromium binary found for live site QA');
  }
  t.after(() => driver.close());

  await driver.setViewport(1440, 1000);
  await driver.setMedia({ scheme: 'light' });
  await driver.goto(server.url);

  // 1. Semantic DOM structure & accessible names
  const structure = await driver.evaluate(`(() => {
    const ids = [...document.querySelectorAll('[id]')].map(n => n.id);
    const duplicates = ids.filter((id, i) => ids.indexOf(id) !== i);
    const missingAnchors = [...document.querySelectorAll('a[href^="#"]')]
      .map(a => a.getAttribute('href')).filter(h => !document.getElementById(h.slice(1)));
    const unnamedControls = [...document.querySelectorAll('button, a[href], input, select, summary')]
      .filter(n => !(n.getAttribute('aria-label') || n.textContent.trim() || n.labels?.length))
      .map(n => n.outerHTML.slice(0, 100));
    const smallFonts = [...document.querySelectorAll('.release-line, .atlas-bar, .compat-inner > p, .section-count, .console-heading, .resource-heading > span, .skill-trigger')]
      .map(el => parseFloat(getComputedStyle(el).fontSize))
      .filter(px => px < 12);
    return {
      h1: document.querySelectorAll('h1').length,
      main: document.querySelectorAll('main').length,
      skills: document.querySelectorAll('.skill-card').length,
      duplicates,
      missingAnchors,
      unnamedControls,
      missingAlt: document.querySelectorAll('img:not([alt])').length,
      clickableDivs: document.querySelectorAll('div[onclick], div[role="button"]').length,
      smallFonts,
    };
  })()`);
  assert.equal(structure.h1, 1);
  assert.equal(structure.main, 1);
  assert.equal(structure.skills, indexData.skills.length);
  assert.deepEqual(structure.duplicates, []);
  assert.deepEqual(structure.missingAnchors, []);
  assert.deepEqual(structure.unnamedControls, []);
  assert.equal(structure.missingAlt, 0);
  assert.equal(structure.clickableDivs, 0);
  assert.deepEqual(structure.smallFonts, []);

  // 2. Clicking external <label for="installer"> opens the custom select trigger
  await driver.click('#installer-label');
  const labelClickOpened = await driver.evaluate(`({
    expanded: document.querySelector('#installer-trigger').getAttribute('aria-expanded'),
    activeEl: document.activeElement.id,
  })`);
  assert.deepEqual(labelClickOpened, { expanded: 'true', activeEl: 'installer-listbox' });
  await driver.pressKey('Escape');
  assert.equal(await driver.evaluate(`document.activeElement.id`), 'installer-trigger');

  // 3. Copy button: WCAG 2.5.3 Label in Name + zero width jump across states + error fallback
  const copyMetrics = await driver.evaluate(`(() => {
    const btn = document.querySelector('#copy');
    return {
      width: Math.round(btn.getBoundingClientRect().width),
      text: btn.textContent.replace(/\\s+/g, ' ').trim(),
    };
  })()`);
  assert.match(copyMetrics.text, /^Copy install command$/);

  await driver.evaluate(`(() => {
    window.__origCopy = navigator.clipboard.writeText.bind(navigator.clipboard);
    window.__resolveCopy = null;
    navigator.clipboard.writeText = () => new Promise(r => { window.__resolveCopy = r; });
    document.querySelector('#copy').click();
  })()`);
  await waitForValue(driver, `document.querySelector('#copy').dataset.state`, 'loading');
  const loadingState = await driver.evaluate(`(() => {
    const btn = document.querySelector('#copy');
    return {
      state: btn.dataset.state,
      busy: btn.getAttribute('aria-busy'),
      text: btn.textContent.replace(/\\s+/g, ' ').trim(),
      width: Math.round(btn.getBoundingClientRect().width),
    };
  })()`);
  assert.equal(loadingState.state, 'loading');
  assert.equal(loadingState.busy, 'true');
  assert.match(loadingState.text, /^Copying install command$/);
  assert.equal(loadingState.width, copyMetrics.width);

  await driver.evaluate(`window.__resolveCopy()`);
  await waitForValue(driver, `document.querySelector('#copy').dataset.state`, 'success');
  const successState = await driver.evaluate(`(() => {
    const btn = document.querySelector('#copy');
    return {
      state: btn.dataset.state,
      text: btn.textContent.replace(/\\s+/g, ' ').trim(),
      width: Math.round(btn.getBoundingClientRect().width),
      tone: document.querySelector('#copy-status').dataset.tone,
    };
  })()`);
  assert.equal(successState.state, 'success');
  assert.equal(successState.tone, 'success');
  assert.match(successState.text, /^Copied install command$/);
  assert.equal(successState.width, copyMetrics.width);

  await driver.evaluate(`(() => {
    navigator.clipboard.writeText = () => Promise.reject(new Error('denied'));
    document.querySelector('#copy').click();
  })()`);
  await waitForValue(driver, `document.querySelector('#copy').dataset.state`, 'error');
  const errorState = await driver.evaluate(`({
    state: document.querySelector('#copy').dataset.state,
    tone: document.querySelector('#copy-status').dataset.tone,
    focused: document.activeElement.id,
  })`);
  assert.deepEqual(errorState, { state: 'error', tone: 'error', focused: 'install-cmd' });
  await driver.evaluate(`navigator.clipboard.writeText = window.__origCopy`);

  // 4. Filter + URL query restoration
  await driver.evaluate(`(() => {
    const input = document.querySelector('#skill-search');
    input.value = 'wcag';
    input.dispatchEvent(new Event('input', { bubbles: true }));
  })()`);
  await sleep(350);
  const filteredUrl = await driver.evaluate(`location.search`);
  assert.match(filteredUrl, /q=wcag/);
  await driver.goto(server.url + filteredUrl);
  const restored = await driver.evaluate(`({
    val: document.querySelector('#skill-search').value,
    visible: [...document.querySelectorAll('.skill-slot')].filter(el => !el.hidden).length,
    count: document.querySelector('#count').textContent,
  })`);
  assert.equal(restored.val, 'wcag');
  assert.ok(restored.visible >= 1);
  assert.match(restored.count, /skill/);
  await driver.goto(server.url);

  // 5. Contrast check in Light & Dark modes across semantic + inverse pairs
  const contrastResults = await driver.evaluate(`(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 1;
    canvas.height = 1;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    function resolveSrgb(cssColor) {
      ctx.clearRect(0, 0, 1, 1);
      ctx.fillStyle = '#000000';
      ctx.fillStyle = cssColor;
      ctx.fillRect(0, 0, 1, 1);
      const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
      return [r / 255, g / 255, b / 255].map(v => v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
    }
    function luminance(rgb) { return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2]; }
    function ratio(fg, bg) {
      const l1 = luminance(resolveSrgb(fg));
      const l2 = luminance(resolveSrgb(bg));
      return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
    }
    const pairs = [
      ['primary/canvas', '--fg-primary', '--bg-canvas', 4.5],
      ['secondary/canvas', '--fg-secondary', '--bg-canvas', 4.5],
      ['muted/canvas', '--fg-muted', '--bg-canvas', 4.5],
      ['primary/surface', '--fg-primary', '--bg-surface', 4.5],
      ['secondary/surface', '--fg-secondary', '--bg-surface', 4.5],
      ['accent text/canvas', '--accent-text', '--bg-canvas', 4.5],
      ['on accent/accent', '--fg-on-accent', '--accent-primary', 4.5],
      ['focus/canvas', '--ring-focus', '--bg-canvas', 3.0],
      ['control/field', '--border-control', '--bg-field', 3.0],
      ['inverse/inverse bg', '--fg-inverse', '--bg-inverse', 4.5],
      ['inverse code/code bg', '--fg-code', '--bg-code', 4.5],
      ['inverse border/code bg', '--border-inverse-control', '--bg-code', 3.0],
      ['inverse success/inverse bg', '--fg-inverse-success', '--bg-inverse', 4.5],
      ['inverse danger/inverse bg', '--fg-inverse-danger', '--bg-inverse', 4.5],
    ];
    const probe = document.createElement('div');
    document.body.appendChild(probe);
    const out = {};
    for (const theme of ['light', 'dark']) {
      document.documentElement.dataset.theme = theme;
      out[theme] = pairs.map(([name, fg, bg, min]) => {
        probe.style.color = 'var(' + fg + ')';
        probe.style.backgroundColor = 'var(' + bg + ')';
        const style = getComputedStyle(probe);
        const val = ratio(style.color, style.backgroundColor);
        return { name, value: Number(val.toFixed(2)), min, pass: val + 0.08 >= min };
      });
    }
    probe.remove();
    delete document.documentElement.dataset.theme;
    return out;
  })()`);
  for (const [theme, list] of Object.entries(contrastResults)) {
    for (const item of list) {
      assert.equal(item.pass, true, `${theme} ${item.name}: ${item.value} < ${item.min}`);
    }
  }

  // 6. Responsive overflow + 44px touch target audit in both LTR and RTL
  for (const dir of ['ltr', 'rtl']) {
    await driver.evaluate(`document.documentElement.dir = ${JSON.stringify(dir)}`);
    for (const width of [320, 375, 768, 1024, 1440]) {
      await driver.setViewport(width, 900);
      const metrics = await driver.evaluate(`(() => {
        const root = document.documentElement;
        const smallTargets = [...document.querySelectorAll('a[href], button:not([disabled]), summary, input:not([type="hidden"]), select:not([disabled])')]
          .filter(node => !node.classList.contains('skip-link') && node.getClientRects().length)
          .map(node => {
            const rect = node.getBoundingClientRect();
            return {
              id: node.id || node.textContent.trim().slice(0, 30),
              w: Math.round(rect.width),
              h: Math.round(rect.height),
            };
          })
          .filter(t => t.w < 44 || t.h < 44);
        return { client: root.clientWidth, scroll: root.scrollWidth, smallTargets };
      })()`);
      assert.ok(metrics.scroll <= metrics.client, `Horizontal overflow at ${width}px (${dir}): ${JSON.stringify(metrics)}`);
      if (width <= 375) {
        assert.deepEqual(metrics.smallTargets, [], `Small targets at ${width}px (${dir}): ${JSON.stringify(metrics.smallTargets)}`);
      }
    }
  }
  await driver.evaluate(`document.documentElement.removeAttribute('dir')`);

  // 7. Interactive UI/UX Craft Lab & skill documentation reader page
  await driver.click('#lab-dir-rtl');
  assert.equal(await driver.evaluate(`document.querySelector('#lab-stage').dir`), 'rtl');
  await driver.click('#lab-dir-ltr');
  assert.equal(await driver.evaluate(`document.querySelector('#lab-stage').dir`), 'ltr');

  await driver.click('#lab-motion-toggle');
  assert.equal(await driver.evaluate(`document.querySelector('#lab-stage').dataset.reduceMotion`), 'true');

  const initialSort = await driver.evaluate(`document.querySelector('#lab-sort-balance').closest('th').getAttribute('aria-sort')`);
  assert.equal(initialSort, 'descending');
  await driver.click('#lab-sort-balance');
  const toggledSort = await driver.evaluate(`({
    sort: document.querySelector('#lab-sort-balance').closest('th').getAttribute('aria-sort'),
    firstRow: document.querySelector('#lab-table tbody tr th').textContent,
    focused: document.activeElement.id,
  })`);
  assert.deepEqual(toggledSort, { sort: 'ascending', firstRow: 'INV-0091', focused: 'lab-sort-balance' });

  await driver.click('#lab-action');
  assert.equal(await waitForValue(driver, `document.querySelector('#lab-action').dataset.state`, 'success'), 'success');

  await driver.click('#lab-brand-hue-inc');
  const hueState = await driver.evaluate(`({
    hueOut: document.querySelector('#lab-brand-hue-out').textContent,
    badges: document.querySelectorAll('#lab-contrast-summary .contrast-badge').length,
    cssCode: document.querySelector('#lab-token-output code').textContent,
  })`);
  assert.equal(hueState.hueOut, '240 deg');
  assert.equal(hueState.badges, 3);
  assert.match(hueState.cssCode, /light-dark\(/);
  await driver.click('#lab-fmt-dtcg');
  const dtcgOut = await driver.evaluate(`document.querySelector('#lab-token-output code').textContent`);
  assert.equal(JSON.parse(dtcgOut).color.light['bg-canvas'].$type, 'color');
  await driver.click('#lab-fmt-css');

  await driver.goto(server.url + 'skills/ui-design-system.html');
  const docMetrics = await driver.evaluate(`(() => {
    const levels = [...document.querySelectorAll('h1, h2, h3, h4, h5, h6')].map(h => Number(h.localName.slice(1)));
    const skippedHeadings = levels.filter((lvl, idx) => idx > 0 && lvl > levels[idx - 1] + 1);
    return {
      h1: document.querySelectorAll('h1').length,
      main: document.querySelectorAll('main').length,
      refs: document.querySelectorAll('.doc-ref').length,
      skippedHeadings,
      scroll: document.documentElement.scrollWidth,
      client: document.documentElement.clientWidth,
    };
  })()`);
  assert.equal(docMetrics.h1, 1);
  assert.equal(docMetrics.main, 1);
  assert.deepEqual(docMetrics.skippedHeadings, []);
  assert.ok(docMetrics.refs >= 3);
  assert.ok(docMetrics.scroll <= docMetrics.client);
  await driver.goto(server.url);

  // 8. Command palette (Showroom bundle) & reduced motion check
  if (hasShowroomBundle) {
    await driver.click('#cmd-palette-trigger');
    assert.equal(await driver.evaluate(`Boolean(document.querySelector('#cmd-palette')?.open)`), true);
    await driver.pressKey('Escape');
    await sleep(250);
    assert.equal(await driver.evaluate(`Boolean(document.querySelector('#cmd-palette')?.open)`), false);
  }
  assert.ok(await driver.evaluate(`Boolean(document.querySelector('#hero-atelier'))`));

  await driver.setMedia({ scheme: 'light', reducedMotion: 'reduce' });
  const chevronDur = await driver.evaluate(`getComputedStyle(document.querySelector('.skill-details .chevron')).transitionDuration`);
  assert.equal(chevronDur, '0s');

  assert.deepEqual(driver.errors, []);
  assert.deepEqual(driver.badResponses, []);
});
