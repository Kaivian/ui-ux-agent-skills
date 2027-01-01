import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { getRepoRoot, parseFrontmatter } from '../scripts/lib/frontmatter.mjs';
import { buildIndexData } from '../scripts/generate-index.mjs';
import { validateRepository } from '../scripts/validate.mjs';
import { buildSite } from '../scripts/build-site.mjs';
import { installForAgents } from '../bin/cli.mjs';

const REPO_ROOT = getRepoRoot(import.meta.url);

test('validateRepository passes with zero errors', () => {
  const result = validateRepository(REPO_ROOT);
  assert.equal(
    result.valid,
    true,
    `Expected valid repository, errors: ${result.errors.join('; ')}`,
  );
  assert.equal(result.errors.length, 0);
});

test('parseFrontmatter preserves literal blocks, folds folded blocks, and handles quoted commas in arrays', () => {
  const md = `---
name: sample
literal: |
  line one
  line two
folded: >-
  word one
  word two
globs: ["src/*.tsx", "docs/{a,b}.mdx", 'plain/*.css']
---

Body text
`;
  const parsed = parseFrontmatter(md);
  assert.equal(parsed.hasFrontmatter, true);
  assert.equal(parsed.data.name, 'sample');
  assert.equal(parsed.data.literal, 'line one\nline two\n');
  assert.equal(parsed.data.folded, 'word one word two');
  assert.deepEqual(parsed.data.globs, ['src/*.tsx', 'docs/{a,b}.mdx', 'plain/*.css']);
  assert.equal(parsed.body.trim(), 'Body text');
});

test('skills-index.json matches buildIndexData()', () => {
  const expected = `${JSON.stringify(buildIndexData(REPO_ROOT), null, 2)}\n`;
  const actual = fs
    .readFileSync(path.join(REPO_ROOT, 'skills-index.json'), 'utf8')
    .replace(/\r\n/g, '\n');
  assert.equal(actual, expected);
});

test('buildSite generates SEO files and static catalog', () => {
  const tmpSiteDir = fs.mkdtempSync(path.join(os.tmpdir(), 'uiux-site-pkg-'));
  try {
    const { outDir } = buildSite(REPO_ROOT, { outDir: tmpSiteDir });
    for (const file of [
      'index.html',
      'skills-index.json',
      'marketplace.json',
      'logo.svg',
      'style.css',
      'catalog.js',
      'sitemap.xml',
      'robots.txt',
    ]) {
      assert.equal(
        fs.existsSync(path.join(outDir, file)),
        true,
        `Expected site-dist/${file} to exist`,
      );
    }
    const html = fs.readFileSync(path.join(outDir, 'index.html'), 'utf8');
    assert.match(html, /application\/ld\+json/);
    const index = buildIndexData(REPO_ROOT);
    const source = index.repository.replace(/\.git$/, '') + '/blob/main/';
    for (const entry of [...index.skills, ...index.commands]) {
      for (const file of [entry.path, ...(entry.references || [])]) {
        assert.ok(html.includes(`href="${source}${file}"`), `Missing catalog link for ${file}`);
        assert.ok(fs.existsSync(path.join(REPO_ROOT, file)), `Missing catalog source ${file}`);
      }
    }
    assert.doesNotMatch(html, /[\p{Emoji_Presentation}\uFE0F\u20E3]/u);
  } finally {
    fs.rmSync(tmpSiteDir, { recursive: true, force: true, maxRetries: 3, retryDelay: 100 });
  }
});

test('CLI installer deploys cleanly across all supported agents in project scope', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'uiux-proj-'));
  try {
    const res = installForAgents({
      agents: ['all'],
      scope: 'project',
      targetDir: tmpDir,
      repoRoot: REPO_ROOT,
    });
    assert.equal(res.actions.length, 7);

    const expectedPaths = [
      '.agents/skills/ui-design-system/SKILL.md',
      '.agents/rules/ui-ux-agent-skills.md',
      '.claude/skills/a11y-wcag-audit/SKILL.md',
      '.claude/commands/ui-audit.md',
      '.cursor/rules/ui-ux-craft.mdc',
      '.cursor/skills/ux-audit-heuristics/SKILL.md',
      '.gemini/skills/responsive-layout-craft/SKILL.md',
      '.github/skills/micro-interactions-motion/SKILL.md',
      '.github/instructions/ui-ux-agent-skills.instructions.md',
      '.github/prompts/design-form.prompt.md',
      '.github/agents/ui-architect.agent.md',
      '.gemini/commands/design-nav.toml',
      '.windsurf/skills/ui-component-architecture/SKILL.md',
      '.windsurf/workflows/ai-ux.md',
      'AGENTS.md',
      'GEMINI.md',
    ];
    for (const rel of expectedPaths) {
      assert.equal(
        fs.existsSync(path.join(tmpDir, rel)),
        true,
        `Missing installed project file: ${rel}`,
      );
    }
    for (const command of buildIndexData(REPO_ROOT).commands) {
      const source = fs.readFileSync(path.join(REPO_ROOT, command.path), 'utf8');
      for (const target of ['.claude', '.cursor']) {
        assert.equal(fs.readFileSync(path.join(tmpDir, target, command.path), 'utf8'), source);
        assert.doesNotMatch(source, /`(?:\.\/)?skills\//, 'Command assumes a repository-root skills folder');
        const skillDirs = fs.readdirSync(path.join(tmpDir, target, 'skills'))
          .filter(name => source.includes('`' + name + '`'));
        assert.ok(skillDirs.length, `No installed skill named by ${command.path}`);
        for (const [, ref] of source.matchAll(/`(references\/[^\s`]+\.md)`/g)) {
          assert.ok(skillDirs.some(name => fs.existsSync(path.join(tmpDir, target, 'skills', name, ref))), ref);
        }
      }
    }
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('CLI installer deploys user-scoped Antigravity & Gemini bundles cleanly', () => {
  const tmpHome = fs.mkdtempSync(path.join(os.tmpdir(), 'uiux-user-'));
  try {
    installForAgents({
      agents: ['antigravity', 'gemini', 'claude', 'cursor', 'codex'],
      scope: 'user',
      targetDir: tmpHome,
      repoRoot: REPO_ROOT,
    });

    assert.equal(
      fs.existsSync(
        path.join(
          tmpHome,
          '.gemini/config/plugins/ui-ux-agent-skills/plugin.json',
        ),
      ),
      true,
    );
    assert.equal(
      fs.existsSync(
        path.join(
          tmpHome,
          '.gemini/config/plugins/ui-ux-agent-skills/mcp_config.json',
        ),
      ),
      true,
    );
    assert.equal(
      fs.existsSync(
        path.join(
          tmpHome,
          '.gemini/config/plugins/ui-ux-agent-skills/bin/mcp.mjs',
        ),
      ),
      true,
    );
    assert.equal(
      fs.existsSync(
        path.join(
          tmpHome,
          '.gemini/extensions/ui-ux-agent-skills/gemini-extension.json',
        ),
      ),
      true,
    );
    assert.equal(
      fs.existsSync(path.join(tmpHome, '.claude/skills/ui-design-system/SKILL.md')),
      true,
    );
    assert.equal(
      fs.existsSync(path.join(tmpHome, '.cursor/rules/accessibility-wcag.mdc')),
      true,
    );
    assert.equal(
      fs.existsSync(path.join(tmpHome, '.agents/skills/ui-design-system/SKILL.md')),
      true,
    );
  } finally {
    fs.rmSync(tmpHome, { recursive: true, force: true });
  }
});
