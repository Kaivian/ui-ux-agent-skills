import fs from 'node:fs/promises';
import path from 'node:path';

// Evaluated inside the browser. Capture control identity, geometry, composited contrast, and focus occlusion.
function describeElement(element, checkObscured = false) {
  function parseColor(str) {
    const m = String(str || '').match(/rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)(?:[\s,/]+([\d.]+))?\s*\)/i);
    if (!m) return null;
    return {
      r: Number(m[1]) / 255,
      g: Number(m[2]) / 255,
      b: Number(m[3]) / 255,
      a: m[4] !== undefined ? Number(m[4]) : 1,
    };
  }
  function blendOver(fg, bg) {
    const a = fg.a ?? 1;
    return {
      r: fg.r * a + bg.r * (1 - a),
      g: fg.g * a + bg.g * (1 - a),
      b: fg.b * a + bg.b * (1 - a),
      a: 1,
    };
  }
  function luminance(c) {
    const lin = [c.r, c.g, c.b].map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2];
  }
  function getCompositedBg(node) {
    const layers = [];
    let cur = node;
    while (cur && cur.nodeType === 1) {
      const parsed = parseColor(getComputedStyle(cur).backgroundColor);
      if (parsed && parsed.a > 0) {
        layers.push(parsed);
        if (parsed.a >= 0.999) break;
      }
      cur = cur.parentElement;
    }
    let acc = { r: 1, g: 1, b: 1, a: 1 };
    for (let i = layers.length - 1; i >= 0; i -= 1) {
      acc = blendOver(layers[i], acc);
    }
    return acc;
  }

  const rect = element.getBoundingClientRect();
  const style = getComputedStyle(element);
  const fg = parseColor(style.color);
  const bg = getCompositedBg(element);
  let contrastRatio = null;
  if (fg && bg) {
    const resolvedFg = fg.a < 0.999 ? blendOver(fg, bg) : fg;
    const l1 = luminance(resolvedFg);
    const l2 = luminance(bg);
    contrastRatio = Number(((Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05)).toFixed(2));
  }
  const compositedBackground = `rgb(${Math.round(bg.r * 255)}, ${Math.round(bg.g * 255)}, ${Math.round(bg.b * 255)})`;

  const info = {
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
    compositedBackground,
    contrastRatio,
    bounds: { x: rect.x, y: rect.y, width: rect.width, height: rect.height },
  };

  if (checkObscured && rect.width > 0 && rect.height > 0) {
    const points = [
      [rect.left + rect.width / 2, rect.top + rect.height / 2],
      [rect.left + Math.min(4, rect.width / 4), rect.top + Math.min(4, rect.height / 4)],
      [rect.right - Math.min(4, rect.width / 4), rect.top + Math.min(4, rect.height / 4)],
      [rect.left + Math.min(4, rect.width / 4), rect.bottom - Math.min(4, rect.height / 4)],
      [rect.right - Math.min(4, rect.width / 4), rect.bottom - Math.min(4, rect.height / 4)],
    ].filter(([x, y]) => x >= 0 && y >= 0 && x <= innerWidth && y <= innerHeight);

    let coveredCount = 0;
    let coveredBy = null;
    for (const [px, py] of points) {
      const top = document.elementsFromPoint(px, py)[0];
      if (top && top !== element && !element.contains(top) && !top.contains(element)) {
        coveredCount += 1;
        coveredBy ??= `${top.localName}${top.id ? `#${top.id}` : ''}`;
      }
    }
    info.focusObscured = {
      occluded: points.length > 0 && coveredCount === points.length,
      partial: coveredCount > 0 && coveredCount < points.length,
      coveredBy,
    };
  }

  return info;
}

