#!/usr/bin/env node
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { buildAgentAdapters } from '../scripts/lib/adapters.mjs';
import {
  getRepoRoot,
  listSubdirs,
  parseFrontmatter,
  readJson,
} from '../scripts/lib/frontmatter.mjs';
import { lintDirectory } from '../skills/a11y-wcag-audit/scripts/static-a11y-lint.mjs';
import { analyzeCssTokens } from '../skills/ui-design-system/scripts/check-contrast.mjs';
import { generateTokenPack } from '../skills/ui-design-system/scripts/generate-tokens.mjs';
import { startMcpServer } from './mcp.mjs';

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

function selectSkills(skillsList, repoRoot) {
  const available = listSubdirs(path.join(repoRoot, 'skills'));
  if (!skillsList.length) return available;
  const resolved = [];
  for (const entry of skillsList) {
    for (const part of String(entry).split(',')) {
      const slug = part.trim().toLowerCase();
      if (!slug) continue;
      if (slug === 'all') {
        for (const item of available) {
          if (!resolved.includes(item)) resolved.push(item);
        }
      } else if (available.includes(slug)) {
        if (!resolved.includes(slug)) resolved.push(slug);
      } else {
        throw new Error(`Unknown skill "${slug}". Available: ${available.join(', ')}`);
      }
    }
  }
  if (!resolved.length) throw new Error('Specify a skill slug or all.');
  return resolved;
}

