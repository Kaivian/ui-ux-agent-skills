import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { validateRepository } from '../scripts/validate.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const cli = path.join(root, 'bin/cli.mjs');
const id = 'ui-ux-agent-skills';
const windows = process.platform === 'win32';
const version = JSON.parse(fs.readFileSync(path.join(root, 'package.json'))).version;

function scratch(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'uiux install '));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  return dir;
}

function runCli(...args) {
  return spawnSync(process.execPath, [cli, ...args], { encoding: 'utf8' });
}

test('regressions in either Codex marketplace field fail validation', t => {
  const dir = scratch(t);
  for (const entry of ['.agents', '.claude-plugin', '.cursor-plugin', '.codex-plugin', '.cursor',
    'agents', 'commands', 'rules', 'skills', 'skills-index.json', 'assets', 'package.json',
    'plugin.json', 'gemini-extension.json', 'AGENTS.md', 'GEMINI.md']) {
    fs.cpSync(path.join(root, entry), path.join(dir, entry), { recursive: true });
  }
  const manifest = path.join(dir, '.agents/plugins/marketplace.json');
  const original = fs.readFileSync(manifest);
  for (const field of ['authentication', 'source']) {
    const data = JSON.parse(original);
    if (field === 'authentication') data.plugins[0].policy.authentication = 'NONE';
    else delete data.plugins[0].source.source;
    fs.writeFileSync(manifest, JSON.stringify(data));
    assert.ok(validateRepository(dir).errors.some(error => error.includes(field)));
  }
});

test('Codex CLI discovers the named plugin in the actual repo marketplace', t => {
  const config = ['-c', `marketplaces.${id}.source_type="local"`, '-c',
    `marketplaces.${id}.source=${JSON.stringify(root.replaceAll('\\', '/'))}`];
  const result = spawnSync('codex', [...config, 'plugin', 'list', '--available', '--marketplace', id, '--json'],
    { encoding: 'utf8', timeout: 30_000 });
  if (result.error?.code === 'ENOENT') return t.skip('Install Codex CLI for the native marketplace smoke test');
  assert.equal(result.status, 0, result.error?.message || result.stderr);
  assert.ok(JSON.parse(result.stdout).available.some(plugin => plugin.name === id));
});

test('the npm tarball installs offline and its linked executable installs skills', t => {
  const dir = scratch(t);
  const npm = process.env.npm_execpath || (windows && path.join(path.dirname(process.execPath), 'node_modules/npm/bin/npm-cli.js'));
  // npm run exports the parent install's allowlist. This offline fixture disables lifecycle scripts.
  const env = { ...process.env };
  delete env.npm_config_allow_scripts;
  const runNpm = (args, cwd) => npm
    ? execFileSync(process.execPath, [npm, ...args], { cwd, env, encoding: 'utf8' })
    : execFileSync('npm', args, { cwd, env, encoding: 'utf8' });
  const [{ filename }] = JSON.parse(runNpm(['pack', '--json', '--offline', '--pack-destination', dir], root));
  fs.writeFileSync(path.join(dir, 'package.json'), '{"private":true}');
  runNpm(['install', '--offline', '--ignore-scripts', '--no-audit', '--no-fund', './' + filename], dir);
  const installedBin = path.join('node_modules', '.bin', id + (windows ? '.cmd' : ''));
  const run = args => windows
    ? execFileSync('cmd.exe', ['/d', '/c', installedBin, ...args], { cwd: dir, encoding: 'utf8' })
    : execFileSync(installedBin, args, { cwd: dir, encoding: 'utf8' });
  assert.equal(run(['--version']).trim(), version);
  run(['install', '--agent', 'claude']);
  assert.ok(fs.existsSync(path.join(dir, '.claude/skills/ux-audit-heuristics/SKILL.md')));
});

test('doctor and reinstalls detect missing, matching and locally edited files', t => {
  const dir = scratch(t);
  const args = ['--agent', 'claude', '--scope', 'project', '--target', dir];
  fs.mkdirSync(path.join(dir, '.claude/skills'), { recursive: true });
  const doctor = () => runCli('doctor', ...args).stdout;
  assert.match(doctor(), /\[NOT FOUND\]/);
  assert.equal(runCli('install', ...args).status, 0);
  assert.match(doctor(), /\[INSTALLED\]/);
  const command = path.join(dir, '.claude/commands/ui-audit.md');
  const bundled = fs.readFileSync(command, 'utf8');
  fs.writeFileSync(command, 'Local project instructions');
  const missing = path.join(dir, '.claude/skills/ui-design-system/SKILL.md');
  fs.unlinkSync(missing);
  assert.match(doctor(), /1 differ/);
  for (const extra of [['--dry-run'], []]) {
    const run = runCli('install', ...args, ...extra);
    assert.equal(run.status, extra.length ? 0 : 1);
    assert.ok(run.stderr.includes(command));
    assert.equal(fs.readFileSync(command, 'utf8'), 'Local project instructions');
    assert.ok(!fs.existsSync(missing));
  }
  assert.equal(runCli('install', ...args, '--force').status, 0);
  assert.equal(fs.readFileSync(command, 'utf8'), bundled);
  assert.ok(fs.existsSync(missing));
});

test('invoking the CLI through a symlink runs the entry point', t => {
  const dir = scratch(t);
  const linked = path.join(dir, id);
  try {
    fs.symlinkSync(cli, linked, 'file');
  } catch (error) {
    if (windows && error.code === 'EPERM') return t.skip('File symlinks require Windows Developer Mode');
    throw error;
  }
  assert.equal(execFileSync(process.execPath, [linked, '--version'], { encoding: 'utf8' }).trim(), version);
});

test('installer wrappers forward an explicit target and leave user scope to the CLI by default', t => {
  const dir = scratch(t);
  const bundle = path.join(dir, 'bundle');
  fs.mkdirSync(path.join(bundle, 'bin'), { recursive: true });
  fs.writeFileSync(path.join(bundle, 'bin/cli.mjs'),
    "import fs from 'node:fs'; fs.writeFileSync(process.env.ARGS_LOG, JSON.stringify(process.argv.slice(2)));");
  const env = { ...process.env, ARGS_LOG: path.join(dir, 'args.json'), BUNDLE_DIR: bundle };
  const run = target => {
    if (windows) {
      env.WRAPPER = path.join(root, 'install.ps1');
      const script = `function Invoke-WebRequest { param($Uri, $OutFile, [switch]$UseBasicParsing)
          Compress-Archive -LiteralPath $env:BUNDLE_DIR -DestinationPath $OutFile }
        & $env:WRAPPER -Scope user -Agent claude ${target ? "-TargetDir 'custom path'" : ''}`;
      execFileSync('pwsh', ['-NoProfile', '-NonInteractive', '-Command', script], { cwd: dir, env });
    } else {
      env.ARCHIVE = path.join(dir, 'fixture.tar.gz');
      execFileSync('tar', ['-czf', env.ARCHIVE, 'bundle'], { cwd: dir });
      fs.writeFileSync(path.join(dir, 'curl'), '#!/bin/sh\ncp "$ARCHIVE" "$4"\n', { mode: 0o755 });
      env.PATH = dir + path.delimiter + process.env.PATH;
      execFileSync('bash', [path.join(root, 'install.sh'), 'claude', 'user', ...(target ? ['custom path'] : [])], { cwd: dir, env });
    }
    return JSON.parse(fs.readFileSync(env.ARGS_LOG));
  };
  const expected = ['install', '--agent', 'claude', '--scope', 'user'];
  assert.deepEqual(run(false), expected);
  assert.deepEqual(run(true), [...expected, '--target', 'custom path']);
});
