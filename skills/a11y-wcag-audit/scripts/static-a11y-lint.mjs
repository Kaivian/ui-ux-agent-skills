#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const MARKUP_EXTS = new Set(['.html', '.htm', '.jsx', '.tsx', '.vue', '.svelte', '.astro']);
const STYLE_EXTS = new Set(['.css', '.scss', '.less']);
const IGNORE_DIRS = new Set(['.git', 'node_modules', 'dist', 'site-dist', 'build', '.next', '.nuxt', '.tmp']);
const EMOJI_RE = /[\p{Emoji_Presentation}\uFE0F\u20E3]/u;

function isDisabled(lines, index, ruleId) {
  const prev = index > 0 ? lines[index - 1] : '';
  const cur = lines[index] || '';
  return (
    prev.includes(`uiux-disable-next-line ${ruleId}`) ||
    prev.includes('uiux-disable-next-line all') ||
    cur.includes(`uiux-disable-line ${ruleId}`)
  );
}

function lineNumberAt(text, offset) {
  let line = 1;
  for (let i = 0; i < offset; i += 1) {
    if (text.charCodeAt(i) === 10) line += 1;
  }
  return line;
}

function lintMarkup(filePath, text) {
  const findings = [];
  const lines = text.split(/\r?\n/);

  lines.forEach((line, idx) => {
    if (EMOJI_RE.test(line) && !isDisabled(lines, idx, 'no-ui-emoji')) {
      findings.push({
        file: filePath,
        line: idx + 1,
        severity: 'error',
        rule: 'no-ui-emoji',
        message: 'Avoid emoji in UI copy or markup; use SVG geometry or plain text.',
      });
    }
  });

  // Strip HTML/JSX comments for tag scanning while preserving newline offsets
  const cleaned = text
    .replace(/<!--[\s\S]*?-->/g, (m) => m.replace(/[^\n]/g, ' '))
    .replace(/\{\/\*[\s\S]*?\*\/\}/g, (m) => m.replace(/[^\n]/g, ' '));

  for (const match of cleaned.matchAll(/<(div|span)\b([^>]*)>/gi)) {
    const attrs = match[2];
    if (!/\b(?:onClick|onclick|@click|v-on:click)\s*=/.test(attrs)) continue;
    const hasRole = /\brole\s*=/.test(attrs);
    const hasTabIndex = /\btabIndex\s*=|\btabindex\s*=/.test(attrs);
    const line = lineNumberAt(text, match.index);
    if ((!hasRole || !hasTabIndex) && !isDisabled(lines, line - 1, 'no-clickable-div')) {
      findings.push({
        file: filePath,
        line,
        severity: 'error',
        rule: 'no-clickable-div',
        message: `Interactive <${match[1].toLowerCase()}> should be a native <button type="button"> or <a href="..."> element.`,
      });
    }
  }

  for (const match of cleaned.matchAll(/<img\b([^>]*)>/gi)) {
    const attrs = match[1];
    if (/\balt\s*=/.test(attrs) || attrs.includes('{...')) continue;
    const line = lineNumberAt(text, match.index);
    if (!isDisabled(lines, line - 1, 'img-require-alt')) {
      findings.push({
        file: filePath,
        line,
        severity: 'error',
        rule: 'img-require-alt',
        message: '<img> elements require an alt attribute (use alt="" when decorative).',
      });
    }
  }

  for (const match of cleaned.matchAll(/<button\b([^>]*)>/gi)) {
    const attrs = match[1];
    if (/\btype\s*=/.test(attrs) || attrs.includes('{...')) continue;
    const line = lineNumberAt(text, match.index);
    if (!isDisabled(lines, line - 1, 'button-require-type')) {
      findings.push({
        file: filePath,
        line,
        severity: 'warning',
        rule: 'button-require-type',
        message: '<button> should specify type="button" or type="submit" explicitly.',
      });
    }
  }

  let prevHeading = 0;
  for (const match of cleaned.matchAll(/<h([1-6])\b[^>]*>/gi)) {
    const level = Number(match[1]);
    const line = lineNumberAt(text, match.index);
    if (prevHeading > 0 && level > prevHeading + 1 && !isDisabled(lines, line - 1, 'heading-order')) {
      findings.push({
        file: filePath,
        line,
        severity: 'warning',
        rule: 'heading-order',
        message: `Skipped heading level <h${level}> directly after <h${prevHeading}>.`,
      });
    }
    prevHeading = level;
  }

  return findings;
}

