import fs from 'node:fs';
import path from 'node:path';
import { listFiles, parseFrontmatter } from './frontmatter.mjs';

function escapeTomlBasic(value) {
  return String(value || '')
    .replaceAll('\\', '\\\\')
    .replaceAll('"', '\\"')
    .replaceAll('\r', '')
    .replaceAll('\n', ' ');
}

function escapeTomlMultiline(value) {
  return String(value || '')
    .replace(/\r\n/g, '\n')
    .replaceAll('"""', '\\"\\"\\"');
}

function escapeYamlScalar(value) {
  return JSON.stringify(String(value || '').replace(/\r?\n/g, ' ').trim());
}

export function toGeminiTomlCommand(description, body) {
  return `description = "${escapeTomlBasic(description)}"\nprompt = """\n${escapeTomlMultiline(body.trim())}\n"""\n`;
}

export function toCopilotPromptMarkdown(description, body) {
  return `---\ndescription: ${escapeYamlScalar(description)}\n---\n\n${body.trim()}\n`;
}

export function toCopilotAgentMarkdown(name, description, body) {
  return `---\nname: ${escapeYamlScalar(name)}\ndescription: ${escapeYamlScalar(description)}\n---\n\n${body.trim()}\n`;
}

export function toWindsurfWorkflowMarkdown(description, body) {
  return `---\ndescription: ${escapeYamlScalar(description)}\n---\n\n${body.trim()}\n`;
}

export function buildAgentAdapters(repoRoot) {
  const commandsDir = path.join(repoRoot, 'commands');
  const agentsDir = path.join(repoRoot, 'agents');

  const geminiCommands = [];
  const copilotPrompts = [];
  const windsurfWorkflows = [];
  for (const file of listFiles(commandsDir, '.md')) {
    const id = file.replace(/\.md$/, '');
    const raw = fs.readFileSync(path.join(commandsDir, file), 'utf8');
    const { data, body } = parseFrontmatter(raw);
    const desc = data.description || id;
    geminiCommands.push({
      relDest: path.join('commands', `${id}.toml`),
      content: Buffer.from(toGeminiTomlCommand(desc, body), 'utf8'),
    });
    copilotPrompts.push({
      relDest: path.join('prompts', `${id}.prompt.md`),
      content: Buffer.from(toCopilotPromptMarkdown(desc, body), 'utf8'),
    });
    windsurfWorkflows.push({
      relDest: path.join('workflows', `${id}.md`),
      content: Buffer.from(toWindsurfWorkflowMarkdown(desc, body), 'utf8'),
    });
  }

  const copilotAgents = [];
  for (const file of listFiles(agentsDir, '.md')) {
    const id = file.replace(/\.md$/, '');
    const raw = fs.readFileSync(path.join(agentsDir, file), 'utf8');
    const { data, body } = parseFrontmatter(raw);
    copilotAgents.push({
      relDest: path.join('agents', `${id}.agent.md`),
      content: Buffer.from(toCopilotAgentMarkdown(data.name || id, data.description || id, body), 'utf8'),
    });
  }

  const rulesRaw = fs.readFileSync(path.join(repoRoot, 'rules', 'AGENTS.md'), 'utf8').trim();
  const copilotInstructions = Buffer.from(
    `---\napplyTo: "**/*.{css,scss,less,tsx,jsx,vue,svelte,astro,html,mdx}"\n---\n\n${rulesRaw}\n`,
    'utf8',
  );

  return {
    geminiCommands,
    copilotPrompts,
    copilotAgents,
    copilotInstructions,
    windsurfWorkflows,
  };
}
