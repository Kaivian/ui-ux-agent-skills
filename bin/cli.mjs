#!/usr/bin/env node
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import {
  getRepoRoot,
  listFiles,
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

function copyDirRecursive(src, dest, dryRun) {
  if (dryRun) return;
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyDirRecursive(srcPath, destPath, dryRun);
    } else if (entry.isFile()) {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

function copyFileSafe(src, dest, dryRun) {
  if (dryRun) return;
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.copyFileSync(src, dest);
}

function writeFileSafe(dest, content, dryRun) {
  if (dryRun) return;
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.writeFileSync(dest, content, 'utf8');
}

function copySkillsInto(repoRoot, skillsDestRoot, dryRun) {
  const skillsRoot = path.join(repoRoot, 'skills');
  const slugs = listSubdirs(skillsRoot);
  for (const slug of slugs) {
    copyDirRecursive(
      path.join(skillsRoot, slug),
      path.join(skillsDestRoot, slug),
      dryRun,
    );
  }
  return slugs.length;
}

function copyMarkdownFolder(srcDir, destDir, dryRun) {
  const files = listFiles(srcDir, '.md');
  for (const file of files) {
    copyFileSafe(path.join(srcDir, file), path.join(destDir, file), dryRun);
  }
  return files.length;
}

function getTargetOps(agent, scope, baseDir, repoRoot) {
  const ops = [];

  if (agent === 'antigravity') {
    if (scope === 'user') {
      const pluginDir = path.join(
        baseDir,
        '.gemini',
        'config',
        'plugins',
        PLUGIN_ID,
      );
      ops.push({
        label: 'Antigravity Global Plugin Bundle',
        dest: pluginDir,
        run: (dryRun) => {
          copyFileSafe(
            path.join(repoRoot, 'plugin.json'),
            path.join(pluginDir, 'plugin.json'),
            dryRun,
          );
          copyFileSafe(
            path.join(repoRoot, 'assets', 'logo.svg'),
            path.join(pluginDir, 'assets', 'logo.svg'),
            dryRun,
          );
          copyFileSafe(
            path.join(repoRoot, 'rules', 'AGENTS.md'),
            path.join(pluginDir, 'rules', 'AGENTS.md'),
            dryRun,
          );
          copySkillsInto(repoRoot, path.join(pluginDir, 'skills'), dryRun);
          copyMarkdownFolder(
            path.join(repoRoot, 'agents'),
            path.join(pluginDir, 'agents'),
            dryRun,
          );
        },
      });
    } else {
      ops.push({
        label: 'Antigravity Project Skills, Rules & Agents',
        dest: path.join(baseDir, '.agents'),
        run: (dryRun) => {
          copySkillsInto(
            repoRoot,
            path.join(baseDir, '.agents', 'skills'),
            dryRun,
          );
          copyFileSafe(
            path.join(repoRoot, 'rules', 'AGENTS.md'),
            path.join(baseDir, '.agents', 'rules', `${PLUGIN_ID}.md`),
            dryRun,
          );
          copyMarkdownFolder(
            path.join(repoRoot, 'agents'),
            path.join(baseDir, '.agents', 'agents'),
            dryRun,
          );
        },
      });
    }
  } else if (agent === 'claude') {
    const claudeDir = path.join(baseDir, '.claude');
    ops.push({
      label: `Claude Code (${scope})`,
      dest: claudeDir,
      run: (dryRun) => {
        copySkillsInto(repoRoot, path.join(claudeDir, 'skills'), dryRun);
        copyMarkdownFolder(
          path.join(repoRoot, 'agents'),
          path.join(claudeDir, 'agents'),
          dryRun,
        );
        copyMarkdownFolder(
          path.join(repoRoot, 'commands'),
          path.join(claudeDir, 'commands'),
          dryRun,
        );
      },
    });
  } else if (agent === 'cursor') {
    const cursorDir = path.join(baseDir, '.cursor');
    ops.push({
      label: `Cursor (${scope})`,
      dest: cursorDir,
      run: (dryRun) => {
        copySkillsInto(repoRoot, path.join(cursorDir, 'skills'), dryRun);
        copyMarkdownFolder(
          path.join(repoRoot, 'agents'),
          path.join(cursorDir, 'agents'),
          dryRun,
        );
        copyMarkdownFolder(
          path.join(repoRoot, 'commands'),
          path.join(cursorDir, 'commands'),
          dryRun,
        );
        const mdcFiles = listFiles(
          path.join(repoRoot, '.cursor', 'rules'),
          '.mdc',
        );
        for (const file of mdcFiles) {
          copyFileSafe(
            path.join(repoRoot, '.cursor', 'rules', file),
            path.join(cursorDir, 'rules', file),
            dryRun,
          );
        }
      },
    });
  } else if (agent === 'codex') {
    const skillsDir = path.join(baseDir, '.agents', 'skills');
    ops.push({
      label: `OpenAI Codex (${scope})`,
      dest: skillsDir,
      run: (dryRun) => {
        copySkillsInto(repoRoot, skillsDir, dryRun);
        const agentsMdTarget = path.join(baseDir, 'AGENTS.md');
        if (scope === 'project' && !fs.existsSync(agentsMdTarget)) {
          copyFileSafe(path.join(repoRoot, 'AGENTS.md'), agentsMdTarget, dryRun);
        }
      },
    });
  } else if (agent === 'gemini') {
    if (scope === 'user') {
      const extDir = path.join(baseDir, '.gemini', 'extensions', PLUGIN_ID);
      ops.push({
        label: 'Gemini CLI Extension (user)',
        dest: extDir,
        run: (dryRun) => {
          copyFileSafe(
            path.join(repoRoot, 'gemini-extension.json'),
            path.join(extDir, 'gemini-extension.json'),
            dryRun,
          );
          copyFileSafe(
            path.join(repoRoot, 'GEMINI.md'),
            path.join(extDir, 'GEMINI.md'),
            dryRun,
          );
          copySkillsInto(repoRoot, path.join(extDir, 'skills'), dryRun);
        },
      });
    } else {
      const geminiDir = path.join(baseDir, '.gemini');
      ops.push({
        label: 'Gemini CLI (project)',
        dest: geminiDir,
        run: (dryRun) => {
          copySkillsInto(repoRoot, path.join(geminiDir, 'skills'), dryRun);
          if (!fs.existsSync(path.join(baseDir, 'GEMINI.md'))) {
            copyFileSafe(
              path.join(repoRoot, 'GEMINI.md'),
              path.join(baseDir, 'GEMINI.md'),
              dryRun,
            );
          }
        },
      });
    }
  } else if (agent === 'copilot') {
    const destRoot =
      scope === 'user'
        ? path.join(baseDir, '.copilot')
        : path.join(baseDir, '.github');
    ops.push({
      label: `GitHub Copilot (${scope})`,
      dest: destRoot,
      run: (dryRun) => {
        copySkillsInto(repoRoot, path.join(destRoot, 'skills'), dryRun);
        if (scope === 'project') {
          const rulesBody = fs
            .readFileSync(path.join(repoRoot, 'rules', 'AGENTS.md'), 'utf8')
            .trim();
          const copilotInstruction = `---\napplyTo: "**/*.{css,scss,tsx,jsx,vue,svelte,html}"\n---\n\n${rulesBody}\n`;
          writeFileSafe(
            path.join(
              destRoot,
              'instructions',
              `${PLUGIN_ID}.instructions.md`,
            ),
            copilotInstruction,
            dryRun,
          );
        }
      },
    });
  } else if (agent === 'windsurf') {
    const destRoot =
      scope === 'user'
        ? path.join(baseDir, '.codeium', 'windsurf')
        : path.join(baseDir, '.windsurf');
    ops.push({
      label: `Windsurf (${scope})`,
      dest: destRoot,
      run: (dryRun) => {
        copySkillsInto(repoRoot, path.join(destRoot, 'skills'), dryRun);
        if (scope === 'project') {
          copyFileSafe(
            path.join(repoRoot, 'rules', 'AGENTS.md'),
            path.join(destRoot, 'rules', `${PLUGIN_ID}.md`),
            dryRun,
          );
        }
      },
    });
  }

  return ops;
}

export function installForAgents({
  agents = ['all'],
  scope = 'project',
  targetDir,
  dryRun = false,
  repoRoot = getRepoRoot(import.meta.url),
}) {
  if (!['project', 'user'].includes(scope)) {
    throw new Error(`Invalid scope "${scope}". Expected "project" or "user".`);
  }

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

  if (resolvedAgents.length === 0) {
    resolvedAgents.push(...SUPPORTED_AGENTS);
  }

  const baseDir =
    targetDir || (scope === 'user' ? os.homedir() : process.cwd());
  const actions = [];

  for (const agent of resolvedAgents) {
    const ops = getTargetOps(agent, scope, baseDir, repoRoot);
    for (const op of ops) {
      op.run(dryRun);
      actions.push({ agent, label: op.label, dest: op.dest, dryRun });
    }
  }

  return { baseDir, scope, dryRun, actions };
}

function parseCliArgs(argv) {
  const args = argv.slice(2);
  const command =
    args[0] && !args[0].startsWith('-') ? args.shift() : 'install';

  const opts = {
    command,
    agents: [],
    scope: 'project',
    targetDir: '',
    dryRun: false,
    help: false,
    version: false,
  };

  for (let i = 0; i < args.length; i += 1) {
    const arg = args[i];
    if (arg === '--help' || arg === '-h') opts.help = true;
    else if (arg === '--version' || arg === '-v') opts.version = true;
    else if (arg === '--dry-run') opts.dryRun = true;
    else if (arg === '--agent' || arg === '-a') {
      opts.agents.push(args[++i] || '');
    } else if (arg.startsWith('--agent=')) {
      opts.agents.push(arg.split('=')[1] || '');
    } else if (arg === '--scope' || arg === '-s') {
      opts.scope = args[++i] || 'project';
    } else if (arg.startsWith('--scope=')) {
      opts.scope = arg.split('=')[1] || 'project';
    } else if (arg === '--target' || arg === '-t') {
      opts.targetDir = args[++i] || '';
    } else if (arg.startsWith('--target=')) {
      opts.targetDir = arg.split('=')[1] || '';
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }

  return opts;
}

function printHelp(pkg) {
  console.log(`${pkg.name} v${pkg.version} — ${pkg.description}

Usage:
  npx ${pkg.name} install [options]
  npx ${pkg.name} list
  npx ${pkg.name} doctor [--target <dir>]

Options:
  --agent, -a <list>   Target agent(s): all, ${SUPPORTED_AGENTS.join(', ')} (default: all)
  --scope, -s <scope>  Install scope: project | user (default: project)
  --target, -t <dir>   Custom destination root directory
  --dry-run            Preview destinations without writing files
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

function runDoctor(baseDir) {
  const checks = [
    ['Antigravity (project)', path.join(baseDir, '.agents', 'skills')],
    ['Claude Code (project)', path.join(baseDir, '.claude', 'skills')],
    ['Cursor (project)', path.join(baseDir, '.cursor', 'skills')],
    ['Copilot (project)', path.join(baseDir, '.github', 'skills')],
    ['Windsurf (project)', path.join(baseDir, '.windsurf', 'skills')],
    [
      'Antigravity Global Plugin',
      path.join(os.homedir(), '.gemini', 'config', 'plugins', PLUGIN_ID),
    ],
    ['Claude Code (user)', path.join(os.homedir(), '.claude', 'skills')],
    ['Cursor (user)', path.join(os.homedir(), '.cursor', 'skills')],
    ['Codex (user)', path.join(os.homedir(), '.agents', 'skills')],
  ];
  console.log(`UI/UX Agent Skills Doctor (workspace: ${baseDir})\n`);
  for (const [label, checkPath] of checks) {
    const exists = fs.existsSync(checkPath);
    console.log(`  [${exists ? 'INSTALLED' : 'NOT FOUND'}] ${label}: ${checkPath}`);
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
      runDoctor(opts.targetDir || process.cwd());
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
      repoRoot,
    });

    const prefix = result.dryRun ? '[DRY RUN] ' : '';
    console.log(
      `${prefix}Installed ${pkg.name} v${pkg.version} (${result.scope} scope -> ${result.baseDir}):`,
    );
    for (const action of result.actions) {
      console.log(`  - ${action.label} -> ${action.dest}`);
    }
  } catch (err) {
    console.error(`Error: ${err.message}`);
    process.exit(1);
  }
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href
) {
  main();
}
