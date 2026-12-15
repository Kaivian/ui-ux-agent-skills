# Recording a browser audit

Use a real route or component story and the user's task. Run the smallest interaction that distinguishes the expected behavior from the observed issue. A screenshot can show clipping. Keyboard reachability needs a focus trace, and retaining a draft needs an assertion after a rejected save.

With an existing Playwright page, import [the recorder](../scripts/browser-evidence.mjs) from this installed skill. The example runs inside the project's Playwright test, uses its base URL, and writes into its test output. Adapt the route, labels and expected result to the product.

```js
import { test, expect } from '@playwright/test';
// Adjust this import to the installed skill location relative to this test.
import { recordAudit } from '../.claude/skills/ux-audit-heuristics/scripts/browser-evidence.mjs';

test('apply the overdue filter with the keyboard', async ({ page }, testInfo) => {
  const filter = page.getByRole('button', { name: 'Status filter' });
  const overdue = page.getByRole('checkbox', { name: 'Overdue' });
  const apply = page.getByRole('button', { name: 'Apply' });
  const report = await recordAudit(page, {
    task: 'Show overdue invoices using the keyboard',
    outputDir: testInfo.outputPath('audit'),
    screenshots: 'on-failure',
  }, async step => {
    await step('Open invoices', () => page.goto('/invoices'));
    await step('Tab to Status filter', async () => {
      await page.keyboard.press('Tab');
      await expect(filter).toBeFocused();
    }, filter);
    await step('Open filter and select Overdue', async () => {
      await page.keyboard.press('Enter');
      await expect(overdue).toBeFocused();
      await page.keyboard.press('Space');
      await expect(overdue).toBeChecked();
    }, overdue);
    await step('Apply and return focus to Status filter', async () => {
      await page.keyboard.press('Tab');
      await expect(apply).toBeFocused();
      await page.keyboard.press('Enter');
      await expect(page.getByRole('status')).toHaveText('Showing overdue invoices');
      await expect(filter).toBeFocused();
    }, filter);
  });
  await testInfo.attach('Browser evidence', { path: report, contentType: 'application/json' });
});
```

Start with the `on-failure` setting above. Each step records the route, viewport, document widths, media preferences and focus. An optional target adds geometry and computed text styles. The recorder attempts a screenshot on failure. To capture a successful visual step, pass `{ screenshot: true }` as the fourth argument to `step`. For a requested image sequence, use `screenshots: 'all'`, the default for existing callers.

Each run writes its own evidence directory. Link the report or relevant image and quote the decisive value. Record the active filter in the step label when it affects reproduction. For contrast on a transparent background, trace the composited surface. A failing assertion saves the available evidence and propagates the failure.

For a narrow card, compare document and viewport widths and inspect the card's bounding box. For a failed save, exercise a controlled rejected response, check the draft and persistent recovery action, and capture their state. For tabs, trace Tab into the group, arrows within it and Tab out. Repeat the affected case after the fix. A screenshot alone cannot establish screen-reader announcements or WCAG conformance.

## Automated Contrast, Focus Occlusion & Target Checks (v2)

- Each step automatically computes `compositedBackground` (blending translucent ancestors) and `contrastRatio` on `focus` and `target`, plus `focus.focusObscured` (`occluded`, `partial`, `coveredBy`) for WCAG 2.4.11 sticky-chrome occlusion detection.
- Pass `auditChecks: true` to `recordAudit()` (or call `inspectPageAccessibility(page)` directly) to include document landmarks, heading hierarchy, unnamed interactive controls, and WCAG 2.5.8 undersized targets (`< 24x24 CSS px` violating the spacing exception).
- Pass the parsed `evidence.json` report to `formatAuditMarkdown(report)` to render a concise Markdown verification summary.
