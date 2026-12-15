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
import { buildIndexData } from './generate-index.mjs';

const ANTIGRAVITY_ALLOWED_PLUGIN_KEYS = new Set([
  'name',
  'displayName',
  'version',
  'description',
  'author',
  'homepage',
  'repository',
  'logo',
  'suggestedPrompts',
  'disabled',
]);

const CURSOR_MARKETPLACE_ITEM_ALLOWED_KEYS = new Set([
  'name',
  'source',
  'description',
  'minClientVersions',
]);

const SKILL_NAME_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const EMOJI_RE = /[\p{Emoji_Presentation}\uFE0F\u20E3]/u;
const LF_CHECK_EXTS = new Set(['.json', '.mjs', '.js', '.md', '.mdc', '.yml', '.svg', '.sh', '.css']);
const SKIP_DIRS = new Set(['.git', 'node_modules', 'site-dist', '.tmp', 'dist', 'qa', 'assets']);

function assert(errors, condition, message) {
  if (!condition) {
    errors.push(message);
  }
}

function resolveRelativeAsset(rootDir, relPath) {
  return path.resolve(rootDir, relPath.replace(/^\.\//, ''));
}

function stripFencedCode(markdown) {
  return markdown.replace(/^```[\s\S]*?^```/gm, '');
}

function slugifyHeading(heading) {
  return heading
    .toLowerCase()
    .replace(/<[^>]+>/g, '')
    .replace(/[`*_~]/g, '')
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-');
}

function extractHeadingSlugs(markdown) {
  const slugs = new Set();
  const counts = new Map();
  for (const line of stripFencedCode(markdown).split('\n')) {
    const match = line.match(/^#{1,6}\s+(.+?)\s*#*$/);
    if (!match) continue;
    const base = slugifyHeading(match[1]);
    if (!base) continue;
    const seen = counts.get(base) || 0;
    counts.set(base, seen + 1);
    slugs.add(seen === 0 ? base : `${base}-${seen}`);
  }
  return slugs;
}

function walkFiles(dir, predicate, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP_DIRS.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkFiles(full, predicate, out);
    } else if (entry.isFile() && predicate(full, entry.name)) {
      out.push(full);
    }
  }
  return out;
}

function checkMarkdownLinksAndAnchors(errors, rootDir, filePath) {
  const relFile = path.relative(rootDir, filePath).replaceAll('\\', '/');
  const raw = fs.readFileSync(filePath, 'utf8');
  const content = stripFencedCode(raw);
  const linkMatches = content.matchAll(/\[[^\]]+\]\(([^)\s]+)\)/g);
  for (const match of linkMatches) {
    const href = match[1];
    if (/^(?:https?:|mailto:|#)/.test(href)) {
      if (href.startsWith('#')) {
        const anchor = href.slice(1);
        const slugs = extractHeadingSlugs(raw);
        assert(errors, slugs.has(anchor), `${relFile} broken heading anchor: ${href}`);
      }
      continue;
    }
    const [targetRel, anchor] = href.split('#');
    const resolved = path.resolve(path.dirname(filePath), targetRel);
    assert(errors, fs.existsSync(resolved), `${relFile} broken relative link: ${href}`);
    if (anchor && fs.existsSync(resolved) && resolved.endsWith('.md')) {
      const targetSlugs = extractHeadingSlugs(fs.readFileSync(resolved, 'utf8'));
      assert(errors, targetSlugs.has(anchor), `${relFile} broken heading anchor: ${href}`);
    }
  }
}

export function validateRepository(rootDir = getRepoRoot(import.meta.url)) {
  const errors = [];
  const checks = [];

  const checkJson = (relPath) => {
    const absPath = path.join(rootDir, relPath);
    if (!fs.existsSync(absPath)) {
      errors.push(`Missing required JSON file: ${relPath}`);
      return null;
    }
    try {
      const data = readJson(absPath);
      checks.push(`Parsed ${relPath}`);
      return data;
    } catch (err) {
      errors.push(`Invalid JSON in ${relPath}: ${err.message}`);
      return null;
    }
  };

  const pkg = checkJson('package.json');
  const agyPlugin = checkJson('plugin.json');
  const claudeMarketplace = checkJson('.claude-plugin/marketplace.json');
  const claudePlugin = checkJson('.claude-plugin/plugin.json');
  const cursorMarketplace = checkJson('.cursor-plugin/marketplace.json');
  const cursorPlugin = checkJson('.cursor-plugin/plugin.json');
  const codexMarketplace = checkJson('.agents/plugins/marketplace.json');
  const codexPlugin = checkJson('.codex-plugin/plugin.json');
  const geminiExt = checkJson('gemini-extension.json');

  if (!pkg) {
    return { valid: false, errors, checks };
  }

  const version = pkg.version;
  assert(
    errors,
    typeof version === 'string' && /^\d+\.\d+\.\d+/.test(version),
    'package.json version must be a valid semver string',
  );
  assert(
    errors,
    !pkg.dependencies && !pkg.devDependencies,
    'package.json must have zero external dependencies/devDependencies',
  );

  // Version parity across manifests
  const versioned = [
    ['plugin.json', agyPlugin?.version],
    ['.claude-plugin/marketplace.json', claudeMarketplace?.version],
    ['.claude-plugin/marketplace.json#plugins[0]', claudeMarketplace?.plugins?.[0]?.version],
    ['.claude-plugin/plugin.json', claudePlugin?.version],
    ['.cursor-plugin/plugin.json', cursorPlugin?.version],
    ['.agents/plugins/marketplace.json#plugins[0]', codexMarketplace?.plugins?.[0]?.version],
    ['.codex-plugin/plugin.json', codexPlugin?.version],
    ['gemini-extension.json', geminiExt?.version],
  ];
  for (const [label, foundVersion] of versioned) {
    assert(
      errors,
      foundVersion === version,
      `${label} version (${foundVersion}) must match package.json (${version})`,
    );
  }

  // Validate Antigravity plugin.json strict schema
  if (agyPlugin) {
    for (const key of Object.keys(agyPlugin)) {
      assert(
        errors,
        ANTIGRAVITY_ALLOWED_PLUGIN_KEYS.has(key),
        `plugin.json contains unsupported top-level key "${key}"`,
      );
    }
    assert(
      errors,
      SKILL_NAME_RE.test(agyPlugin.name || ''),
      'plugin.json name must be lowercase kebab-case',
    );
    assert(
      errors,
      typeof agyPlugin.description === 'string' && agyPlugin.description.length > 20,
      'plugin.json description must be non-empty',
    );
    if (agyPlugin.logo) {
      assert(
        errors,
        /\.(png|svg|jpg|jpeg|webp)$/.test(agyPlugin.logo) &&
          !agyPlugin.logo.startsWith('http'),
        'plugin.json logo must be a relative image asset path',
      );
      assert(
        errors,
        fs.existsSync(resolveRelativeAsset(rootDir, agyPlugin.logo)),
        `plugin.json logo file missing: ${agyPlugin.logo}`,
      );
    }
    if (Array.isArray(agyPlugin.suggestedPrompts)) {
      assert(
        errors,
        agyPlugin.suggestedPrompts.length === 3 &&
          agyPlugin.suggestedPrompts.every(
            (item) => typeof item === 'string' && item.trim().length > 0,
          ),
        'plugin.json suggestedPrompts should contain 3 non-empty prompts',
      );
    }
    checks.push('Validated Antigravity plugin.json');
  }

  // Validate Claude Code manifests
  if (claudeMarketplace && claudePlugin) {
    assert(
      errors,
      Boolean(claudeMarketplace.name && claudeMarketplace.owner?.name),
      '.claude-plugin/marketplace.json requires name and owner.name',
    );
    const entry = claudeMarketplace.plugins?.[0];
    assert(
      errors,
      entry?.name === claudePlugin.name && entry?.source === './',
      '.claude-plugin/marketplace.json plugins[0] must match .claude-plugin/plugin.json and point to "./"',
    );
    checks.push('Validated Claude Code plugin & marketplace manifests');
  }

  // Validate Cursor manifests (strict additionalProperties check)
  if (cursorMarketplace && cursorPlugin) {
    assert(
      errors,
      Boolean(cursorMarketplace.name && Array.isArray(cursorMarketplace.plugins)),
      '.cursor-plugin/marketplace.json requires name and plugins array',
    );
    for (const item of cursorMarketplace.plugins || []) {
      for (const key of Object.keys(item)) {
        assert(
          errors,
          CURSOR_MARKETPLACE_ITEM_ALLOWED_KEYS.has(key),
          `.cursor-plugin/marketplace.json plugin entry has disallowed key "${key}"`,
        );
      }
      assert(
        errors,
        item.name === cursorPlugin.name &&
          fs.existsSync(resolveRelativeAsset(rootDir, item.source || '')),
        '.cursor-plugin/marketplace.json plugin entry must match plugin name and valid source',
      );
    }
    checks.push('Validated Cursor plugin & marketplace manifests');
  }

  // Validate Codex & Gemini manifests
  if (codexMarketplace && codexPlugin) {
    const codexItem = codexMarketplace.plugins?.[0];
    assert(
      errors,
      Boolean(codexItem?.name) && codexItem.name === codexPlugin.name && codexItem.source?.source === 'local' &&
        typeof codexItem.source.path === 'string' && codexItem.source.path.startsWith('./') &&
        fs.existsSync(resolveRelativeAsset(rootDir, codexItem.source.path)),
      '.agents/plugins/marketplace.json must identify the plugin and a typed local source.path',
    );
    assert(errors, ['ON_INSTALL', 'ON_USE'].includes(codexItem?.policy?.authentication),
      '.agents/plugins/marketplace.json authentication must be ON_INSTALL or ON_USE');
    assert(
      errors,
      fs.existsSync(resolveRelativeAsset(rootDir, codexPlugin.skills || '')),
      '.codex-plugin/plugin.json skills path must exist',
    );
    checks.push('Validated Codex plugin & marketplace manifests');
  }

  if (geminiExt) {
    assert(
      errors,
      geminiExt.name === pkg.name &&
        fs.existsSync(resolveRelativeAsset(rootDir, geminiExt.contextFileName || '')),
      'gemini-extension.json name must match package.json and contextFileName must exist',
    );
    checks.push('Validated gemini-extension.json');
  }

  // Validate rules
  const agyRulesPath = path.join(rootDir, 'rules', 'AGENTS.md');
  assert(errors, fs.existsSync(agyRulesPath), 'Missing rules/AGENTS.md');
  if (fs.existsSync(agyRulesPath)) {
    const rawRules = fs.readFileSync(agyRulesPath, 'utf8');
    assert(
      errors,
      !parseFrontmatter(rawRules).hasFrontmatter,
      'rules/AGENTS.md must NOT contain YAML frontmatter',
    );
    assert(
      errors,
      Buffer.byteLength(rawRules, 'utf8') <= 20000,
      'rules/AGENTS.md must stay <= 20,000 bytes for Antigravity budget safety',
    );
  }
  assert(
    errors,
    fs.existsSync(path.join(rootDir, 'AGENTS.md')),
    'Missing root AGENTS.md',
  );
  assert(
    errors,
    fs.existsSync(path.join(rootDir, 'GEMINI.md')),
    'Missing root GEMINI.md',
  );

  const cursorRuleFiles = listFiles(path.join(rootDir, '.cursor', 'rules'), '.mdc');
  assert(
    errors,
    cursorRuleFiles.length > 0,
    'Expected at least one .cursor/rules/*.mdc file',
  );
  for (const file of cursorRuleFiles) {
    const mdcPath = path.join(rootDir, '.cursor', 'rules', file);
    const { hasFrontmatter, data } = parseFrontmatter(
      fs.readFileSync(mdcPath, 'utf8'),
    );
    assert(
      errors,
      hasFrontmatter &&
        typeof data.description === 'string' &&
        Array.isArray(data.globs) &&
        typeof data.alwaysApply === 'boolean',
      `.cursor/rules/${file} requires description, globs[], and boolean alwaysApply`,
    );
  }
  checks.push(`Validated ${cursorRuleFiles.length} Cursor .mdc rule(s)`);

  // Validate skills & relative links
  const skillsDir = path.join(rootDir, 'skills');
  const skillDirs = listSubdirs(skillsDir);
  assert(errors, skillDirs.length >= 1, 'Expected at least one skill in skills/');

  for (const dirName of skillDirs) {
    const skillFolder = path.join(skillsDir, dirName);
    const skillMdPath = path.join(skillFolder, 'SKILL.md');
    assert(errors, fs.existsSync(skillMdPath), `Missing skills/${dirName}/SKILL.md`);
    if (!fs.existsSync(skillMdPath)) continue;

    const raw = fs.readFileSync(skillMdPath, 'utf8');
    const lineCount = raw.split(/\r?\n/).length;
    assert(
      errors,
      lineCount <= 180,
      `skills/${dirName}/SKILL.md exceeds progressive-disclosure budget (${lineCount} > 180 lines)`,
    );
    const { hasFrontmatter, data } = parseFrontmatter(raw);
    assert(
      errors,
      hasFrontmatter,
      `skills/${dirName}/SKILL.md is missing YAML frontmatter`,
    );
    assert(
      errors,
      data.name === dirName,
      `skills/${dirName}/SKILL.md frontmatter name "${data.name}" must match directory "${dirName}"`,
    );
    assert(
      errors,
      typeof data.name === 'string' &&
        data.name.length <= 64 &&
        SKILL_NAME_RE.test(data.name),
      `skills/${dirName}/SKILL.md invalid skill name`,
    );
    assert(
      errors,
      typeof data.description === 'string' &&
        data.description.trim().length > 20 &&
        data.description.length <= 1024,
      `skills/${dirName}/SKILL.md description must be 21..1024 chars`,
    );

    if (data.metadata !== undefined) {
      assert(errors, data.metadata !== null && typeof data.metadata === 'object' &&
        !Array.isArray(data.metadata) && Object.values(data.metadata).every(value => typeof value === 'string'),
        `skills/${dirName}/SKILL.md metadata values must be strings`);
    }
    const skillMarkdownFiles = walkFiles(skillFolder, (full, name) => name.endsWith('.md'));
    for (const mdFile of skillMarkdownFiles) {
      checkMarkdownLinksAndAnchors(errors, rootDir, mdFile);
    }
  }
  checks.push(`Validated ${skillDirs.length} skills, progressive budgets, and local reference links`);

  // Validate catalog parity across AGENTS.md and GEMINI.md
  for (const contextFile of ['AGENTS.md', 'GEMINI.md']) {
    const contextPath = path.join(rootDir, contextFile);
    if (!fs.existsSync(contextPath)) continue;
    const contextText = fs.readFileSync(contextPath, 'utf8');
    for (const dirName of skillDirs) {
      assert(
        errors,
        contextText.includes(`\`${dirName}\``),
        `${contextFile} must reference skill \`${dirName}\``,
      );
    }
  }
  checks.push('Verified AGENTS.md and GEMINI.md skill catalog parity');

  // Validate agents & commands
  const agentFiles = listFiles(path.join(rootDir, 'agents'), '.md');
  assert(errors, agentFiles.length >= 1, 'Expected at least one agent in agents/');
  for (const file of agentFiles) {
    const agentPath = path.join(rootDir, 'agents', file);
    const { hasFrontmatter, data } = parseFrontmatter(
      fs.readFileSync(agentPath, 'utf8'),
    );
    assert(
      errors,
      hasFrontmatter && Boolean(data.name && data.description),
      `agents/${file} requires name and description frontmatter`,
    );
    checkMarkdownLinksAndAnchors(errors, rootDir, agentPath);
  }

  const commandFiles = listFiles(path.join(rootDir, 'commands'), '.md');
  assert(
    errors,
    commandFiles.length >= 1,
    'Expected at least one command in commands/',
  );
  for (const file of commandFiles) {
    const commandPath = path.join(rootDir, 'commands', file);
    const { hasFrontmatter, data } = parseFrontmatter(
      fs.readFileSync(commandPath, 'utf8'),
    );
    assert(
      errors,
      hasFrontmatter && Boolean(data.description),
      `commands/${file} requires description frontmatter`,
    );
    checkMarkdownLinksAndAnchors(errors, rootDir, commandPath);
  }
  const readmePath = path.join(rootDir, 'README.md');
  if (fs.existsSync(readmePath)) {
    checkMarkdownLinksAndAnchors(errors, rootDir, readmePath);
  }
  checks.push(
    `Validated ${agentFiles.length} subagents and ${commandFiles.length} slash commands`,
  );

  // Validate LF line endings and zero-emoji discipline
  const textFiles = walkFiles(rootDir, (full, name) => LF_CHECK_EXTS.has(path.extname(name)));
  for (const file of textFiles) {
    const rel = path.relative(rootDir, file).replaceAll('\\', '/');
    const buf = fs.readFileSync(file);
    assert(errors, !buf.includes('\r\n'), `${rel} must use LF line endings (not CRLF)`);
  }
  const uiContentFiles = [
    ...walkFiles(path.join(rootDir, 'skills'), (f, n) => n.endsWith('.md')),
    ...walkFiles(path.join(rootDir, 'commands'), (f, n) => n.endsWith('.md')),
    ...walkFiles(path.join(rootDir, 'agents'), (f, n) => n.endsWith('.md')),
    ...walkFiles(path.join(rootDir, 'rules'), (f, n) => n.endsWith('.md')),
    ...walkFiles(path.join(rootDir, '.cursor', 'rules'), (f, n) => n.endsWith('.mdc')),
    ...walkFiles(path.join(rootDir, 'scripts', 'site'), () => true),
    ...['AGENTS.md', 'GEMINI.md'].map((f) => path.join(rootDir, f)).filter((f) => fs.existsSync(f)),
  ];
  for (const file of uiContentFiles) {
    const rel = path.relative(rootDir, file).replaceAll('\\', '/');
    const text = fs.readFileSync(file, 'utf8');
    assert(errors, !EMOJI_RE.test(text), `${rel} contains disallowed emoji characters`);
  }
  checks.push('Verified LF line endings and zero-emoji compliance');

  // Validate Antigravity & Claude Code lifecycle hook manifests
  const AGY_HOOK_EVENTS = new Set(['SessionStart', 'PreToolUse', 'PostToolUse', 'PreInvocation', 'PostInvocation', 'Stop']);
  const agyHooksPath = path.join(rootDir, 'hooks.json');
  assert(errors, fs.existsSync(agyHooksPath), 'Missing root hooks.json for Antigravity plugin');
  if (fs.existsSync(agyHooksPath)) {
    const agyHooks = checkJson('hooks.json');
    if (agyHooks) {
      for (const [hookName, cfg] of Object.entries(agyHooks)) {
        assert(errors, cfg && typeof cfg === 'object', `hooks.json entry "${hookName}" must be an object`);
        for (const [ev, list] of Object.entries(cfg || {})) {
          if (ev === 'enabled') {
            assert(errors, typeof list === 'boolean', `hooks.json "${hookName}.enabled" must be boolean`);
            continue;
          }
          assert(errors, AGY_HOOK_EVENTS.has(ev), `hooks.json "${hookName}" has unsupported event "${ev}"`);
          assert(errors, Array.isArray(list), `hooks.json "${hookName}.${ev}" must be an array`);
          for (const group of Array.isArray(list) ? list : []) {
            const handlers = group.hooks || [group];
            for (const handler of handlers) {
              if (typeof handler.command === 'string') {
                const match = handler.command.match(/\.\/([^\s"']+\.mjs)/);
                if (match) {
                  assert(
                    errors,
                    fs.existsSync(path.join(rootDir, match[1])),
                    `hooks.json references missing script: ${match[1]}`,
                  );
                }
              }
            }
          }
        }
      }
      checks.push('Validated Antigravity hooks.json');
    }
  }

  const claudeHooksPath = path.join(rootDir, 'hooks', 'hooks.json');
  assert(errors, fs.existsSync(claudeHooksPath), 'Missing hooks/hooks.json for Claude Code plugin');
  if (fs.existsSync(claudeHooksPath)) {
    const claudeHooks = checkJson('hooks/hooks.json');
    if (claudeHooks) {
      assert(errors, claudeHooks.hooks && typeof claudeHooks.hooks === 'object', 'hooks/hooks.json requires hooks object');
      for (const groups of Object.values(claudeHooks.hooks || {})) {
        assert(errors, Array.isArray(groups), 'hooks/hooks.json event entries must be arrays');
        for (const group of Array.isArray(groups) ? groups : []) {
          for (const handler of group.hooks || []) {
            if (typeof handler.command === 'string') {
              const match = handler.command.match(/\$\{CLAUDE_PLUGIN_ROOT\}\/([^\s"']+\.mjs)/);
              if (match) {
                assert(
                  errors,
                  fs.existsSync(path.join(rootDir, match[1])),
                  `hooks/hooks.json references missing script: ${match[1]}`,
                );
              }
            }
          }
        }
      }
      checks.push('Validated Claude Code hooks/hooks.json');
    }
  }

  // Validate MCP server manifests (Antigravity mcp_config.json & Claude/Cursor .mcp.json)
  for (const mcpRel of ['mcp_config.json', '.mcp.json']) {
    const mcpPath = path.join(rootDir, mcpRel);
    assert(errors, fs.existsSync(mcpPath), `Missing ${mcpRel}`);
    if (fs.existsSync(mcpPath)) {
      const mcp = checkJson(mcpRel);
      if (mcp) {
        const server = mcp.mcpServers?.['ui-ux-agent-skills'];
        assert(errors, Boolean(server && typeof server.command === 'string' && Array.isArray(server.args)),
          `${mcpRel} must define mcpServers["ui-ux-agent-skills"] with command and args[]`);
        const argTarget = (server?.args || []).find((a) => String(a).endsWith('.mjs'));
        if (argTarget) {
          const relTarget = String(argTarget).replace(/^\$\{CLAUDE_PLUGIN_ROOT\}\//, '').replace(/^\.\//, '');
          assert(errors, fs.existsSync(path.join(rootDir, relTarget)), `${mcpRel} references missing script: ${relTarget}`);
        }
      }
    }
  }
  checks.push('Validated MCP server manifests (mcp_config.json & .mcp.json)');

  // Validate skills-index.json freshness
  const indexPath = path.join(rootDir, 'skills-index.json');
  if (!fs.existsSync(indexPath)) {
    errors.push('Missing skills-index.json (run npm run build:index)');
  } else {
    const expectedIndex = `${JSON.stringify(buildIndexData(rootDir), null, 2)}\n`;
    const actualIndex = fs.readFileSync(indexPath, 'utf8').replace(/\r\n/g, '\n');
    assert(
      errors,
      actualIndex === expectedIndex,
      'skills-index.json does not match generated output (run npm run build:index)',
    );
    checks.push('Verified skills-index.json parity');
  }

  return {
    valid: errors.length === 0,
    errors,
    checks,
  };
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href
) {
  const result = validateRepository();
  for (const line of result.checks) {
    console.log(`[PASS] ${line}`);
  }
  if (!result.valid) {
    console.error('\nValidation failed:');
    for (const err of result.errors) {
      console.error(`  - ${err}`);
    }
    process.exit(1);
  }
  console.log('\nAll package & cross-agent manifest checks passed.');
}
