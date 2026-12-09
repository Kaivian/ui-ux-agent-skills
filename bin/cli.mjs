#!/usr/bin/env node
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import {
  getRepoRoot,
  listSubdirs,
  parseFrontmatter,
  readJson,
} from '../scripts/lib/frontmatter.mjs';

const PLUGIN_ID = 'ui-ux-agent-skills';

const SUPPORTED_AGENTS = [
  'antigravity',
  'claude',
  'cursor',
  'codex',
  'gemini',
  'copilot',
  'windsurf',
];

// Describe the installed files once so install, dry-run and doctor inspect the same layout.
function targetFiles(agent, scope, baseDir, repoRoot) {
  const files = [];
  function include(source, dest, { keepExisting = false, content } = {}) {
    const absolute = path.join(repoRoot, source);
    if (fs.statSync(absolute).isDirectory()) {
      for (const child of fs.readdirSync(absolute)) {
        include(path.join(source, child), path.join(dest, child));
      }
    } else {
      files.push({ source: absolute, dest: path.join(baseDir, dest), keepExisting, content });
    }
  }

  const user = scope === 'user';
  let root;
  switch (agent) {
    case 'antigravity':
      root = user ? path.join('.gemini', 'config', 'plugins', PLUGIN_ID) : '.agents';
      include('agents', path.join(root, 'agents'));
      if (user) {
        include('plugin.json', path.join(root, 'plugin.json'));
        include('assets/logo.svg', path.join(root, 'assets/logo.svg'));
      }
      include('rules/AGENTS.md', path.join(root, 'rules', user ? 'AGENTS.md' : PLUGIN_ID + '.md'));
      break;
    case 'claude':
    case 'cursor':
      root = '.' + agent;
      include('agents', path.join(root, 'agents'));
      include('commands', path.join(root, 'commands'));
      if (agent === 'cursor') include('.cursor/rules', '.cursor/rules');
      break;
    case 'codex':
      root = '.agents';
      if (!user) include('AGENTS.md', 'AGENTS.md', { keepExisting: true });
      break;
    case 'gemini':
      root = user ? path.join('.gemini', 'extensions', PLUGIN_ID) : '.gemini';
      if (user) include('gemini-extension.json', path.join(root, 'gemini-extension.json'));
      include('GEMINI.md', user ? path.join(root, 'GEMINI.md') : 'GEMINI.md', { keepExisting: !user });
      break;
    case 'copilot':
      root = user ? '.copilot' : '.github';
      if (!user) {
        const source = 'rules/AGENTS.md';
        const rules = fs.readFileSync(path.join(repoRoot, source), 'utf8').trim();
        const content = Buffer.from('---\napplyTo: "**/*.{css,scss,tsx,jsx,vue,svelte,html}"\n---\n\n' + rules + '\n');
        include(source, path.join(root, 'instructions', PLUGIN_ID + '.instructions.md'), { content });
      }
      break;
    case 'windsurf':
      root = user ? path.join('.codeium', 'windsurf') : '.windsurf';
      if (!user) include('rules/AGENTS.md', path.join(root, 'rules', PLUGIN_ID + '.md'));
      break;
    default:
      throw new Error('Unknown agent: ' + agent);
  }
  include('skills', path.join(root, 'skills'));
  return { agent, label: agent + ' (' + scope + ')', dest: path.join(baseDir, root), files };
}

function inspectFile(file) {
  const existing = fs.lstatSync(file.dest, { throwIfNoEntry: false });
  if (!existing) return 'missing';
  if (file.keepExisting) return 'present';
  if (!existing.isFile()) return 'conflict';
  const expected = file.content ?? fs.readFileSync(file.source);
  return fs.readFileSync(file.dest).equals(expected) ? 'present' : 'conflict';
}

