# Contributing to UI/UX Agent Skills

Thank you for helping make AI coding agents better at UI/UX engineering!

## Start here

- Ask a [question](https://github.com/Kaivian/ui-ux-agent-skills/discussions/categories/q-a), share an [idea](https://github.com/Kaivian/ui-ux-agent-skills/discussions/categories/ideas) or [show what you built](https://github.com/Kaivian/ui-ux-agent-skills/discussions/categories/show-and-tell).
- [Report a bug or propose a skill](https://github.com/Kaivian/ui-ux-agent-skills/issues/new/choose). For sensitive issues, [report a vulnerability privately](https://github.com/Kaivian/ui-ux-agent-skills/security/advisories/new).
- Browse [good first issues](https://github.com/Kaivian/ui-ux-agent-skills/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22) or start with a small documentation fix. Follow the [code of conduct](./CODE_OF_CONDUCT.md).

## Send a change

1. Fork the repository, clone your fork and create a branch from the latest `main`.
2. Make one focused change. Use Node.js 22 and run `npm --prefix website ci` to install the website dependencies.
3. Run the checks below, push your branch to your fork and open a pull request targeting `Kaivian/ui-ux-agent-skills:main`.
4. Explain what changed and how you tested it. For visual changes, include before and after screenshots. First-time contributors may need a maintainer to approve the CI run.

## Repository Design Principles

1. **Zero External Dependencies**: Tooling runs on pure Node.js (`>=20`) so plugin caching across Claude Code, Cursor, Codex, and Antigravity stays fast and dependency-free.
2. **Single Source of Truth**: Skill content lives once in `skills/<skill-name>/SKILL.md` with optional `references/`. Never duplicate skill bodies across agent directories.
3. **Progressive Disclosure**: Keep `SKILL.md` concise and actionable; move deep reference checklists and token tables into `references/*.md`.
4. **Cross-Agent Compatibility**: Instructions must stay vendor-neutral (avoid hardcoding proprietary tool calls unless scoped gracefully).
5. Write repository prose, examples, comments and user-facing messages in English. Explain skill patterns locally so a reader can apply them without consulting another repository. Name icon families when their visual characteristics help the reader choose a glyph.

## Adding or Updating a Skill

1. Create `skills/<kebab-case-name>/SKILL.md`.
2. Ensure YAML frontmatter includes:
   - `name`: lowercase alphanumeric + single hyphens (`^[a-z0-9]+(-[a-z0-9]+)*$`), max 64 chars, matching the directory name.
   - `description`: clear summary including *when* an agent should activate the skill, max 1024 chars.
   - `license: MIT`
   - `metadata`: string values for `author`, `version`, `category` and comma-separated `tags`. The generated catalog exposes tags as an array.
3. Add detailed checklists/tables under `skills/<kebab-case-name>/references/`.
4. For skill or command prose, run `npm run validate`. It checks local skill references and index parity. Regenerate with `npm run build:index` when catalog metadata changes. For a script change, run the affected test while iterating. Use the full `npm test` for release verification or a change that spans multiple integrations.

The native marketplace smoke test uses a Codex CLI on PATH. The browser tests use Chromium with an installed Playwright package. Set `UIUX_PLAYWRIGHT_MODULE` to its absolute module path and optionally `UIUX_CHROMIUM_PATH` to a local Chromium executable. CI runs both on Linux. The browser cases exercise keyboard tabs, recovery after a rejected save and a long Vietnamese control label at 320 CSS pixels.

## Pull Request Checklist

- [ ] `npm run validate` exits `0`
- [ ] `npm test` passes completely
- [ ] `skills-index.json` is up to date (`node scripts/generate-index.mjs --check`)
- [ ] No extraneous top-level keys added to `plugin.json` or `.cursor-plugin/marketplace.json`
