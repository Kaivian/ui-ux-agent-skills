#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const FRONTEND_EXTS = new Set(['.html', '.htm', '.jsx', '.tsx', '.vue', '.svelte', '.astro', '.css', '.scss', '.less']);

async function loadLintFile() {
  const linterUrl = new URL('../../skills/a11y-wcag-audit/scripts/static-a11y-lint.mjs', import.meta.url);
  if (!fs.existsSync(linterUrl)) return null;
  const mod = await import(linterUrl.href);
  return mod.lintFile;
}

function isFrontendPath(filePath) {
  return Boolean(filePath) && FRONTEND_EXTS.has(path.extname(String(filePath)).toLowerCase());
}

function summarizeFindings(findings) {
  const top = findings.slice(0, 5).map((f) => `${f.severity.toUpperCase()} [${f.rule}] L${f.line}: ${f.message}`);
  const extra = findings.length > 5 ? ` (+${findings.length - 5} more)` : '';
  return `UI/UX Guard advisory: ${top.join('; ')}${extra}`;
}

export async function evaluateHookPayload(payload) {
  if (!payload || typeof payload !== 'object') return {};

  const lintFile = await loadLintFile();

  // Google Antigravity native hook contract (camelCase keys)
  if (typeof payload.hookEventName === 'string') {
    if (payload.hookEventName === 'PreToolUse') {
      const args = payload.toolCall?.args || {};
      const targetPath = args.Path || args.path || '';
      if (!isFrontendPath(targetPath) || !lintFile) {
        return { decision: 'allow' };
      }

      let sample = '';
      if (typeof args.Content === 'string') {
        sample = args.Content;
      } else if (typeof args.Replacement === 'string') {
        sample = args.Replacement;
      } else if (Array.isArray(args.Edits)) {
        sample = args.Edits.map((e) => e.Replacement || '').join('\n');
      }

      if (!sample.trim()) return { decision: 'allow' };
      const findings = lintFile(targetPath, sample);
      if (!findings.length) return { decision: 'allow' };
      return {
        decision: 'allow',
        reason: summarizeFindings(findings),
      };
    }
    if (payload.hookEventName === 'PostInvocation' || payload.hookEventName === 'PreInvocation') {
      return { injectSteps: [], terminationBehavior: '' };
    }
    return {};
  }

  // Claude Code hook contract (snake_case keys)
  if (typeof payload.hook_event_name === 'string') {
    if (payload.hook_event_name === 'PostToolUse') {
      const toolInput = payload.tool_input || {};
      const targetPath = toolInput.file_path || toolInput.path || '';
      if (!isFrontendPath(targetPath) || !fs.existsSync(targetPath) || !lintFile) {
        return {};
      }
      const findings = lintFile(targetPath);
      if (!findings.length) return {};
      return {
        hookSpecificOutput: {
          hookEventName: 'PostToolUse',
          additionalContext: summarizeFindings(findings),
        },
      };
    }
    return {};
  }

  return {};
}

function readStdin() {
  return new Promise((resolve) => {
    let raw = '';
    process.stdin.setEncoding('utf8');
    process.stdin.on('data', (chunk) => { raw += chunk; });
    process.stdin.on('end', () => resolve(raw));
    process.stdin.on('error', () => resolve(''));
  });
}

async function main() {
  try {
    const raw = await readStdin();
    const payload = raw.trim() ? JSON.parse(raw) : {};
    const out = await evaluateHookPayload(payload);
    process.stdout.write(`${JSON.stringify(out)}\n`);
  } catch {
    process.stdout.write('{}\n');
  }
}

if (
  process.argv[1] &&
  fs.existsSync(process.argv[1]) &&
  pathToFileURL(fs.realpathSync(process.argv[1])).href === import.meta.url
) {
  main();
}
