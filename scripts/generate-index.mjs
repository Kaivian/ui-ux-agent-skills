import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import {
  getRepoRoot,
  listFiles,
  listSubdirs,
  parseFrontmatter,
  readJson,
} from './lib/frontmatter.mjs';

export function buildIndexData(rootDir = getRepoRoot(import.meta.url)) {
  const pkg = readJson(path.join(rootDir, 'package.json'));
  const plugin = readJson(path.join(rootDir, 'plugin.json'));

  const skillsDir = path.join(rootDir, 'skills');
  const skills = listSubdirs(skillsDir).map((slug) => {
    const skillPath = path.join(skillsDir, slug, 'SKILL.md');
    const content = fs.readFileSync(skillPath, 'utf8');
    const { data } = parseFrontmatter(content);
    const refsDir = path.join(skillsDir, slug, 'references');
    const references = listFiles(refsDir, '.md').map(
      (file) => `skills/${slug}/references/${file}`,
    );

    return {
      id: data.name || slug,
      name: data.name || slug,
      displayName: data.metadata?.['display-name'] || data.name || slug,
      summary: data.metadata?.summary || data.description || '',
      description: data.description || '',
      license: data.license || pkg.license || 'MIT',
      category: data.metadata?.category || 'ui-ux',
      tags: String(data.metadata?.tags ?? '').split(',').map(tag => tag.trim()).filter(Boolean),
      version: String(data.metadata?.version || pkg.version),
      author: data.metadata?.author || pkg.author?.name || 'Kaivian',
      path: `skills/${slug}/SKILL.md`,
      trigger: `/${data.name || slug}`,
      references,
    };
  });

  const agentsDir = path.join(rootDir, 'agents');
  const agents = listFiles(agentsDir, '.md').map((file) => {
    const content = fs.readFileSync(path.join(agentsDir, file), 'utf8');
    const { data } = parseFrontmatter(content);
    return {
      id: data.name || file.replace(/\.md$/, ''),
      name: data.name || file.replace(/\.md$/, ''),
      description: data.description || '',
      path: `agents/${file}`,
    };
  });

  const commandsDir = path.join(rootDir, 'commands');
  const commands = listFiles(commandsDir, '.md').map((file) => {
    const content = fs.readFileSync(path.join(commandsDir, file), 'utf8');
    const { data } = parseFrontmatter(content);
    const id = file.replace(/\.md$/, '');
    return {
      id,
      command: `/${id}`,
      description: data.description || '',
      path: `commands/${file}`,
    };
  });

  const cursorRulesDir = path.join(rootDir, '.cursor', 'rules');
  const cursorRules = listFiles(cursorRulesDir, '.mdc').map((file) => {
    const content = fs.readFileSync(path.join(cursorRulesDir, file), 'utf8');
    const { data } = parseFrontmatter(content);
    return {
      id: file.replace(/\.mdc$/, ''),
      description: data.description || '',
      globs: Array.isArray(data.globs) ? data.globs : [],
      alwaysApply: Boolean(data.alwaysApply),
      path: `.cursor/rules/${file}`,
    };
  });

  return {
    $schema: 'https://agentskills.io/schemas/skills-index-v1.json',
    name: plugin.name,
    displayName: plugin.displayName,
    version: pkg.version,
    description: pkg.description,
    homepage: pkg.homepage,
    repository:
      typeof pkg.repository === 'string' ? pkg.repository : pkg.repository?.url,
    license: pkg.license,
    author: plugin.author,
    keywords: pkg.keywords || [],
    supportedAgents: [
      'claude-code',
      'cursor',
      'openai-codex',
      'antigravity',
      'gemini-cli',
      'github-copilot',
      'windsurf',
      'skills-sh',
    ],
    manifests: {
      antigravity: 'plugin.json',
      claudeMarketplace: '.claude-plugin/marketplace.json',
      claudePlugin: '.claude-plugin/plugin.json',
      cursorMarketplace: '.cursor-plugin/marketplace.json',
      cursorPlugin: '.cursor-plugin/plugin.json',
      codexMarketplace: '.agents/plugins/marketplace.json',
      codexPlugin: '.codex-plugin/plugin.json',
      geminiExtension: 'gemini-extension.json',
    },
    skills,
    agents,
    commands,
    rules: {
      universal: 'AGENTS.md',
      antigravity: 'rules/AGENTS.md',
      gemini: 'GEMINI.md',
      cursor: cursorRules,
    },
  };
}

export function writeIndexFile(rootDir = getRepoRoot(import.meta.url)) {
  const indexData = buildIndexData(rootDir);
  const outputPath = path.join(rootDir, 'skills-index.json');
  const serialized = `${JSON.stringify(indexData, null, 2)}\n`;
  fs.writeFileSync(outputPath, serialized, 'utf8');
  return { outputPath, serialized, indexData };
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href
) {
  const rootDir = getRepoRoot(import.meta.url);
  const checkOnly = process.argv.includes('--check');
  const indexPath = path.join(rootDir, 'skills-index.json');
  const expected = `${JSON.stringify(buildIndexData(rootDir), null, 2)}\n`;

  if (checkOnly) {
    if (!fs.existsSync(indexPath)) {
      console.error('skills-index.json is missing. Run: npm run build:index');
      process.exit(1);
    }
    const actual = fs.readFileSync(indexPath, 'utf8').replace(/\r\n/g, '\n');
    if (actual !== expected) {
      console.error(
        'skills-index.json is out of date. Run: npm run build:index',
      );
      process.exit(1);
    }
    console.log('skills-index.json is up to date.');
  } else {
    writeIndexFile(rootDir);
    console.log('Generated skills-index.json successfully.');
  }
}
