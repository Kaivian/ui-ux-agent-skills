import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';

const ROOT = process.cwd();
const BASE = process.env.QA_BASE_URL || 'http://127.0.0.1:7100/';
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const PROFILE = fs.mkdtempSync(path.join(os.tmpdir(), 'uiux-browser-'));
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

const chrome = spawn(CHROME, [
  '--headless=new',
  '--disable-gpu',
  '--no-first-run',
  '--no-default-browser-check',
  '--remote-debugging-port=0',
  `--user-data-dir=${PROFILE}`,
  'about:blank',
], { stdio: ['ignore', 'ignore', 'pipe'] });

class CDP {
  constructor(url) {
    this.ws = new WebSocket(url);
    this.nextId = 1;
    this.pending = new Map();
    this.listeners = [];
    this.ready = new Promise((resolve, reject) => {
      this.ws.addEventListener('open', resolve, { once: true });
      this.ws.addEventListener('error', reject, { once: true });
    });
    this.ws.addEventListener('message', event => {
      const message = JSON.parse(event.data);
      if (message.id) {
        const pending = this.pending.get(message.id);
        if (!pending) return;
        this.pending.delete(message.id);
        if (message.error) pending.reject(new Error(JSON.stringify(message.error)));
        else pending.resolve(message.result);
        return;
      }
      for (const listener of this.listeners) listener(message);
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
  on(listener) { this.listeners.push(listener); }
  close() { this.ws.close(); }
}

const errors = [];
const badResponses = [];
let cdp;
let sessionId;

async function call(method, params = {}) {
  return cdp.send(method, params, sessionId);
}
async function evaluate(expression) {
  const result = await call('Runtime.evaluate', {
    expression,
    returnByValue: true,
    awaitPromise: true,
    userGesture: true,
  });
  if (result.exceptionDetails) throw new Error(JSON.stringify(result.exceptionDetails));
  return result.result.value;
}
async function waitFor(expression, timeout = 10000) {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    if (await evaluate(expression)) return;
    await sleep(50);
  }
  throw new Error(`Timed out: ${expression}`);
}
async function renderReady() {
  await waitFor(`document.readyState === 'complete'`);
  await evaluate(`(async () => {
    await document.fonts.ready;
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    return true;
  })()`);
}
async function navigate() {
  await call('Page.navigate', { url: BASE });
  await renderReady();
}
async function setViewport(width, height = 900) {
  await call('Emulation.setDeviceMetricsOverride', {
    width,
    height,
    deviceScaleFactor: 1,
    mobile: width < 768,
  });
}
async function setMedia(scheme = 'light', motion = 'no-preference') {
  await call('Emulation.setEmulatedMedia', {
    features: [
      { name: 'prefers-color-scheme', value: scheme },
      { name: 'prefers-reduced-motion', value: motion },
    ],
  });
}
async function screenshot(name, fullPage = false) {
  const options = { format: 'png', fromSurface: true, captureBeyondViewport: fullPage };
  if (fullPage) {
    const metrics = await call('Page.getLayoutMetrics');
    options.clip = {
      x: 0,
      y: 0,
      width: metrics.cssContentSize.width,
      height: metrics.cssContentSize.height,
      scale: 1,
    };
  }
  const { data } = await call('Page.captureScreenshot', options);
  const output = path.join(ROOT, 'qa', name);
  fs.writeFileSync(output, Buffer.from(data, 'base64'));
  return output;
}
async function clickSelector(selector, scroll = true) {
  const point = await evaluate(`(() => {
    const element = document.querySelector(${JSON.stringify(selector)});
    if (${scroll}) element.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'instant' });
    const rect = element.getBoundingClientRect();
    return { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 };
  })()`);
  await call('Input.dispatchMouseEvent', { type: 'mouseMoved', ...point });
  await call('Input.dispatchMouseEvent', { type: 'mousePressed', ...point, button: 'left', clickCount: 1 });
  await call('Input.dispatchMouseEvent', { type: 'mouseReleased', ...point, button: 'left', clickCount: 1 });
}
async function pressKey(name, modifiers = 0) {
  const keys = {
    Tab: ['Tab', 9], Enter: ['Enter', 13], Escape: ['Escape', 27], Space: [' ', 32],
    End: ['End', 35], Home: ['Home', 36], ArrowUp: ['ArrowUp', 38], ArrowDown: ['ArrowDown', 40],
    c: ['KeyC', 67], d: ['KeyD', 68], i: ['KeyI', 73], u: ['KeyU', 85],
  };
  const [code, windowsVirtualKeyCode] = keys[name];
  const params = { key: name, code, windowsVirtualKeyCode, modifiers };
  await call('Input.dispatchKeyEvent', { type: 'rawKeyDown', ...params });
  await call('Input.dispatchKeyEvent', { type: 'keyUp', ...params });
}

const dropdownResults = {};

try {
  const browserUrl = await new Promise((resolve, reject) => {
    let buffer = '';
    const timer = setTimeout(() => reject(new Error('Chrome DevTools startup timed out')), 15000);
    chrome.stderr.on('data', chunk => {
      buffer += chunk.toString();
      const match = buffer.match(/DevTools listening on (ws:\/\/[^\s]+)/);
      if (match) {
        clearTimeout(timer);
        resolve(match[1]);
      }
    });
    chrome.once('exit', code => {
      clearTimeout(timer);
      reject(new Error(`Chrome exited before startup: ${code}`));
    });
  });

  cdp = new CDP(browserUrl);
  cdp.on(message => {
    if (message.sessionId !== sessionId) return;
    if (message.method === 'Runtime.exceptionThrown') {
      errors.push(message.params.exceptionDetails?.exception?.description || message.params.exceptionDetails?.text || 'Runtime exception');
    }
    if (message.method === 'Runtime.consoleAPICalled' && message.params.type === 'error') {
      errors.push(message.params.args.map(arg => arg.value || arg.description || '').join(' '));
    }
    if (message.method === 'Log.entryAdded' && message.params.entry.level === 'error') {
      errors.push(message.params.entry.text);
    }
    if (message.method === 'Network.loadingFailed' && !message.params.canceled) {
      badResponses.push(message.params.errorText);
    }
    if (message.method === 'Network.responseReceived' && message.params.response.status >= 400) {
      badResponses.push(`${message.params.response.status} ${message.params.response.url}`);
    }
  });

  const { targetId } = await cdp.send('Target.createTarget', { url: 'about:blank' });
  ({ sessionId } = await cdp.send('Target.attachToTarget', { targetId, flatten: true }));
  await call('Page.bringToFront');
  await Promise.all([
    call('Page.enable'),
    call('Runtime.enable'),
    call('Network.enable'),
    call('Log.enable'),
  ]);
  try {
    await cdp.send('Browser.grantPermissions', {
      origin: BASE,
      permissions: ['clipboardReadWrite', 'clipboardSanitizedWrite'],
    });
  } catch {
    // The explicit copy test below verifies whether the runtime already grants access.
  }

  await setViewport(1440, 1000);
  await setMedia('light');
  await navigate();

  const structure = await evaluate(`(() => {
    const ids = [...document.querySelectorAll('[id]')].map(node => node.id);
    const duplicates = ids.filter((id, index) => ids.indexOf(id) !== index);
    const missingAnchors = [...document.querySelectorAll('a[href^="#"]')]
      .map(a => a.getAttribute('href')).filter(href => !document.getElementById(href.slice(1)));
    const unnamedControls = [...document.querySelectorAll('button, a[href], input, select, summary')]
      .filter(node => !(node.getAttribute('aria-label') || node.textContent.trim() || node.labels?.length))
      .map(node => node.outerHTML.slice(0, 120));
    const unlabeledFields = [...document.querySelectorAll('input, select')]
      .filter(node => !(node.labels?.length || node.getAttribute('aria-label')))
      .map(node => node.id);
    return {
      h1: document.querySelectorAll('h1').length,
      main: document.querySelectorAll('main').length,
      duplicates,
      missingAnchors,
      unnamedControls,
      unlabeledFields,
      missingAlt: [...document.querySelectorAll('img:not([alt])')].length,
      clickableDivs: document.querySelectorAll('div[onclick], div[role="button"]').length,
      skills: document.querySelectorAll('.skill-card').length,
      font: getComputedStyle(document.body).fontFamily,
      scheme: matchMedia('(prefers-color-scheme: light)').matches,
    };
  })()`);
  assert.equal(structure.h1, 1);
  assert.equal(structure.main, 1);
  assert.equal(structure.skills, JSON.parse(fs.readFileSync(path.join(ROOT, 'skills-index.json'), 'utf8')).skills.length);
  assert.equal(structure.missingAlt, 0);
  assert.equal(structure.clickableDivs, 0);
  assert.equal(structure.scheme, true);
  const atlasOrder = await evaluate(`[...document.querySelectorAll('.skill-link')].map(a => ({
    title: a.textContent.trim(), href: a.href, image: a.closest('article').querySelector('.plate img').src,
  }))`);
  await clickSelector('#atlas-prev');
  for (let index = 0; index < atlasOrder.length; index++) {
    await clickSelector('#atlas-next');
    await waitFor(`document.querySelector('#atlas-image').complete && document.querySelector('#atlas-image').naturalWidth > 0`);
    const current = await evaluate(`({
      title: document.querySelector('#atlas-title').textContent,
      href: document.querySelector('#atlas-link').href,
      image: document.querySelector('#atlas-image').src,
    })`);
    assert.deepEqual(current, atlasOrder[index]);
  }
  await clickSelector('#atlas-next');
  for (const key of ['duplicates', 'missingAnchors', 'unnamedControls', 'unlabeledFields']) {
    assert.deepEqual(structure[key], [], `${key}: ${JSON.stringify(structure[key])}`);
  }

  const customSelects = await evaluate(`[...document.querySelectorAll('.custom-select')].map(wrapper => {
    const native = document.getElementById(wrapper.dataset.customSelectFor);
    const trigger = wrapper.querySelector('.select-trigger');
    return {
      id: native.id,
      nativeHidden: native.hidden && getComputedStyle(native).display === 'none',
      triggerVisible: trigger.getClientRects().length > 0,
      popupHidden: wrapper.querySelector('.select-popover').hidden,
      hasPopup: trigger.getAttribute('aria-haspopup'),
      expanded: trigger.getAttribute('aria-expanded'),
      options: wrapper.querySelectorAll('[role="option"]').length,
    };
  })`);
  assert.equal(customSelects.length, 3);
  for (const select of customSelects) {
    assert.equal(select.nativeHidden, true, `${select.id} native fallback is visible`);
    assert.equal(select.triggerVisible, true, `${select.id} trigger is hidden`);
    assert.equal(select.popupHidden, true, `${select.id} initially open`);
    assert.equal(select.hasPopup, 'listbox');
    assert.equal(select.expanded, 'false');
    assert.ok(select.options > 0);
  }
  dropdownResults.structure = customSelects;

  await clickSelector('#theme-choice-trigger');
  const themeOpen = await evaluate(`(() => {
    const wrapper = document.querySelector('[data-custom-select-for="theme-choice"]');
    const trigger = wrapper.querySelector('.select-trigger');
    const listbox = wrapper.querySelector('[role="listbox"]');
    const selected = wrapper.querySelector('[aria-selected="true"]');
    return {
      expanded: trigger.getAttribute('aria-expanded'),
      focus: document.activeElement.id,
      active: listbox.getAttribute('aria-activedescendant'),
      selected: selected.dataset.value,
      check: getComputedStyle(selected.querySelector('.option-check')).visibility,
    };
  })()`);
  assert.deepEqual(themeOpen, {
    expanded: 'true', focus: 'theme-choice-listbox',
    active: 'theme-choice-option-0', selected: 'system', check: 'visible',
  });
  const dropdownThemeLight = await screenshot('dropdown-theme-light.png');
  await pressKey('ArrowDown');
  const focusVsSelection = await evaluate(`({
    active: document.querySelector('#theme-choice-listbox').getAttribute('aria-activedescendant'),
    selected: document.querySelector('#theme-choice').value,
  })`);
  assert.deepEqual(focusVsSelection, { active: 'theme-choice-option-1', selected: 'system' });
  await pressKey('Enter');
  assert.deepEqual(await evaluate(`({
    value: document.querySelector('#theme-choice').value,
    theme: document.documentElement.dataset.theme,
    stored: localStorage.getItem('ui-theme'),
    expanded: document.querySelector('#theme-choice-trigger').getAttribute('aria-expanded'),
    focus: document.activeElement.id,
  })`), { value: 'light', theme: 'light', stored: 'light', expanded: 'false', focus: 'theme-choice-trigger' });
  dropdownResults.themeKeyboard = { focusVsSelection, committed: 'light' };

  await pressKey('ArrowDown');
  await pressKey('End');
  await pressKey('Escape');
  assert.deepEqual(await evaluate(`({
    value: document.querySelector('#theme-choice').value,
    expanded: document.querySelector('#theme-choice-trigger').getAttribute('aria-expanded'),
    focus: document.activeElement.id,
  })`), { value: 'light', expanded: 'false', focus: 'theme-choice-trigger' });
  await pressKey('Home');
  await pressKey('Tab');
  const tabState = await evaluate(`({
    expanded: document.querySelector('#theme-choice-trigger').getAttribute('aria-expanded'),
    focus: document.activeElement.className,
  })`);
  assert.equal(tabState.expanded, 'false');
  assert.match(tabState.focus, /header-repo/);
  dropdownResults.escapeAndTab = tabState;

  await clickSelector('#theme-choice-trigger');
  await pressKey('d');
  await pressKey('Enter');
  assert.equal(await evaluate(`document.querySelector('#theme-choice').value`), 'dark');
  await evaluate(`(() => {
    const theme = document.querySelector('#theme-choice');
    theme.value = 'system';
    theme.dispatchEvent(new Event('change', { bubbles: true }));
  })()`);
  dropdownResults.typeahead = 'd → dark';

  await clickSelector('#category-filter-trigger');
  await pressKey('i');
  await pressKey('Enter');
  assert.deepEqual(await evaluate(`({
    value: document.querySelector('#category-filter').value,
    count: document.querySelector('#count').textContent,
    visible: [...document.querySelectorAll('.skill-slot')].filter(card => !card.hidden).length,
  })`), { value: 'motion', count: '1 skill', visible: 1 });
  await evaluate(`document.querySelector('#reset').click()`);
  await clickSelector('#category-filter-trigger');
  await clickSelector('#category-filter-listbox [data-value="motion"]');
  assert.equal(await evaluate(`document.querySelector('#category-filter').value`), 'motion');
  await clickSelector('#category-filter-trigger');
  const dropdownCategory = await screenshot('dropdown-category.png');
  await evaluate(`document.querySelector('#reset').click()`);
  dropdownResults.category = 'pointer + typeahead → motion, reset → all disciplines';

  await clickSelector('#installer-trigger');
  await pressKey('c');
  await pressKey('u');
  await pressKey('Enter');
  assert.match(await evaluate(`document.querySelector('#install-cmd').textContent`), /--agent cursor/);
  await clickSelector('#installer-trigger');
  const installerOpen = await evaluate(`(() => {
    const wrapper = document.querySelector('[data-custom-select-for="installer"]');
    const selected = wrapper.querySelector('[aria-selected="true"]');
    return {
      selected: selected.dataset.value,
      check: getComputedStyle(selected.querySelector('.option-check')).visibility,
      expanded: wrapper.querySelector('.select-trigger').getAttribute('aria-expanded'),
    };
  })()`);
  assert.deepEqual(installerOpen, { selected: 'cursor', check: 'visible', expanded: 'true' });
  const dropdownInstaller = await screenshot('dropdown-installer.png');
  await clickSelector('#skills h2');
  assert.equal(await evaluate(`document.querySelector('#installer-trigger').getAttribute('aria-expanded')`), 'false');
  dropdownResults.installer = { ...installerOpen, outsideClickCloses: true };

  await setViewport(375, 640);
  await evaluate(`(() => {
    const trigger = document.querySelector('#installer-trigger');
    trigger.scrollIntoView({ block: 'end', behavior: 'instant' });
    scrollBy({ top: -16, behavior: 'instant' });
  })()`);
  await clickSelector('#installer-trigger', false);
  const collision = await evaluate(`(() => {
    const wrapper = document.querySelector('[data-custom-select-for="installer"]');
    const trigger = wrapper.querySelector('.select-trigger').getBoundingClientRect();
    const popup = wrapper.querySelector('.select-popover').getBoundingClientRect();
    return {
      above: wrapper.classList.contains('custom-select--above'),
      triggerTop: Math.round(trigger.top),
      triggerBottom: Math.round(trigger.bottom),
      popupTop: Math.round(popup.top),
      popupBottom: Math.round(popup.bottom),
      viewportHeight: innerHeight,
    };
  })()`);
  assert.equal(collision.above, true, JSON.stringify(collision));
  assert.ok(collision.popupBottom <= collision.triggerTop, JSON.stringify(collision));
  assert.ok(collision.popupTop >= 0, JSON.stringify(collision));
  const dropdownCollision = await screenshot('dropdown-mobile-collision.png');
  dropdownResults.collision = collision;
  await pressKey('Escape');
  await setViewport(1440, 1000);
  await navigate();

  const filterResult = await evaluate(`(() => {
    const input = document.querySelector('#skill-search');
    input.value = 'no-such-skill';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    return {
      count: document.querySelector('#count').textContent,
      empty: !document.querySelector('#empty').hidden,
      visible: [...document.querySelectorAll('.skill-slot')].filter(card => !card.hidden).length,
    };
  })()`);
  assert.deepEqual(filterResult, { count: '0 skills', empty: true, visible: 0 });

  const resetResult = await evaluate(`(() => {
    document.querySelector('#reset').click();
    const category = document.querySelector('#category-filter');
    category.value = 'motion';
    category.dispatchEvent(new Event('change', { bubbles: true }));
    return {
      count: document.querySelector('#count').textContent,
      focused: document.activeElement.id,
      visible: [...document.querySelectorAll('.skill-slot')].filter(card => !card.hidden).length,
    };
  })()`);
  assert.deepEqual(resetResult, { count: '1 skill', focused: 'skill-search', visible: 1 });
  await evaluate(`(() => {
    const category = document.querySelector('#category-filter');
    category.value = '';
    category.dispatchEvent(new Event('change', { bubbles: true }));
    const details = document.querySelector('.skill-details');
    details.querySelector('summary').click();
    return details.open;
  })()`);
  assert.equal(await evaluate(`document.querySelector('.skill-details').open`), true);
  await evaluate(`document.querySelector('.skill-details summary').click()`);
  assert.equal(await evaluate(`document.querySelector('.skill-details').open`), false);

  await evaluate(`(() => {
    const method = document.querySelector('#installer');
    method.value = 'cursor';
    method.dispatchEvent(new Event('change', { bubbles: true }));
    document.querySelector('#copy').click();
  })()`);
  await waitFor(`document.querySelector('#copy-status').textContent.length > 0 && !document.querySelector('#copy').disabled`);
  const actualCopy = await evaluate(`({
    command: document.querySelector('#install-cmd').textContent,
    status: document.querySelector('#copy-status').textContent,
    state: document.querySelector('#copy').dataset.state,
  })`);
  assert.match(actualCopy.command, /--agent cursor/);
  assert.equal(actualCopy.state, 'success', actualCopy.status);

  await evaluate(`(() => {
    window.__originalCopy = navigator.clipboard.writeText.bind(navigator.clipboard);
    window.__resolveCopy = null;
    navigator.clipboard.writeText = () => new Promise(resolve => { window.__resolveCopy = resolve; });
    document.querySelector('#copy').click();
  })()`);
  await waitFor(`document.querySelector('#copy-label').textContent === 'Copying'`);
  const loading = await evaluate(`({
    disabled: document.querySelector('#copy').disabled,
    busy: document.querySelector('#copy').getAttribute('aria-busy'),
    label: document.querySelector('#copy-label').textContent,
  })`);
  assert.deepEqual(loading, { disabled: true, busy: 'true', label: 'Copying' });
  await evaluate(`(() => {
    const installer = document.querySelector('#installer');
    installer.value = 'codex';
    installer.dispatchEvent(new Event('change', { bubbles: true }));
    window.__resolveCopy();
  })()`);
  assert.equal(await evaluate(`!document.querySelector('#copy').disabled &&
    !document.querySelector('#copy').hasAttribute('aria-busy') &&
    document.querySelector('#copy').dataset.state === 'idle'`), true);
  await evaluate(`(() => {
    const installer = document.querySelector('#installer');
    installer.value = 'cursor';
    installer.dispatchEvent(new Event('change', { bubbles: true }));
    document.querySelector('#copy').click();
  })()`);
  await evaluate(`window.__resolveCopy()`);
  await waitFor(`document.querySelector('#copy').dataset.state === 'success' && !document.querySelector('#copy').disabled`);

  await evaluate(`(() => {
    navigator.clipboard.writeText = () => Promise.reject(new Error('Clipboard denied'));
    document.querySelector('#copy').click();
  })()`);
  await waitFor(`document.querySelector('#copy').dataset.state === 'error' && !document.querySelector('#copy').disabled`);
  const copyError = await evaluate(`({
    status: document.querySelector('#copy-status').textContent,
    selection: window.getSelection().toString(),
    focused: document.activeElement.id,
  })`);
  assert.match(copyError.status, /Command selected/);
  assert.match(copyError.selection, /--agent cursor/);
  assert.equal(copyError.focused, 'install-cmd');
  await evaluate(`navigator.clipboard.writeText = window.__originalCopy`);

  await evaluate(`(() => {
    const theme = document.querySelector('#theme-choice');
    theme.value = 'dark';
    theme.dispatchEvent(new Event('change', { bubbles: true }));
  })()`);
  assert.equal(await evaluate(`localStorage.getItem('ui-theme')`), 'dark');
  await navigate();
  assert.equal(await evaluate(`document.documentElement.dataset.theme`), 'dark');
  assert.equal(await evaluate(`document.querySelector('#theme-choice').value`), 'dark');
  await evaluate(`(() => {
    const theme = document.querySelector('#theme-choice');
    theme.value = 'system';
    theme.dispatchEvent(new Event('change', { bubbles: true }));
  })()`);
  assert.equal(await evaluate(`localStorage.getItem('ui-theme')`), null);
  assert.equal(await evaluate(`document.documentElement.hasAttribute('data-theme')`), false);

  const contrastResults = await evaluate(`(() => {
    function srgb(color) {
      const values = color.match(/oklch\\((?:\\s*)([\\d.]+)(?:\\s+)([\\d.]+)(?:\\s+)([\\d.]+)/);
      if (!values) throw new Error('Unsupported color: ' + color);
      const L = Number(values[1]);
      const C = Number(values[2]);
      const h = Number(values[3]) * Math.PI / 180;
      const a = C * Math.cos(h);
      const b = C * Math.sin(h);
      const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
      const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
      const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
      return [
        4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
        -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
        -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
      ].map(value => Math.max(0, Math.min(1, value)));
    }
    function luminance(color) {
      const [r, g, b] = srgb(color);
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    }
    function ratio(a, b) {
      const one = luminance(a);
      const two = luminance(b);
      return (Math.max(one, two) + 0.05) / (Math.min(one, two) + 0.05);
    }
    const pairs = [
      ['primary/canvas', '--fg-primary', '--bg-canvas', 4.5],
      ['secondary/canvas', '--fg-secondary', '--bg-canvas', 4.5],
      ['muted/canvas', '--fg-muted', '--bg-canvas', 4.5],
      ['primary/surface', '--fg-primary', '--bg-surface', 4.5],
      ['secondary/surface', '--fg-secondary', '--bg-surface', 4.5],
      ['accent text/canvas', '--accent-text', '--bg-canvas', 4.5],
      ['on accent/accent', '--fg-on-accent', '--accent-primary', 4.5],
      ['focus/canvas', '--ring-focus', '--bg-canvas', 3],
      ['control/field', '--border-control', '--bg-field', 3],
      ['inverse/inverse bg', '--fg-inverse', '--bg-inverse', 4.5],
      ['inverse muted/inverse bg', '--fg-inverse-muted', '--bg-inverse', 4.5],
      ['accent/inverse bg', '--accent-primary', '--bg-inverse', 4.5],
    ];
    const probe = document.createElement('div');
    document.body.appendChild(probe);
    const output = {};
    for (const theme of ['light', 'dark']) {
      document.documentElement.dataset.theme = theme;
      output[theme] = pairs.map(([name, foreground, background, minimum]) => {
        probe.style.color = 'var(' + foreground + ')';
        probe.style.backgroundColor = 'var(' + background + ')';
        const style = getComputedStyle(probe);
        const value = ratio(style.color, style.backgroundColor);
        return { name, value: Number(value.toFixed(2)), minimum, pass: value + 0.005 >= minimum };
      });
    }
    probe.remove();
    delete document.documentElement.dataset.theme;
    return output;
  })()`);
  for (const [theme, pairs] of Object.entries(contrastResults)) {
    for (const pair of pairs) assert.equal(pair.pass, true, `${theme} ${pair.name}: ${pair.value} < ${pair.minimum}`);
  }

  await setMedia('light', 'reduce');
  const reduced = await evaluate(`({
    scroll: getComputedStyle(document.documentElement).scrollBehavior,
    figureTransform: getComputedStyle(document.querySelector('.hero-figure')).transform,
    chevronTransition: getComputedStyle(document.querySelector('.skill-details .chevron')).transitionDuration,
  })`);
  assert.equal(reduced.scroll, 'auto');
  assert.equal(reduced.figureTransform, 'none');
  assert.equal(reduced.chevronTransition, '0s');
  await setMedia('light');

  const responsive = [];
  for (const width of [320, 375, 768, 1024, 1440]) {
    await setViewport(width);
    const result = await evaluate(`(() => {
      const root = document.documentElement;
      const smallTargets = [...document.querySelectorAll('a[href], button:not([disabled]), summary, input:not([type="hidden"]), select:not([disabled])')]
        .filter(node => !node.classList.contains('skip-link') && node.getClientRects().length)
        .map(node => {
          const rect = node.getBoundingClientRect();
          return {
            name: (node.getAttribute('aria-label') || node.textContent || node.id).trim().replace(/\\s+/g, ' ').slice(0, 70),
            width: Math.round(rect.width),
            height: Math.round(rect.height),
          };
        })
        .filter(target => target.width < 44 || target.height < 44);
      return {
        inner: innerWidth,
        client: root.clientWidth,
        scroll: root.scrollWidth,
        overflowingArt: [...document.querySelectorAll('.plate img')].some(img =>
          img.getBoundingClientRect().bottom > img.parentElement.getBoundingClientRect().bottom + 1),
        smallTargets,
      };
    })()`);
    responsive.push({ width, ...result });
    assert.ok(result.scroll <= result.client, `Overflow at ${width}: ${JSON.stringify(result)}`);
    assert.equal(result.overflowingArt, false, `Skill illustration outside its plate at ${width}px`);
    if (width <= 375) assert.deepEqual(result.smallTargets, [], `Small targets at ${width}: ${JSON.stringify(result.smallTargets)}`);
  }

  await setViewport(375, 812);
  await evaluate(`document.querySelector('.mobile-nav summary').click()`);
  assert.equal(await evaluate(`document.querySelector('.mobile-nav').open`), true);
  await evaluate(`document.querySelector('.mobile-nav summary').click()`);
  assert.equal(await evaluate(`document.querySelector('.mobile-nav').open`), false);

  await setViewport(1440, 1000);
  await navigate();
  await evaluate(`scrollTo(0, 0)`);
  const desktopLight = await screenshot('desktop-light-full.png', true);
  const desktopLightFold = await screenshot('desktop-light.png');
  await setViewport(375, 812);
  await evaluate(`scrollTo(0, 0)`);
  const mobileLight = await screenshot('mobile-light-full.png', true);
  const mobileLightFold = await screenshot('mobile-light.png');
  await setViewport(1440, 1000);
  await evaluate(`(() => {
    const theme = document.querySelector('#theme-choice');
    theme.value = 'dark';
    theme.dispatchEvent(new Event('change', { bubbles: true }));
    scrollTo(0, 0);
  })()`);
  const desktopDark = await screenshot('desktop-dark.png');

  const performance = await evaluate(`(() => {
    const navigation = performance.getEntriesByType('navigation')[0];
    const resources = performance.getEntriesByType('resource');
    return {
      requests: resources.length + 1,
      transferBytes: resources.reduce((sum, entry) => sum + entry.transferSize, navigation.transferSize),
      domContentLoadedMs: Math.round(navigation.domContentLoadedEventEnd),
      loadMs: Math.round(navigation.loadEventEnd),
    };
  })()`);
  assert.deepEqual(errors, [], `Browser errors: ${JSON.stringify(errors)}`);
  assert.deepEqual(badResponses, [], `Failed requests: ${JSON.stringify(badResponses)}`);

  console.log(JSON.stringify({
    result: 'PASS',
    structure,
    filterResult,
    resetResult,
    actualCopy,
    loading,
    copyError,
    contrastResults,
    reduced,
    responsive,
    dropdownResults,
    performance,
    errors,
    badResponses,
    screenshots: [
      dropdownThemeLight, dropdownCategory, dropdownInstaller, dropdownCollision,
      desktopLight, desktopLightFold, mobileLight, mobileLightFold, desktopDark,
    ],
  }, null, 2));

  await cdp.send('Browser.close');
  cdp.close();
} catch (error) {
  console.error(error);
  try { await cdp?.send('Browser.close'); } catch { chrome.kill(); }
  cdp?.close();
  process.exitCode = 1;
}