function lintStyle(filePath, text) {
  const findings = [];
  const lines = text.split(/\r?\n/);
  const isTokenFile = /(?:token|theme|palette|variables)/i.test(path.basename(filePath));

  let braceDepth = 0;
  let tokenScopeDepth = null;

  lines.forEach((rawLine, idx) => {
    const line = rawLine.replace(/\/\*[\s\S]*?\*\//g, '');

    if (EMOJI_RE.test(rawLine) && !isDisabled(lines, idx, 'no-ui-emoji')) {
      findings.push({
        file: filePath,
        line: idx + 1,
        severity: 'error',
        rule: 'no-ui-emoji',
        message: 'Avoid emoji characters in CSS content or rules.',
      });
    }

    if (tokenScopeDepth === null && /(?::root\b|@theme\b|\[data-theme=)/i.test(line) && line.includes('{')) {
      tokenScopeDepth = braceDepth;
    }

    const inTokenBlock = isTokenFile || tokenScopeDepth !== null;
    if (!inTokenBlock && /#[0-9a-fA-F]{3,8}\b/.test(line) && !isDisabled(lines, idx, 'no-hardcoded-hex')) {
      findings.push({
        file: filePath,
        line: idx + 1,
        severity: 'warning',
        rule: 'no-hardcoded-hex',
        message: 'Hardcoded hex literal outside token block; bind to a semantic CSS custom property.',
      });
    }

    if (/\boutline\s*:\s*(?:none|0)\b/i.test(line) && !isDisabled(lines, idx, 'no-outline-suppression')) {
      findings.push({
        file: filePath,
        line: idx + 1,
        severity: 'error',
        rule: 'no-outline-suppression',
        message: 'Never suppress focus outlines without an explicit replacement focus ring.',
      });
    }

    if (/\b100vh\b/i.test(line) && !isDisabled(lines, idx, 'prefer-dvh-over-vh')) {
      findings.push({
        file: filePath,
        line: idx + 1,
        severity: 'warning',
        rule: 'prefer-dvh-over-vh',
        message: 'Avoid raw 100vh; use 100dvh (app shells) or 100svh (heroes) so mobile toolbars do not clip UI.',
      });
    }

    if (/\btransition(?:-property)?\s*:\s*all\b/i.test(line) && !isDisabled(lines, idx, 'no-transition-all')) {
      findings.push({
        file: filePath,
        line: idx + 1,
        severity: 'warning',
        rule: 'no-transition-all',
        message: 'Avoid transition: all; transition specific compositor properties (opacity, transform).',
      });
    }

    for (const ch of line) {
      if (ch === '{') braceDepth += 1;
      else if (ch === '}') braceDepth = Math.max(0, braceDepth - 1);
    }
    if (tokenScopeDepth !== null && braceDepth <= tokenScopeDepth) {
      tokenScopeDepth = null;
    }
  });

  return findings;
}

export function lintFile(filePath, content = fs.readFileSync(filePath, 'utf8')) {
  const ext = path.extname(filePath).toLowerCase();
  if (MARKUP_EXTS.has(ext)) {
    const styleFindings = [];
    for (const styleBlock of content.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)) {
      const startLine = lineNumberAt(content, styleBlock.index) - 1;
      for (const f of lintStyle(filePath, styleBlock[1])) {
        styleFindings.push({ ...f, line: f.line + startLine });
      }
    }
    return [...lintMarkup(filePath, content), ...styleFindings];
  }
  if (STYLE_EXTS.has(ext)) {
    return lintStyle(filePath, content);
  }
  return [];
}

export function lintDirectory(targetPath) {
  const abs = path.resolve(targetPath);
  if (!fs.existsSync(abs)) {
    throw new Error(`Path does not exist: ${targetPath}`);
  }
  const files = [];
  function walk(entryPath) {
    const stat = fs.statSync(entryPath);
    if (stat.isFile()) {
      const ext = path.extname(entryPath).toLowerCase();
      if (MARKUP_EXTS.has(ext) || STYLE_EXTS.has(ext)) files.push(entryPath);
      return;
    }
    if (stat.isDirectory()) {
      for (const child of fs.readdirSync(entryPath, { withFileTypes: true })) {
        if (IGNORE_DIRS.has(child.name)) continue;
        walk(path.join(entryPath, child.name));
      }
    }
  }
  walk(abs);
  const findings = files.flatMap((file) => lintFile(file));
  return {
    scannedFiles: files.length,
    errors: findings.filter((f) => f.severity === 'error').length,
    warnings: findings.filter((f) => f.severity === 'warning').length,
    findings,
  };
}

function runCli(argv) {
  const args = argv.slice(2);
  let target = '.';
  let jsonOut = false;
  let strict = false;

  for (const arg of args) {
    if (arg === '--json') jsonOut = true;
    else if (arg === '--strict') strict = true;
    else if (arg === '--help' || arg === '-h') {
      console.log('Usage: static-a11y-lint.mjs [path] [--json] [--strict]');
      return;
    } else if (!arg.startsWith('-')) {
      target = arg;
    } else {
      throw new Error(`Unknown option: ${arg}`);
    }
  }

  const report = lintDirectory(target);
  if (jsonOut) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    for (const f of report.findings) {
      const rel = path.relative(process.cwd(), f.file) || f.file;
      console.log(`${f.severity.toUpperCase()}  ${rel}:${f.line} [${f.rule}] ${f.message}`);
    }
    console.log(`\nScanned ${report.scannedFiles} file(s): ${report.errors} error(s), ${report.warnings} warning(s).`);
  }
  if (report.errors > 0 || (strict && report.warnings > 0)) {
    process.exitCode = 1;
  }
}

if (
  process.argv[1] &&
  fs.existsSync(process.argv[1]) &&
  pathToFileURL(fs.realpathSync(process.argv[1])).href === import.meta.url
) {
  try {
    runCli(process.argv);
  } catch (err) {
    console.error(`Error: ${err.message}`);
    process.exit(1);
  }
}
