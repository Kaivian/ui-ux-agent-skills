#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import {
  getRepoRoot,
  listFiles,
  listSubdirs,
  parseFrontmatter,
  readJson,
} from '../scripts/lib/frontmatter.mjs';

const SLUG_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;

async function loadOptionalModule(relUrl) {
  const url = new URL(relUrl, import.meta.url);
  if (!fs.existsSync(url)) return null;
  return import(url.href);
}

function readPluginVersion(repoRoot) {
  for (const manifest of ['package.json', 'plugin.json', '.claude-plugin/plugin.json']) {
    const p = path.join(repoRoot, manifest);
    if (fs.existsSync(p)) {
      try {
        const data = readJson(p);
        if (data.version) return String(data.version);
      } catch { /* fallback to next manifest */ }
    }
  }
  return '2.2.2';
}

function loadSkillsCatalog(repoRoot) {
  const skillsDir = path.join(repoRoot, 'skills');
  return listSubdirs(skillsDir).map((slug) => {
    const raw = fs.readFileSync(path.join(skillsDir, slug, 'SKILL.md'), 'utf8');
    const { data } = parseFrontmatter(raw);
    const refsDir = path.join(skillsDir, slug, 'references');
    const references = listFiles(refsDir, '.md');
    return {
      name: data.name || slug,
      displayName: data.metadata?.['display-name'] || data.name || slug,
      summary: data.metadata?.summary || data.description || '',
      description: data.description || '',
      category: data.metadata?.category || 'ui-ux',
      tags: String(data.metadata?.tags ?? '').split(',').map((t) => t.trim()).filter(Boolean),
      trigger: `/${data.name || slug}`,
      references,
    };
  });
}

