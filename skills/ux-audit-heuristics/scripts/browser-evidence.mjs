import fs from 'node:fs/promises';
import path from 'node:path';

// Evaluated inside the browser. Capture control identity and geometry without form values.
function describeElement(element) {
  const rect = element.getBoundingClientRect();
  const style = getComputedStyle(element);
  return {
    tag: element.localName,
    id: element.id || null,
    role: element.getAttribute('role'),
    selected: element.getAttribute('aria-selected'),
    expanded: element.getAttribute('aria-expanded'),
    invalid: element.getAttribute('aria-invalid'),
    fontSize: style.fontSize,
    fontWeight: style.fontWeight,
    color: style.color,
    backgroundColor: style.backgroundColor,
    bounds: { x: rect.x, y: rect.y, width: rect.width, height: rect.height },
  };
}

export async function recordAudit(page, { task, outputDir, screenshots = 'all' }, run) {
  if (!task?.trim()) throw new Error('Describe the task being audited.');
  if (!['all', 'on-failure'].includes(screenshots)) throw new Error('Use all or on-failure for screenshots.');
  await fs.mkdir(outputDir, { recursive: true });
  const directory = await fs.mkdtemp(path.join(outputDir, 'ui-audit-'));
  const reportPath = path.join(directory, 'evidence.json');
  const report = { task, steps: [] };

  async function step(label, action, target, { screenshot = false } = {}) {
    const entry = { label };
    report.steps.push(entry);
    let failure;
    try {
      await action();
      entry.status = 'completed';
    } catch (error) {
      failure = error;
      entry.status = 'failed';
      entry.error = String(error.message ?? error);
    }

    try {
      Object.assign(entry, await page.evaluate(() => ({
        route: location.pathname,
        viewport: { width: innerWidth, height: innerHeight },
        clientWidth: document.documentElement.clientWidth,
        scrollWidth: document.documentElement.scrollWidth,
        prefersDark: matchMedia('(prefers-color-scheme: dark)').matches,
        reducedMotion: matchMedia('(prefers-reduced-motion: reduce)').matches,
      })));
      const focus = page.locator(':focus').last();
      entry.focus = await focus.count() ? await focus.evaluate(describeElement) : null;
      if (target) {
        entry.target = await target.count() === 1 ? await target.evaluate(describeElement) : null;
      }
    } catch (error) {
      entry.captureError = String(error.message ?? error);
      failure ??= error;
    }
    if (screenshots === 'all' || screenshot || failure) {
      try {
        const filename = `step-${report.steps.length}.png`;
        await page.screenshot({ path: path.join(directory, filename), timeout: 10_000 });
        entry.screenshot = filename;
      } catch (error) {
        entry.captureError ??= String(error.message ?? error);
        failure ??= error;
      }
    }
    await fs.writeFile(reportPath, JSON.stringify(report, null, 2) + '\n');
    if (failure) {
      const error = new Error(`Audit step "${label}" failed. Evidence: ${reportPath}`, { cause: failure });
      error.evidencePath = reportPath;
      throw error;
    }
  }

  await run(step);
  if (!report.steps.length) throw new Error('The audit did not exercise any browser steps.');
  return reportPath;
}