function selectAgents(agents) {
  const resolvedAgents = [];
  for (const entry of agents) {
    for (const part of String(entry).split(',')) {
      const normalized = part.trim().toLowerCase();
      if (!normalized) continue;
      if (normalized === 'all') {
        for (const known of SUPPORTED_AGENTS) {
          if (!resolvedAgents.includes(known)) resolvedAgents.push(known);
        }
      } else if (SUPPORTED_AGENTS.includes(normalized)) {
        if (!resolvedAgents.includes(normalized)) resolvedAgents.push(normalized);
      } else {
        throw new Error(
          `Unknown agent "${normalized}". Supported: all, ${SUPPORTED_AGENTS.join(', ')}`,
        );
      }
    }
  }

  if (!resolvedAgents.length && agents.length) throw new Error('Specify an agent name or all.');
  if (!resolvedAgents.length) return [...SUPPORTED_AGENTS];

  return resolvedAgents;
}

export function installForAgents({
  agents = ['all'],
  scope = 'project',
  targetDir,
  dryRun = false,
  force = false,
  repoRoot = getRepoRoot(import.meta.url),
}) {
  if (!['project', 'user'].includes(scope)) throw new Error('Invalid scope: ' + scope);
  const baseDir = path.resolve(targetDir || (scope === 'user' ? os.homedir() : process.cwd()));
  const actions = [];
  const conflicts = [];
  const replaced = [];
  const writes = [];
  const seen = new Set();
  for (const agent of selectAgents(agents)) {
    const { files, ...action } = targetFiles(agent, scope, baseDir, repoRoot);
    actions.push({ ...action, dryRun });
    for (const file of files) {
      if (seen.has(file.dest)) continue;
      seen.add(file.dest);
      const status = inspectFile(file);
      if (status === 'present') continue;
      if (status === 'conflict') {
        if (!force || !fs.lstatSync(file.dest).isFile()) {
          conflicts.push(file.dest);
          continue;
        }
        replaced.push(file.dest);
      }
      writes.push({ file, status });
    }
  }
  if (!dryRun && !conflicts.length) {
    for (const { file, status } of writes) {
      fs.mkdirSync(path.dirname(file.dest), { recursive: true });
      if (file.content) fs.writeFileSync(file.dest, file.content, { flag: status === 'missing' ? 'wx' : 'w' });
      else fs.copyFileSync(file.source, file.dest, status === 'missing' ? fs.constants.COPYFILE_EXCL : 0);
    }
  }
  return { baseDir, scope, dryRun, actions, conflicts, replaced };
}

function parseCliArgs(argv) {
  const args = argv.slice(2);
  const command =
    args[0] && !args[0].startsWith('-') ? args.shift() : 'install';

  const opts = {
    command,
    agents: [],
    scope: 'project',
    scopeSpecified: false,
    targetDir: '',
    dryRun: false,
    force: false,
    help: false,
    version: false,
  };

  for (let i = 0; i < args.length; i += 1) {
    const arg = args[i];
    if (arg === '--help' || arg === '-h') opts.help = true;
    else if (arg === '--version' || arg === '-v') opts.version = true;
    else if (arg === '--dry-run') opts.dryRun = true;
    else if (arg === '--force') opts.force = true;
    else {
      const [key] = arg.split('=');
      if (!['--agent', '-a', '--scope', '-s', '--target', '-t'].includes(key)) {
        throw new Error(`Unknown argument: ${arg}`);
      }
      const value = arg.includes('=') ? arg.slice(key.length + 1) : args[++i];
      if (!value?.trim() || value.startsWith('-')) throw new Error(`Missing value for ${key}`);
      if (key === '--agent' || key === '-a') opts.agents.push(value);
      else if (key === '--target' || key === '-t') opts.targetDir = value;
      else {
        opts.scope = value;
        opts.scopeSpecified = true;
      }
    }
  }

  return opts;
}

function printHelp(pkg) {
  console.log(`${pkg.name} v${pkg.version} — ${pkg.description}

Usage:
  ${pkg.name} install [options]
  ${pkg.name} list
  ${pkg.name} doctor [--agent <list>] [--scope <scope>] [--target <dir>]

Options:
  --agent, -a <list>   Target agent(s): all, ${SUPPORTED_AGENTS.join(', ')} (default: all)
  --scope, -s <scope>  Install scope: project | user (default: project)
  --target, -t <dir>   Custom destination root directory
  --dry-run            Preview destinations without writing files
  --force              Replace differing bundled files on install
  --version, -v        Print version
  --help, -h           Show this help
`);
}