const TOOLS = [
  {
    name: 'uiux_list_skills',
    description: 'List bundled UI/UX agent skills, categories, triggers, and available reference guides.',
    annotations: {
      title: 'List UI/UX Skills',
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    inputSchema: {
      type: 'object',
      properties: {
        category: { type: 'string', description: 'Optional category filter (e.g., design-system, accessibility, forms).' },
        query: { type: 'string', description: 'Optional keyword filter matching name, description, or tags.' },
      },
    },
  },
  {
    name: 'uiux_get_skill',
    description: 'Read a skill SKILL.md or one of its reference markdown guides by slug.',
    annotations: {
      title: 'Get UI/UX Skill Guide',
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    inputSchema: {
      type: 'object',
      required: ['skill'],
      properties: {
        skill: { type: 'string', description: 'Skill slug (kebab-case, e.g., ui-design-system).' },
        reference: { type: 'string', description: 'Optional filename under references/ (e.g., tokens-and-scales.md).' },
      },
    },
  },
  {
    name: 'uiux_lint_ui',
    description: 'Run static accessibility, semantic HTML, and CSS token hygiene checks on a file/directory or inline snippet.',
    annotations: {
      title: 'Lint UI Accessibility & CSS',
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    inputSchema: {
      type: 'object',
      properties: {
        path: { type: 'string', description: 'Workspace file or directory path to scan.' },
        content: { type: 'string', description: 'Inline HTML/JSX/CSS source text to lint when path is omitted.' },
        filename: { type: 'string', description: 'Filename hint (e.g., Card.tsx or style.css) for inline content.' },
      },
    },
  },
  {
    name: 'uiux_check_contrast',
    description: 'Evaluate WCAG 2.2 AA and APCA Lc color contrast for light and dark CSS custom property tokens.',
    annotations: {
      title: 'Check WCAG & APCA Contrast',
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    inputSchema: {
      type: 'object',
      properties: {
        path: { type: 'string', description: 'Path to CSS token file.' },
        css: { type: 'string', description: 'Inline CSS text containing custom properties.' },
        pairs: {
          type: 'array',
          items: { type: 'string' },
          description: 'Optional custom pairs in "--fg:--bg:4.5" format.',
        },
      },
    },
  },
  {
    name: 'uiux_generate_tokens',
    description: 'Generate WCAG AA/AAA verified OKLCH light/dark semantic tokens for CSS, Tailwind v4, and W3C DTCG JSON.',
    annotations: {
      title: 'Generate OKLCH Design Tokens',
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    inputSchema: {
      type: 'object',
      properties: {
        brandHue: { type: 'number', description: 'OKLCH hue angle (0-360, default 225).' },
        neutralHue: { type: 'number', description: 'Neutral tint hue angle (0-360, default 225).' },
        brandChroma: { type: 'number', description: 'Chroma intensity (0.02-0.28, default 0.16).' },
        format: { type: 'string', enum: ['css', 'tailwind', 'dtcg', 'all'], description: 'Output format (default all).' },
      },
    },
  },
];

function toolSuccess(payload) {
  const text = typeof payload === 'string' ? payload : JSON.stringify(payload, null, 2);
  return { content: [{ type: 'text', text }] };
}

function toolError(message) {
  return { content: [{ type: 'text', text: String(message) }], isError: true };
}

async function invokeTool(name, args = {}, repoRoot) {
  switch (name) {
    case 'uiux_list_skills': {
      let skills = loadSkillsCatalog(repoRoot);
      if (args.category) {
        const cat = String(args.category).trim().toLowerCase();
        skills = skills.filter((s) => s.category.toLowerCase() === cat);
      }
      if (args.query) {
        const q = String(args.query).trim().toLowerCase();
        skills = skills.filter((s) =>
          [s.name, s.displayName, s.description, s.summary, ...s.tags].join(' ').toLowerCase().includes(q),
        );
      }
      return toolSuccess({ count: skills.length, skills });
    }

    case 'uiux_get_skill': {
      const slug = String(args.skill || '').trim();
      if (!SLUG_RE.test(slug)) {
        return toolError(`Invalid skill slug "${slug}". Expected lowercase kebab-case.`);
      }
      const skillRoot = path.resolve(repoRoot, 'skills', slug);
      if (!fs.existsSync(skillRoot)) {
        return toolError(`Unknown skill "${slug}".`);
      }
      if (args.reference) {
        const refsRoot = path.resolve(skillRoot, 'references');
        const refName = String(args.reference).replace(/^references[\\/]/, '');
        const resolved = path.resolve(refsRoot, refName);
        if (!resolved.startsWith(`${refsRoot}${path.sep}`) || !resolved.endsWith('.md')) {
          return toolError(`Invalid reference path "${args.reference}".`);
        }
        if (!fs.existsSync(resolved)) {
          return toolError(`Reference not found: ${args.reference}`);
        }
        return toolSuccess(fs.readFileSync(resolved, 'utf8'));
      }
      return toolSuccess(fs.readFileSync(path.join(skillRoot, 'SKILL.md'), 'utf8'));
    }

    case 'uiux_lint_ui': {
      const mod = await loadOptionalModule('../skills/a11y-wcag-audit/scripts/static-a11y-lint.mjs');
      if (!mod) return toolError('static-a11y-lint.mjs is not installed in this plugin bundle.');
      if (typeof args.content === 'string') {
        const filename = String(args.filename || 'snippet.tsx');
        const findings = mod.lintFile(filename, args.content);
        return toolSuccess({
          scannedFiles: 1,
          errors: findings.filter((f) => f.severity === 'error').length,
          warnings: findings.filter((f) => f.severity === 'warning').length,
          findings,
        });
      }
      if (args.path) {
        return toolSuccess(mod.lintDirectory(String(args.path)));
      }
      return toolError('Provide either "path" or "content" to lint.');
    }

    case 'uiux_check_contrast': {
      const mod = await loadOptionalModule('../skills/ui-design-system/scripts/check-contrast.mjs');
      if (!mod) return toolError('check-contrast.mjs is not installed in this plugin bundle.');
      let cssText = '';
      if (typeof args.css === 'string') {
        cssText = args.css;
      } else if (args.path) {
        const abs = path.resolve(String(args.path));
        if (!fs.existsSync(abs)) return toolError(`CSS file not found: ${args.path}`);
        cssText = fs.readFileSync(abs, 'utf8');
      } else {
        return toolError('Provide either "path" or "css" to check contrast.');
      }
      const customPairs = Array.isArray(args.pairs)
        ? args.pairs.map((spec) => {
            const parts = String(spec).split(':');
            if (parts.length < 2 || parts.length > 3) {
              throw new Error(`Invalid pair "${spec}". Expected fg:bg or fg:bg:minRatio`);
            }
            const fg = parts[0].startsWith('--') ? parts[0] : `--${parts[0]}`;
            const bg = parts[1].startsWith('--') ? parts[1] : `--${parts[1]}`;
            const min = parts[2] ? Number(parts[2]) : 4.5;
            return [fg, bg, min, `${fg} on ${bg}`];
          })
        : [];
      const results = mod.analyzeCssTokens(cssText, customPairs);
      const all = [...results.light, ...results.dark];
      const passed = all.length > 0 && all.every((item) => item.pass);
      return toolSuccess({ passed, checked: all.length, results });
    }

    case 'uiux_generate_tokens': {
      const mod = await loadOptionalModule('../skills/ui-design-system/scripts/generate-tokens.mjs');
      if (!mod) return toolError('generate-tokens.mjs is not installed in this plugin bundle.');
      const pack = mod.generateTokenPack({
        brandHue: args.brandHue ?? 225,
        neutralHue: args.neutralHue ?? 225,
        brandChroma: args.brandChroma ?? 0.16,
        format: args.format || 'all',
      });
      return toolSuccess(pack.output);
    }

    default:
      return toolError(`Unknown tool "${name}".`);
  }
}

export async function handleJsonRpcMessage(msg, repoRoot = getRepoRoot(import.meta.url)) {
  if (!msg || typeof msg !== 'object') {
    return { jsonrpc: '2.0', id: null, error: { code: -32600, message: 'Invalid Request' } };
  }

  const hasId = Object.prototype.hasOwnProperty.call(msg, 'id') && msg.id !== undefined;
  const { id, method, params = {} } = msg;

  if (!hasId) return null;

  try {
    switch (method) {
      case 'initialize':
        return {
          jsonrpc: '2.0',
          id,
          result: {
            protocolVersion: params.protocolVersion || '2024-11-05',
            capabilities: { tools: {}, resources: {} },
            serverInfo: {
              name: 'ui-ux-agent-skills',
              version: readPluginVersion(repoRoot),
            },
          },
        };

      case 'ping':
        return { jsonrpc: '2.0', id, result: {} };

      case 'tools/list':
        return { jsonrpc: '2.0', id, result: { tools: TOOLS } };

      case 'tools/call': {
        const result = await invokeTool(params.name, params.arguments || {}, repoRoot);
        return { jsonrpc: '2.0', id, result };
      }

      case 'resources/list': {
        const skills = loadSkillsCatalog(repoRoot);
        const resources = [
          {
            uri: 'uiux://skills-index',
            name: 'UI/UX Skills Catalog Index',
            mimeType: 'application/json',
          },
          ...skills.map((s) => ({
            uri: `uiux://skills/${s.name}`,
            name: `${s.displayName} (${s.name})`,
            mimeType: 'text/markdown',
          })),
        ];
        return { jsonrpc: '2.0', id, result: { resources } };
      }

      case 'resources/read': {
        const uri = String(params.uri || '');
        if (uri === 'uiux://skills-index') {
          const text = JSON.stringify(loadSkillsCatalog(repoRoot), null, 2);
          return {
            jsonrpc: '2.0',
            id,
            result: { contents: [{ uri, mimeType: 'application/json', text }] },
          };
        }
        if (uri.startsWith('uiux://skills/')) {
          const slug = uri.slice('uiux://skills/'.length);
          if (!SLUG_RE.test(slug)) {
            return { jsonrpc: '2.0', id, error: { code: -32602, message: `Invalid skill URI: ${uri}` } };
          }
          const skillPath = path.join(repoRoot, 'skills', slug, 'SKILL.md');
          if (!fs.existsSync(skillPath)) {
            return { jsonrpc: '2.0', id, error: { code: -32002, message: `Resource not found: ${uri}` } };
          }
          return {
            jsonrpc: '2.0',
            id,
            result: {
              contents: [{ uri, mimeType: 'text/markdown', text: fs.readFileSync(skillPath, 'utf8') }],
            },
          };
        }
        return { jsonrpc: '2.0', id, error: { code: -32002, message: `Unknown resource URI: ${uri}` } };
      }

      default:
        return { jsonrpc: '2.0', id, error: { code: -32601, message: `Method not found: ${method}` } };
    }
  } catch (err) {
    return {
      jsonrpc: '2.0',
      id,
      error: { code: -32603, message: err.message || 'Internal error' },
    };
  }
}

export function startMcpServer(repoRoot = getRepoRoot(import.meta.url)) {
  let buffer = '';
  let chain = Promise.resolve();
  process.stdin.setEncoding('utf8');
  process.stdin.on('data', (chunk) => {
    buffer += chunk;
    const lines = buffer.split(/\r?\n/);
    buffer = lines.pop() ?? '';
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed) continue;
      chain = chain.then(async () => {
        let response;
        try {
          const parsed = JSON.parse(trimmed);
          response = await handleJsonRpcMessage(parsed, repoRoot);
        } catch {
          response = { jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } };
        }
        if (response !== null) {
          process.stdout.write(`${JSON.stringify(response)}\n`);
        }
      });
    }
  });
}

if (
  process.argv[1] &&
  fs.existsSync(process.argv[1]) &&
  pathToFileURL(fs.realpathSync(process.argv[1])).href === import.meta.url
) {
  startMcpServer();
}
