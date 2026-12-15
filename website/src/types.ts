export interface SkillEntry {
  id: string;
  name: string;
  displayName: string;
  summary: string;
  description: string;
  license: string;
  category: string;
  tags: string[];
  version: string;
  author: string;
  path: string;
  trigger: string;
  references: string[];
}

export interface AgentEntry {
  id: string;
  name: string;
  description: string;
  path: string;
}

export interface CommandEntry {
  id: string;
  command: string;
  description: string;
  path: string;
}

export interface InstallOption {
  id: string;
  label: string;
  cmd: string;
}

export interface CliModuleEntry {
  id: string;
  label: string;
  cmd: string;
  detail: string;
}

export interface PluginEcosystemEntry {
  id: string;
  name: string;
  manifestPath: string;
  skillsPath: string;
  installCmd: string;
  capabilities: string[];
  manifestSnippet: string;
}

export interface McpToolSpec {
  name: string;
  summary: string;
  requestJson: string;
  responsePreview: string;
}

export interface EvalFixtureEntry {
  file: string;
  skill: string;
  rule: string;
  defect: string;
}

export interface SiteIndexData {
  name: string;
  displayName: string;
  version: string;
  description: string;
  homepage: string;
  repository: string;
  license: string;
  author: {
    name: string;
    url: string;
  };
  keywords: string[];
  supportedAgents: string[];
  skills: SkillEntry[];
  agents: AgentEntry[];
  commands: CommandEntry[];
}

export interface SiteDataPayload {
  indexData: SiteIndexData;
  installOptions: InstallOption[];
  cliModules: CliModuleEntry[];
  plugins: PluginEcosystemEntry[];
  mcpTools: McpToolSpec[];
  mcpConfigSnippet: string;
  hookConfig: {
    antigravitySnippet: string;
    claudeSnippet: string;
    scriptPath: string;
  };
  evalFixtures: EvalFixtureEntry[];
  siteUrl: string;
  repoUrl: string;
}