export async function inspectPageAccessibility(page) {
  return page.evaluate(() => {
    const landmarks = [...document.querySelectorAll('main, header, nav, aside, footer, [role="main"], [role="navigation"]')]
      .map((el) => ({ tag: el.localName, role: el.getAttribute('role'), label: el.getAttribute('aria-label') || null }));

    const headings = [...document.querySelectorAll('h1, h2, h3, h4, h5, h6')].map((h) => ({
      level: Number(h.localName.slice(1)),
      text: h.textContent.trim().slice(0, 80),
    }));

    const interactive = [...document.querySelectorAll('a[href], button:not([disabled]), input:not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), summary')]
      .filter((el) => el.getClientRects().length > 0);

    const unnamedControls = interactive
      .filter((el) => {
        const labelledby = el.getAttribute('aria-labelledby');
        const hasLabelRef = labelledby && labelledby.split(/\s+/).some((id) => document.getElementById(id)?.textContent.trim());
        const hasLabel = el.getAttribute('aria-label') || el.textContent.trim() || el.labels?.length || hasLabelRef;
        return !hasLabel;
      })
      .map((el) => ({ tag: el.localName, id: el.id || null }));

    const measured = interactive.map((el) => {
      const r = el.getBoundingClientRect();
      const inParagraph = el.localName === 'a' && Boolean(el.closest('p, li'));
      return {
        tag: el.localName,
        id: el.id || null,
        name: (el.getAttribute('aria-label') || el.textContent || el.id).trim().slice(0, 60),
        width: Math.round(r.width),
        height: Math.round(r.height),
        cx: r.left + r.width / 2,
        cy: r.top + r.height / 2,
        rect: r,
        inline: inParagraph,
      };
    });

    const undersizedTargets24 = measured
      .filter((item) => !item.inline && (item.width < 24 || item.height < 24))
      .filter((item) => {
        // WCAG 2.5.8 spacing exception: 24px diameter circle centered on target must not intersect another target or undersized circle
        return measured.some((other) => {
          if (other === item) return false;
          const dx = Math.max(other.rect.left - item.cx, 0, item.cx - other.rect.right);
          const dy = Math.max(other.rect.top - item.cy, 0, item.cy - other.rect.bottom);
          const intersectsOther = dx * dx + dy * dy < 12 * 12;
          const distCenters = Math.hypot(other.cx - item.cx, other.cy - item.cy);
          const intersectsUndersizedCircle = (other.width < 24 || other.height < 24) && distCenters < 24;
          return intersectsOther || intersectsUndersizedCircle;
        });
      })
      .map(({ tag, id, name, width, height }) => ({ tag, id, name, width, height }));

    return { landmarks, headings, unnamedControls, undersizedTargets24 };
  });
}

export function formatAuditMarkdown(report) {
  const lines = [`# UX Audit Report: ${report.task}`, ''];
  const failedSteps = report.steps.filter((s) => s.status === 'failed');
  lines.push(`- **Steps executed**: ${report.steps.length} (${failedSteps.length} failed)`);
  for (const step of report.steps) {
    const notes = [];
    if (step.scrollWidth > step.clientWidth) {
      notes.push(`horizontal overflow (${step.scrollWidth} > ${step.clientWidth})`);
    }
    if (step.focus?.focusObscured?.occluded) {
      notes.push(`focus obscured by ${step.focus.focusObscured.coveredBy} (WCAG 2.4.11)`);
    }
    if (step.target?.contrastRatio != null && step.target.contrastRatio < 3) {
      notes.push(`low contrast ${step.target.contrastRatio}:1`);
    }
    const suffix = notes.length ? ` — ${notes.join('; ')}` : '';
    lines.push(`- [${step.status === 'completed' ? 'PASS' : 'FAIL'}] **${step.label}** (\`${step.route}\`, ${step.viewport.width}x${step.viewport.height})${suffix}`);
  }
  if (report.a11ySummary) {
    lines.push('', '## Page Accessibility Snapshot');
    lines.push(`- Unnamed controls: ${report.a11ySummary.unnamedControls.length}`);
    lines.push(`- WCAG 2.5.8 undersized targets: ${report.a11ySummary.undersizedTargets24.length}`);
  }
  return `${lines.join('\n')}\n`;
}

export async function recordAudit(page, { task, outputDir, screenshots = 'all', auditChecks = false }, run) {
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
      entry.focus = await focus.count() ? await focus.evaluate((el, flag) => describeElement(el, flag), true) : null;
      if (target) {
        entry.target = await target.count() === 1 ? await target.evaluate((el) => describeElement(el, false)) : null;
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
  if (auditChecks) {
    report.a11ySummary = await inspectPageAccessibility(page);
    await fs.writeFile(reportPath, JSON.stringify(report, null, 2) + '\n');
  }
  return reportPath;
}