function printList(repoRoot) {
  const skillsDir = path.join(repoRoot, 'skills');
  console.log('Bundled UI/UX Agent Skills:\n');
  for (const slug of listSubdirs(skillsDir)) {
    const raw = fs.readFileSync(path.join(skillsDir, slug, 'SKILL.md'), 'utf8');
    const { data } = parseFrontmatter(raw);
    console.log(`  - ${slug}: ${data.description}`);
  }
  console.log(`\nSupported Agents: ${SUPPORTED_AGENTS.join(', ')}`);
}

function runDoctor(repoRoot, opts) {
  console.log(`Checking installed files against ${PLUGIN_ID} v${readJson(path.join(repoRoot, 'package.json')).version}`);
  const agents = selectAgents(opts.agents);
  const scopes = opts.scopeSpecified ? [opts.scope] : ['project', 'user'];
  for (const scope of scopes) {
    if (!['project', 'user'].includes(scope)) throw new Error('Invalid scope: ' + scope);
    const baseDir = (scope === 'project' || opts.scopeSpecified) && opts.targetDir
      ? path.resolve(opts.targetDir)
      : scope === 'user' ? os.homedir() : process.cwd();
    for (const agent of agents) {
      const { files, label, dest } = targetFiles(agent, scope, baseDir, repoRoot);
      const owned = files.filter(file => !file.keepExisting);
      const statuses = owned.map(inspectFile);
      const missing = statuses.filter(value => value === 'missing').length;
      const different = statuses.filter(value => value === 'conflict').length;
      let status = 'INSTALLED';
      if (missing === owned.length) status = 'NOT FOUND';
      else if (missing || different) status = 'INCOMPLETE OR DIFFERENT';
      console.log(`[${status}] ${label}: ${dest} (${missing} missing, ${different} differ from bundle)`);
    }
  }
}

function main() {
  const repoRoot = getRepoRoot(import.meta.url);
  const pkg = readJson(path.join(repoRoot, 'package.json'));

  try {
    const opts = parseCliArgs(process.argv);
    if (opts.version) {
      console.log(pkg.version);
      return;
    }
    if (opts.help || opts.command === 'help') {
      printHelp(pkg);
      return;
    }
    if (opts.command === 'list') {
      printList(repoRoot);
      return;
    }
    if (opts.command === 'doctor') {
      runDoctor(repoRoot, opts);
      return;
    }
    if (opts.command !== 'install') {
      throw new Error(`Unknown command "${opts.command}". Run with --help.`);
    }

    const result = installForAgents({
      agents: opts.agents.length ? opts.agents : ['all'],
      scope: opts.scope,
      targetDir: opts.targetDir || undefined,
      dryRun: opts.dryRun,
      force: opts.force,
      repoRoot,
    });

    const prefix = result.dryRun ? '[DRY RUN] ' : '';
    console.log(
      `${prefix}${pkg.name} v${pkg.version} (${result.scope} scope -> ${result.baseDir}):`,
    );
    for (const action of result.actions) {
      console.log(`  - ${action.label} -> ${action.dest}`);
    }
    if (!result.conflicts.length) {
      for (const file of result.replaced) console.log(`${prefix}Replace: ${file}`);
    }
    for (const file of result.conflicts) console.error(`Conflict (preserved): ${file}`);
    if (result.conflicts.length && !result.dryRun) process.exitCode = 1;
  } catch (err) {
    console.error(`Error: ${err.message}`);
    process.exit(1);
  }
}

if (
  process.argv[1] &&
  fs.existsSync(process.argv[1]) &&
  import.meta.url === pathToFileURL(fs.realpathSync(process.argv[1])).href
) {
  main();
}
