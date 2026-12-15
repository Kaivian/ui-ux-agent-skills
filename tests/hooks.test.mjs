import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { evaluateHookPayload } from '../scripts/hooks/ui-ux-guard.mjs';
import { buildAgentAdapters } from '../scripts/lib/adapters.mjs';

const ROOT = fileURLToPath(new URL('../', import.meta.url));
const HOOK_CLI = path.join(ROOT, 'scripts/hooks/ui-ux-guard.mjs');

test('ui-ux-guard hook emits non-blocking Antigravity PreToolUse advisory on frontend issues', async () => {
  const res = await evaluateHookPayload({
    hookEventName: 'PreToolUse',
    toolCall: {
      name: 'write_file',
      args: {
        Path: 'src/Card.tsx',
        Content: '<div onClick={() => open()}>Click me</div><img src="x.png">',
      },
    },
  });
  assert.equal(res.decision, 'allow');
  assert.match(res.reason, /no-clickable-div/);
  assert.match(res.reason, /img-require-alt/);

  const nonFrontend = await evaluateHookPayload({
    hookEventName: 'PreToolUse',
    toolCall: { name: 'write_file', args: { Path: 'README.md', Content: 'plain docs' } },
  });
  assert.deepEqual(nonFrontend, { decision: 'allow' });
});

test('ui-ux-guard hook CLI handles Claude Code PostToolUse and malformed stdin gracefully', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'uiux-hook-'));
  try {
    const cssFile = path.join(dir, 'app.css');
    fs.writeFileSync(cssFile, '.btn:focus { outline: none; }');
    const run = spawnSync(process.execPath, [HOOK_CLI], {
      input: JSON.stringify({
        hook_event_name: 'PostToolUse',
        tool_input: { file_path: cssFile },
      }),
      encoding: 'utf8',
    });
    assert.equal(run.status, 0);
    const out = JSON.parse(run.stdout);
    assert.equal(out.hookSpecificOutput.hookEventName, 'PostToolUse');
    assert.match(out.hookSpecificOutput.additionalContext, /no-outline-suppression/);

    const badStdin = spawnSync(process.execPath, [HOOK_CLI], {
      input: 'not-json',
      encoding: 'utf8',
    });
    assert.equal(badStdin.status, 0);
    assert.deepEqual(JSON.parse(badStdin.stdout), {});
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('buildAgentAdapters generates Gemini TOML, Copilot prompt/agent, and Windsurf workflow parity', () => {
  const adapters = buildAgentAdapters(ROOT);
  assert.equal(adapters.geminiCommands.length, 12);
  assert.equal(adapters.copilotPrompts.length, 12);
  assert.equal(adapters.copilotAgents.length, 4);
  assert.equal(adapters.windsurfWorkflows.length, 12);
  const toml = adapters.geminiCommands.find((c) => c.relDest.endsWith('ai-ux.toml')).content.toString('utf8');
  assert.match(toml, /^description = /);
  assert.match(toml, /prompt = """/);
});
