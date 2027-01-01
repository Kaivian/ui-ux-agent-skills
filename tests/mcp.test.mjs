import assert from 'node:assert/strict';
import path from 'node:path';
import test from 'node:test';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { handleJsonRpcMessage } from '../bin/mcp.mjs';

const ROOT = fileURLToPath(new URL('../', import.meta.url));
const MCP_BIN = path.join(ROOT, 'bin/mcp.mjs');

test('MCP server handles initialize, tools/list, all 5 tools, resources, and path traversal guard', async () => {
  const init = await handleJsonRpcMessage({ jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2024-11-05' } }, ROOT);
  assert.equal(init.result.serverInfo.name, 'ui-ux-agent-skills');

  const notif = await handleJsonRpcMessage({ jsonrpc: '2.0', method: 'notifications/initialized' }, ROOT);
  assert.equal(notif, null);

  const toolsList = await handleJsonRpcMessage({ jsonrpc: '2.0', id: 2, method: 'tools/list' }, ROOT);
  assert.equal(toolsList.result.tools.length, 5);
  for (const tool of toolsList.result.tools) {
    assert.equal(tool.annotations?.readOnlyHint, true, `${tool.name} missing readOnlyHint: true`);
    assert.equal(tool.annotations?.destructiveHint, false, `${tool.name} missing destructiveHint: false`);
    assert.equal(tool.annotations?.idempotentHint, true, `${tool.name} missing idempotentHint: true`);
    assert.equal(tool.annotations?.openWorldHint, false, `${tool.name} missing openWorldHint: false`);
  }

  const listed = await handleJsonRpcMessage({
    jsonrpc: '2.0',
    id: 3,
    method: 'tools/call',
    params: { name: 'uiux_list_skills', arguments: { category: 'accessibility' } },
  }, ROOT);
  const parsedList = JSON.parse(listed.result.content[0].text);
  assert.equal(parsedList.skills[0].name, 'a11y-wcag-audit');

  const readRef = await handleJsonRpcMessage({
    jsonrpc: '2.0',
    id: 4,
    method: 'tools/call',
    params: { name: 'uiux_get_skill', arguments: { skill: 'ui-design-system', reference: 'tokens-and-scales.md' } },
  }, ROOT);
  assert.match(readRef.result.content[0].text, /Semantic colors/);

  const traversal = await handleJsonRpcMessage({
    jsonrpc: '2.0',
    id: 5,
    method: 'tools/call',
    params: { name: 'uiux_get_skill', arguments: { skill: 'ui-design-system', reference: '../../package.json' } },
  }, ROOT);
  assert.equal(traversal.result.isError, true);

  const linted = await handleJsonRpcMessage({
    jsonrpc: '2.0',
    id: 6,
    method: 'tools/call',
    params: { name: 'uiux_lint_ui', arguments: { content: '<div onClick="x()">Hi</div>', filename: 'Card.tsx' } },
  }, ROOT);
  assert.equal(JSON.parse(linted.result.content[0].text).errors, 1);

  const contrast = await handleJsonRpcMessage({
    jsonrpc: '2.0',
    id: 7,
    method: 'tools/call',
    params: { name: 'uiux_check_contrast', arguments: { css: ':root { --bg-canvas: #ffffff; --fg-primary: #111827; }' } },
  }, ROOT);
  assert.equal(JSON.parse(contrast.result.content[0].text).passed, true);

  const generated = await handleJsonRpcMessage({
    jsonrpc: '2.0',
    id: 8,
    method: 'tools/call',
    params: { name: 'uiux_generate_tokens', arguments: { brandHue: 210, format: 'dtcg' } },
  }, ROOT);
  assert.equal(JSON.parse(generated.result.content[0].text).color.light['bg-canvas'].$type, 'color');

  const resList = await handleJsonRpcMessage({ jsonrpc: '2.0', id: 9, method: 'resources/list' }, ROOT);
  assert.ok(resList.result.resources.some((r) => r.uri === 'uiux://skills/ui-design-system'));

  const resRead = await handleJsonRpcMessage({ jsonrpc: '2.0', id: 10, method: 'resources/read', params: { uri: 'uiux://skills/ui-design-system' } }, ROOT);
  assert.match(resRead.result.contents[0].text, /UI Design System/);
});

test('MCP stdio subprocess speaks line-delimited JSON-RPC 2.0 cleanly', async () => {
  const child = spawn(process.execPath, [MCP_BIN], { stdio: ['pipe', 'pipe', 'pipe'] });
  const lines = [];
  let buf = '';

  const done = new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('MCP subprocess timed out')), 5000);
    child.stdout.setEncoding('utf8');
    child.stdout.on('data', (chunk) => {
      buf += chunk;
      const parts = buf.split(/\r?\n/);
      buf = parts.pop() ?? '';
      for (const line of parts) {
        if (line.trim()) lines.push(JSON.parse(line));
      }
      if (lines.length >= 2) {
        clearTimeout(timer);
        resolve();
      }
    });
    child.on('error', reject);
  });

  child.stdin.write(`${JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'initialize' })}\r\n`);
  child.stdin.write(`${JSON.stringify({ jsonrpc: '2.0', method: 'notifications/initialized' })}\n`);
  child.stdin.write(`${JSON.stringify({ jsonrpc: '2.0', id: 2, method: 'ping' })}\n`);
  await done;
  child.kill();

  assert.equal(lines.length, 2);
  assert.equal(lines[0].id, 1);
  assert.equal(lines[1].id, 2);
  assert.deepEqual(lines[1].result, {});
});
