import assert from 'node:assert/strict';
import test from 'node:test';
import { runEvals } from '../evals/run-evals.mjs';

test('evals harness detects every seeded UI/UX defect fixture', () => {
  const results = runEvals();
  assert.equal(results.length, 10);
  assert.ok(results.every((r) => r.status === 'detected'));
});
