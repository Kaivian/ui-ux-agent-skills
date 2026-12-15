import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export function getRepoRoot(importMetaUrl = import.meta.url) {
  let dir = path.dirname(fileURLToPath(importMetaUrl));
  while (true) {
    if (
      fs.existsSync(path.join(dir, 'package.json')) &&
      fs.existsSync(path.join(dir, 'plugin.json'))
    ) {
      return dir;
    }
    const parent = path.dirname(dir);
    if (parent === dir) break;
    dir = parent;
  }
  return path.resolve(
    path.dirname(fileURLToPath(import.meta.url)),
    '..',
    '..',
  );
}

export function readJson(filePath) {
  const raw = fs.readFileSync(filePath, 'utf8');
  return JSON.parse(raw);
}

export function listSubdirs(dirPath) {
  if (!fs.existsSync(dirPath)) return [];
  return fs
    .readdirSync(dirPath, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort((a, b) => a.localeCompare(b));
}

export function listFiles(dirPath, ext) {
  if (!fs.existsSync(dirPath)) return [];
  return fs
    .readdirSync(dirPath, { withFileTypes: true })
    .filter((entry) => entry.isFile() && (!ext || entry.name.endsWith(ext)))
    .map((entry) => entry.name)
    .sort((a, b) => a.localeCompare(b));
}

function splitInlineArray(inner) {
  const items = [];
  let current = '';
  let quote = null;
  for (let i = 0; i < inner.length; i += 1) {
    const ch = inner[i];
    if (quote) {
      if (ch === '\\' && quote === '"' && i + 1 < inner.length) {
        current += ch + inner[i + 1];
        i += 1;
        continue;
      }
      if (ch === quote) {
        if (quote === "'" && inner[i + 1] === "'") {
          current += "''";
          i += 1;
          continue;
        }
        quote = null;
      }
      current += ch;
    } else if (ch === '"' || ch === "'") {
      quote = ch;
      current += ch;
    } else if (ch === ',') {
      if (current.trim()) items.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  if (current.trim()) items.push(current.trim());
  return items;
}

function parseScalar(rawValue) {
  const trimmed = rawValue.trim();
  if (trimmed === 'true') return true;
  if (trimmed === 'false') return false;
  if (trimmed === 'null' || trimmed === '~') return null;
  if (/^-?\d+(\.\d+)?$/.test(trimmed)) return Number(trimmed);
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1);
  }
  if (trimmed.startsWith('[') && trimmed.endsWith(']')) {
    const inner = trimmed.slice(1, -1).trim();
    if (!inner) return [];
    return splitInlineArray(inner).map((item) => parseScalar(item));
  }
  return trimmed;
}

/**
 * Lightweight zero-dependency YAML frontmatter parser for SKILL.md, .mdc, agents, and commands.
 * Supports scalars, block folded strings (>-, |), arrays (- item), and nested key-value maps.
 */
export function parseFrontmatter(markdown) {
  const normalized = markdown.replace(/\r\n/g, '\n');
  if (!normalized.startsWith('---\n')) {
    return { hasFrontmatter: false, data: {}, body: normalized };
  }

  const endMarkerIndex = normalized.indexOf('\n---\n', 4);
  const eofMarkerIndex = normalized.endsWith('\n---')
    ? normalized.length - 4
    : -1;
  const closeIdx = endMarkerIndex !== -1 ? endMarkerIndex : eofMarkerIndex;

  if (closeIdx === -1) {
    return { hasFrontmatter: false, data: {}, body: normalized };
  }

  const rawYaml = normalized.slice(4, closeIdx);
  const body = normalized.slice(closeIdx + 5).replace(/^\n+/, '');
  const lines = rawYaml.split('\n');

  const root = {};
  const stack = [{ indent: -1, container: root, type: 'map', key: null }];

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    if (!line.trim() || line.trim().startsWith('#')) continue;

    const indent = line.length - line.trimStart().length;
    const trimmed = line.trim();

    while (stack.length > 1 && indent <= stack[stack.length - 1].indent) {
      stack.pop();
    }
    const parent = stack[stack.length - 1];

    if (trimmed.startsWith('- ')) {
      const itemText = trimmed.slice(2).trim();
      const targetArray = parent.container;
      if (Array.isArray(targetArray)) {
        targetArray.push(parseScalar(itemText));
      } else if (parent.key && Array.isArray(parent.container[parent.key])) {
        parent.container[parent.key].push(parseScalar(itemText));
      }
      continue;
    }

    const colonIndex = trimmed.indexOf(':');
    if (colonIndex === -1) continue;

    const key = trimmed.slice(0, colonIndex).trim();
    const rest = trimmed.slice(colonIndex + 1).trim();

    if (rest === '>-' || rest === '|' || rest === '>' || rest === '|-') {
      const isLiteral = rest.startsWith('|');
      const blockLines = [];
      let blockIndent = null;
      let j = i + 1;
      while (j < lines.length) {
        const next = lines[j];
        const nextIndent = next.length - next.trimStart().length;
        if (next.trim() && nextIndent <= indent) break;
        if (next.trim() && blockIndent === null) blockIndent = nextIndent;
        if (!next.trim()) {
          blockLines.push('');
        } else {
          blockLines.push(next.slice(Math.min(nextIndent, blockIndent ?? nextIndent)));
        }
        j += 1;
      }
      while (blockLines.length && blockLines[blockLines.length - 1] === '') {
        blockLines.pop();
      }
      i = j - 1;
      if (isLiteral) {
        const joined = blockLines.join('\n');
        parent.container[key] = rest === '|' && joined ? `${joined}\n` : joined;
      } else {
        parent.container[key] = blockLines.map((lineText) => lineText.trim()).filter(Boolean).join(' ');
      }
      continue;
    }

    if (rest === '') {
      // Peek ahead to determine whether nested value is an array or map
      let nextNonEmpty = '';
      let nextIndent = indent + 2;
      for (let j = i + 1; j < lines.length; j += 1) {
        if (lines[j].trim() && !lines[j].trim().startsWith('#')) {
          nextNonEmpty = lines[j].trim();
          nextIndent = lines[j].length - lines[j].trimStart().length;
          break;
        }
      }
      if (nextNonEmpty.startsWith('- ') && nextIndent > indent) {
        const arr = [];
        parent.container[key] = arr;
        stack.push({ indent, container: arr, type: 'array', key });
      } else {
        const nested = {};
        parent.container[key] = nested;
        stack.push({ indent, container: nested, type: 'map', key });
      }
      continue;
    }

    parent.container[key] = parseScalar(rest);
  }

  return { hasFrontmatter: true, data: root, body };
}