// Describe the installed files once so install, dry-run, doctor, and uninstall inspect the same layout.
function targetFiles(agent, scope, baseDir, repoRoot, selectedSkills) {
  const files = [];
  function include(source, dest, { keepExisting = false, content } = {}) {
    if (content) {
      files.push({ source: path.join(repoRoot, source), dest: path.join(baseDir, dest), keepExisting, content });
      return;
    }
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
  const adapters = buildAgentAdapters(repoRoot);
  let root;
  switch (agent) {
    case 'antigravity':
      root = user ? path.join('.gemini', 'config', 'plugins', PLUGIN_ID) : '.agents';
      include('agents', path.join(root, 'agents'));
      if (user) {
        include('plugin.json', path.join(root, 'plugin.json'));
        include('hooks.json', path.join(root, 'hooks.json'));
        include('mcp_config.json', path.join(root, 'mcp_config.json'));
        include('bin/mcp.mjs', path.join(root, 'bin', 'mcp.mjs'));
        include('scripts/lib/frontmatter.mjs', path.join(root, 'scripts', 'lib', 'frontmatter.mjs'));
        include('scripts/hooks/ui-ux-guard.mjs', path.join(root, 'scripts', 'hooks', 'ui-ux-guard.mjs'));
        include('assets/logo.svg', path.join(root, 'assets/logo.svg'));
      }
      include('rules/AGENTS.md', path.join(root, 'rules', user ? 'AGENTS.md' : `${PLUGIN_ID}.md`));
      break;
    case 'claude':
    case 'cursor':
      root = `.${agent}`;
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
      for (const cmd of adapters.geminiCommands) {
        include('commands', path.join(root, cmd.relDest), { content: cmd.content });
      }
      break;
    case 'copilot':
      root = user ? '.copilot' : '.github';
      if (!user) {
        include('rules/AGENTS.md', path.join(root, 'instructions', `${PLUGIN_ID}.instructions.md`), {
          content: adapters.copilotInstructions,
        });
        for (const prompt of adapters.copilotPrompts) {
          include('commands', path.join(root, prompt.relDest), { content: prompt.content });
        }
        for (const ag of adapters.copilotAgents) {
          include('agents', path.join(root, ag.relDest), { content: ag.content });
        }
      }
      break;
    case 'windsurf':
      root = user ? path.join('.codeium', 'windsurf') : '.windsurf';
      if (!user) {
        include('rules/AGENTS.md', path.join(root, 'rules', `${PLUGIN_ID}.md`));
        for (const wf of adapters.windsurfWorkflows) {
          include('commands', path.join(root, wf.relDest), { content: wf.content });
        }
      }
      break;
    default:
      throw new Error(`Unknown agent: ${agent}`);
  }

  for (const slug of selectedSkills) {
    include(path.join('skills', slug), path.join(root, 'skills', slug));
  }
  return { agent, label: `${agent} (${scope})`, dest: path.join(baseDir, root), files };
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
  skills = [],
  scope = 'project',
  targetDir,
  dryRun = false,
  force = false,
  repoRoot = getRepoRoot(import.meta.url),
}) {
  if (!['project', 'user'].includes(scope)) throw new Error(`Invalid scope: ${scope}`);
  const baseDir = path.resolve(targetDir || (scope === 'user' ? os.homedir() : process.cwd()));
  const selectedSkills = selectSkills(skills, repoRoot);
  const actions = [];
  const conflicts = [];
  const replaced = [];
  const writes = [];
  const seen = new Set();
  for (const agent of selectAgents(agents)) {
    const { files, ...action } = targetFiles(agent, scope, baseDir, repoRoot, selectedSkills);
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
  return { baseDir, scope, dryRun, actions, conflicts, replaced, selectedSkills };
}

function pruneEmptyParents(dirPath, stopDir) {
  let current = dirPath;
  const boundary = path.resolve(stopDir);
  while (current.startsWith(boundary)) {
    if (!fs.existsSync(current)) {
      current = path.dirname(current);
      continue;
    }
    const entries = fs.readdirSync(current);
    if (entries.length > 0) break;
    fs.rmdirSync(current);
    if (current === boundary) break;
    current = path.dirname(current);
  }
}

export function uninstallForAgents({
  agents = ['all'],
  skills = [],
  scope = 'project',
  targetDir,
  dryRun = false,
  force = false,
  repoRoot = getRepoRoot(import.meta.url),
}) {
  if (!['project', 'user'].includes(scope)) throw new Error(`Invalid scope: ${scope}`);
  const baseDir = path.resolve(targetDir || (scope === 'user' ? os.homedir() : process.cwd()));
  const selectedSkills = selectSkills(skills, repoRoot);
  const actions = [];
  const removed = [];
  const conflicts = [];
  const seen = new Set();

  for (const agent of selectAgents(agents)) {
    const { files, ...action } = targetFiles(agent, scope, baseDir, repoRoot, selectedSkills);
    actions.push({ ...action, dryRun });
    for (const file of files) {
      if (file.keepExisting || seen.has(file.dest)) continue;
      seen.add(file.dest);
      const existing = fs.lstatSync(file.dest, { throwIfNoEntry: false });
      if (!existing) continue;
      if (!existing.isFile()) {
        conflicts.push(file.dest);
        continue;
      }
      const expected = file.content ?? fs.readFileSync(file.source);
      const matches = fs.readFileSync(file.dest).equals(expected);
      if (!matches && !force) {
        conflicts.push(file.dest);
        continue;
      }
      removed.push({ filePath: file.dest, root: action.dest });
    }
  }

  if (!dryRun && !conflicts.length) {
    for (const item of removed) {
      fs.rmSync(item.filePath, { force: true });
      pruneEmptyParents(path.dirname(item.filePath), baseDir);
    }
  }

  return {
    baseDir,
    scope,
    dryRun,
    actions,
    removed: removed.map((r) => r.filePath),
    conflicts,
  };
}

function parseCliArgs(argv) {
  const args = argv.slice(2);
  const command = args[0] && !args[0].startsWith('-') ? args.shift() : 'install';

  if (['lint', 'contrast', 'tokens'].includes(command)) {
    return { command, rawArgs: args, help: args.includes('--help') || args.includes('-h') };
  }

  const opts = {
    command,
    agents: [],
    skills: [],
    scope: 'project',
    scopeSpecified: false,
    targetDir: '',
    dryRun: false,
    force: false,
    verbose: false,
    help: false,
    version: false,
  };

  for (let i = 0; i < args.length; i += 1) {
    const arg = args[i];
    if (arg === '--help' || arg === '-h') opts.help = true;
    else if (arg === '--version' || arg === '-v') opts.version = true;
    else if (arg === '--dry-run') opts.dryRun = true;
    else if (arg === '--force') opts.force = true;
    else if (arg === '--verbose') opts.verbose = true;
    else {
      const [key] = arg.split('=');
      if (!['--agent', '-a', '--skill', '-k', '--scope', '-s', '--target', '-t'].includes(key)) {
        throw new Error(`Unknown argument: ${arg}`);
      }
      const value = arg.includes('=') ? arg.slice(key.length + 1) : args[++i];
      if (!value?.trim() || value.startsWith('-')) throw new Error(`Missing value for ${key}`);
      if (key === '--agent' || key === '-a') opts.agents.push(value);
      else if (key === '--skill' || key === '-k') opts.skills.push(value);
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
  ${pkg.name} uninstall [options]
  ${pkg.name} list
  ${pkg.name} doctor [--agent <list>] [--skill <list>] [--scope <scope>] [--target <dir>] [--verbose]
  ${pkg.name} lint [path] [--json] [--strict]
  ${pkg.name} contrast <css-file> [--pair fg:bg:min] [--json]
  ${pkg.name} tokens [--brand-hue 0..360] [--neutral-hue 0..360] [--format css|tailwind|dtcg|all]
  ${pkg.name} mcp

Options:
  --agent, -a <list>   Target agent(s): all, ${SUPPORTED_AGENTS.join(', ')} (default: all)
  --skill, -k <list>   Filter skill(s) by slug (default: all)
  --scope, -s <scope>  Install scope: project | user (default: project)
  --target, -t <dir>   Custom destination root directory
  --dry-run            Preview changes without modifying files
  --force              Replace or remove locally modified bundled files
  --verbose            List individual missing/modified files in doctor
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
  const selectedSkills = selectSkills(opts.skills, repoRoot);
  const scopes = opts.scopeSpecified ? [opts.scope] : ['project', 'user'];
  for (const scope of scopes) {
    if (!['project', 'user'].includes(scope)) throw new Error(`Invalid scope: ${scope}`);
    const baseDir = (scope === 'project' || opts.scopeSpecified) && opts.targetDir
      ? path.resolve(opts.targetDir)
      : scope === 'user' ? os.homedir() : process.cwd();
    for (const agent of agents) {
      const { files, label, dest } = targetFiles(agent, scope, baseDir, repoRoot, selectedSkills);
      const owned = files.filter((file) => !file.keepExisting);
      const details = owned.map((file) => ({ dest: file.dest, status: inspectFile(file) }));
      const missingList = details.filter((d) => d.status === 'missing');
      const diffList = details.filter((d) => d.status === 'conflict');
      let status = 'INSTALLED';
      if (missingList.length === owned.length) status = 'NOT FOUND';
      else if (missingList.length || diffList.length) status = 'INCOMPLETE OR DIFFERENT';
      console.log(`[${status}] ${label}: ${dest} (${missingList.length} missing, ${diffList.length} differ from bundle)`);
      if (opts.verbose && status !== 'NOT FOUND') {
        for (const item of missingList) console.log(`  MISSING: ${item.dest}`);
        for (const item of diffList) console.log(`  MODIFIED: ${item.dest}`);
      }
    }
  }
}

function runLintCommand(rawArgs) {
  let target = '.';
  let jsonOut = false;
  let strict = false;
  for (const arg of rawArgs) {
    if (arg === '--json') jsonOut = true;
    else if (arg === '--strict') strict = true;
    else if (!arg.startsWith('-')) target = arg;
    else throw new Error(`Unknown lint option: ${arg}`);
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
  if (report.errors > 0 || (strict && report.warnings > 0)) process.exitCode = 1;
}

function runContrastCommand(rawArgs) {
  let filePath = '';
  let jsonOut = false;
  const customPairs = [];
  for (let i = 0; i < rawArgs.length; i += 1) {
    const arg = rawArgs[i];
    if (arg === '--json') jsonOut = true;
    else if (arg === '--pair') {
      const val = rawArgs[++i];
      if (!val) throw new Error('Missing value for --pair');
      const parts = val.split(':');
      if (parts.length < 2 || parts.length > 3) throw new Error(`Invalid --pair "${val}"`);
      const fg = parts[0].startsWith('--') ? parts[0] : `--${parts[0]}`;
      const bg = parts[1].startsWith('--') ? parts[1] : `--${parts[1]}`;
      const min = parts[2] ? Number(parts[2]) : 4.5;
      customPairs.push([fg, bg, min, `${fg} on ${bg}`]);
    } else if (!arg.startsWith('-')) {
      filePath = arg;
    } else {
      throw new Error(`Unknown contrast option: ${arg}`);
    }
  }
  if (!filePath) throw new Error('Provide a CSS file path to inspect.');
  const abs = path.resolve(filePath);
  const results = analyzeCssTokens(fs.readFileSync(abs, 'utf8'), customPairs);
  const allChecks = [...results.light, ...results.dark];
  if (!allChecks.length) throw new Error('No matching semantic CSS token pairs found.');
  const failures = allChecks.filter((e) => !e.pass);
  if (jsonOut) {
    console.log(JSON.stringify({ file: abs, passed: failures.length === 0, results }, null, 2));
  } else {
    for (const mode of ['light', 'dark']) {
      console.log(`\n[${mode.toUpperCase()} THEME]`);
      for (const item of results[mode]) {
        const tag = item.pass ? 'PASS' : 'FAIL';
        const detail = item.error ? item.error : `${item.ratio}:1 (min ${item.minimum}:1, APCA Lc ${item.apcaLc})`;
        console.log(`  ${tag}  ${item.fg} / ${item.bg} — ${detail}`);
      }
    }
    console.log(`\nSummary: ${allChecks.length - failures.length}/${allChecks.length} pairs passed.`);
  }
  if (failures.length) process.exitCode = 1;
}

function runTokensCommand(rawArgs) {
  const opts = { brandHue: 225, neutralHue: 225, brandChroma: 0.16, format: 'all' };
  for (let i = 0; i < rawArgs.length; i += 1) {
    const arg = rawArgs[i];
    const val = rawArgs[++i];
    if (!val) throw new Error(`Missing value for ${arg}`);
    if (arg === '--brand-hue') opts.brandHue = Number(val);
    else if (arg === '--neutral-hue') opts.neutralHue = Number(val);
    else if (arg === '--brand-chroma') opts.brandChroma = Number(val);
    else if (arg === '--format') opts.format = val;
    else throw new Error(`Unknown tokens option: ${arg}`);
  }
  console.log(generateTokenPack(opts).output);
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
    if (opts.command === 'lint') {
      runLintCommand(opts.rawArgs);
      return;
    }
    if (opts.command === 'contrast') {
      runContrastCommand(opts.rawArgs);
      return;
    }
    if (opts.command === 'tokens') {
      runTokensCommand(opts.rawArgs);
      return;
    }
    if (opts.command === 'mcp') {
      startMcpServer(repoRoot);
      return;
    }
    if (opts.command === 'doctor') {
      runDoctor(repoRoot, opts);
      return;
    }
    if (opts.command === 'uninstall') {
      const result = uninstallForAgents({
        agents: opts.agents.length ? opts.agents : ['all'],
        skills: opts.skills,
        scope: opts.scope,
        targetDir: opts.targetDir || undefined,
        dryRun: opts.dryRun,
        force: opts.force,
        repoRoot,
      });
      const prefix = result.dryRun ? '[DRY RUN] ' : '';
      console.log(`${prefix}Removed ${result.removed.length} file(s) from ${result.baseDir} (${result.scope} scope).`);
      for (const file of result.conflicts) console.error(`Conflict (preserved modified file): ${file}`);
      if (result.conflicts.length && !result.dryRun) process.exitCode = 1;
      return;
    }
    if (opts.command !== 'install') {
      throw new Error(`Unknown command "${opts.command}". Run with --help.`);
    }

    const result = installForAgents({
      agents: opts.agents.length ? opts.agents : ['all'],
      skills: opts.skills,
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
