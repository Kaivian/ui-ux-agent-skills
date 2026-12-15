import { execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { getRepoRoot, readJson } from './lib/frontmatter.mjs';
import { buildAgentAdapters } from './lib/adapters.mjs';

function copyTree(src, dest) {
  if (!fs.existsSync(src)) return;
  const stat = fs.statSync(src);
  if (stat.isFile()) {
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.copyFileSync(src, dest);
    return;
  }
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    copyTree(path.join(src, entry.name), path.join(dest, entry.name));
  }
}

function sha256File(filePath) {
  const hash = crypto.createHash('sha256');
  hash.update(fs.readFileSync(filePath));
  return hash.digest('hex');
}

function createTarGz(stageParent, folderName, outFile) {
  execFileSync('tar', ['-czf', outFile, '-C', stageParent, folderName], {
    stdio: 'pipe',
  });
}

export function packageReleases(rootDir = getRepoRoot(import.meta.url)) {
  const pkg = readJson(path.join(rootDir, 'package.json'));
  const version = pkg.version;
  const distDir = path.join(rootDir, 'dist');
  const stageRoot = path.join(distDir, 'stage');

  fs.rmSync(distDir, { recursive: true, force: true });
  fs.mkdirSync(stageRoot, { recursive: true });

  const bundles = {
    antigravity: [
      'plugin.json',
      'hooks.json',
      'mcp_config.json',
      'assets',
      'rules',
      'skills',
      'agents',
      'bin/mcp.mjs',
      'scripts/hooks',
      'scripts/lib/frontmatter.mjs',
      'README.md',
      'LICENSE',
    ],
    'claude-code': [
      '.claude-plugin',
      '.mcp.json',
      'hooks',
      'skills',
      'agents',
      'commands',
      'bin/mcp.mjs',
      'scripts/hooks',
      'scripts/lib/frontmatter.mjs',
      'AGENTS.md',
      'README.md',
      'LICENSE',
    ],
    cursor: [
      '.cursor-plugin',
      '.mcp.json',
      '.cursor',
      'assets',
      'skills',
      'agents',
      'commands',
      'bin/mcp.mjs',
      'scripts/lib/frontmatter.mjs',
      'README.md',
      'LICENSE',
    ],
    codex: [
      '.agents',
      '.codex-plugin',
      'skills',
      'AGENTS.md',
      'README.md',
      'LICENSE',
    ],
    gemini: [
      'gemini-extension.json',
      'GEMINI.md',
      'skills',
      'README.md',
      'LICENSE',
    ],
    copilot: [
      'skills',
      'README.md',
      'LICENSE',
    ],
    windsurf: [
      'skills',
      'README.md',
      'LICENSE',
    ],
    universal: [
      'package.json',
      'plugin.json',
      'hooks.json',
      'hooks',
      'mcp_config.json',
      '.mcp.json',
      '.claude-plugin',
      '.cursor-plugin',
      '.cursor',
      '.agents',
      '.codex-plugin',
      'gemini-extension.json',
      'skills-index.json',
      'AGENTS.md',
      'GEMINI.md',
      'rules',
      'skills',
      'agents',
      'commands',
      'assets',
      'bin',
      'scripts',
      'install.sh',
      'install.ps1',
      'README.md',
      'LICENSE',
    ],
  };

  const adapters = buildAgentAdapters(rootDir);
  const artifacts = [];
  for (const [bundleName, items] of Object.entries(bundles)) {
    const folderName = `${pkg.name}-${bundleName}-v${version}`;
    const bundleStage = path.join(stageRoot, folderName);
    for (const item of items) {
      copyTree(path.join(rootDir, item), path.join(bundleStage, item));
    }

    const writeAdapterFile = (relDest, content) => {
      const dest = path.join(bundleStage, relDest);
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      fs.writeFileSync(dest, content);
    };
    if (bundleName === 'gemini') {
      for (const cmd of adapters.geminiCommands) writeAdapterFile(cmd.relDest, cmd.content);
    } else if (bundleName === 'copilot') {
      writeAdapterFile(path.join('.github', 'instructions', `${pkg.name}.instructions.md`), adapters.copilotInstructions);
      for (const p of adapters.copilotPrompts) writeAdapterFile(path.join('.github', p.relDest), p.content);
      for (const a of adapters.copilotAgents) writeAdapterFile(path.join('.github', a.relDest), a.content);
    } else if (bundleName === 'windsurf') {
      copyTree(path.join(rootDir, 'rules', 'AGENTS.md'), path.join(bundleStage, '.windsurf', 'rules', `${pkg.name}.md`));
      for (const w of adapters.windsurfWorkflows) writeAdapterFile(path.join('.windsurf', w.relDest), w.content);
    }

    const archiveName = `${folderName}.tar.gz`;
    const archivePath = path.join(distDir, archiveName);
    createTarGz(stageRoot, folderName, archivePath);
    artifacts.push({
      name: archiveName,
      path: archivePath,
      sha256: sha256File(archivePath),
    });
  }

  fs.rmSync(stageRoot, { recursive: true, force: true });

  const sumsContent = `${artifacts.map((a) => `${a.sha256}  ${a.name}`).join('\n')}\n`;
  const sumsPath = path.join(distDir, 'SHA256SUMS.txt');
  fs.writeFileSync(sumsPath, sumsContent, 'utf8');

  return { distDir, artifacts, sumsPath };
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href
) {
  const result = packageReleases();
  console.log(`Packaged ${result.artifacts.length} release bundles in ${result.distDir}:`);
  for (const art of result.artifacts) {
    console.log(`  - ${art.name} (${art.sha256})`);
  }
}
