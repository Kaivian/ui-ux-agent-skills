import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import type { EvalFixtureEntry, McpToolSpec, PluginEcosystemEntry } from '../types';
import { Icon } from './Icons';
import { ClickSpark } from './reactbits/ClickSpark';
import { DecryptedText } from './reactbits/DecryptedText';

interface PluginEcosystemSectionProps {
  plugins: PluginEcosystemEntry[];
  mcpTools: McpToolSpec[];
  mcpConfigSnippet: string;
  hookConfig: {
    antigravitySnippet: string;
    claudeSnippet: string;
    scriptPath: string;
  };
  evalFixtures: EvalFixtureEntry[];
  sourceBase: string;
  reducedMotion: boolean;
}

type EcosystemTab = 'plugins' | 'mcp' | 'hooks-evals';

const TABS: Array<{ id: EcosystemTab; label: string }> = [
  { id: 'plugins', label: '8 Agent Plugins' },
  { id: 'mcp', label: 'MCP Server (5 Tools)' },
  { id: 'hooks-evals', label: 'Hooks & 10 Evals' },
];

export function PluginEcosystemSection({
  plugins,
  mcpTools,
  mcpConfigSnippet,
  hookConfig,
  evalFixtures,
  sourceBase,
  reducedMotion,
}: PluginEcosystemSectionProps) {
  const [activeTab, setActiveTab] = useState<EcosystemTab>('plugins');
  const [selectedPluginId, setSelectedPluginId] = useState(plugins[0]?.id || 'claude-code');
  const [selectedToolName, setSelectedToolName] = useState(mcpTools[0]?.name || 'uiux_list_skills');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const activePlugin = plugins.find((p) => p.id === selectedPluginId) || plugins[0];
  const activeTool = mcpTools.find((t) => t.name === selectedToolName) || mcpTools[0];

  const copyText = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
    } catch {
      setCopiedId(null);
    }
  };

  return (
    <section className="ecosystem-section" id="ecosystem" aria-labelledby="ecosystem-title">
      <div className="shell section">
        <div className="section-heading">
          <div>
            <p className="section-kicker">
              <Icon name="layers" />
              <span>Multi-Agent Plugin Architecture</span>
            </p>
            <h2 id="ecosystem-title">Plugins, MCP &amp; Guardrails</h2>
          </div>
          <p>
            Every skill ships with native manifests for 8 coding agents, a zero-dependency stdio MCP server, opt-in
            guard hooks, and a 10-fixture benchmark.
          </p>
        </div>

        <div className="ecosystem-tabs" role="tablist" aria-label="Repository ecosystem layers">
          {TABS.map((tab) => {
            const isSelected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                id={`eco-tab-${tab.id}`}
                aria-selected={isSelected}
                aria-controls={`eco-panel-${tab.id}`}
                className="ecosystem-tab"
                onClick={() => setActiveTab(tab.id)}
              >
                {isSelected && !reducedMotion && (
                  <motion.span
                    layoutId="ecosystem-tab-pill"
                    className="ecosystem-tab__bg"
                    transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                  />
                )}
                <span className="ecosystem-tab__label">{tab.label}</span>
              </button>
            );
          })}
        </div>

        <AnimatePresence mode="wait">
          {activeTab === 'plugins' && activePlugin && (
            <motion.div
              key="plugins"
              id="eco-panel-plugins"
              role="tabpanel"
              aria-labelledby="eco-tab-plugins"
              className="ecosystem-panel"
              initial={reducedMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reducedMotion ? undefined : { opacity: 0, y: -8 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="ecosystem-agent-pills" role="group" aria-label="Target coding agent plugin">
                {plugins.map((plugin) => {
                  const selected = plugin.id === activePlugin.id;
                  return (
                    <button
                      key={plugin.id}
                      type="button"
                      className="ecosystem-agent-btn"
                      aria-pressed={selected}
                      onClick={() => setSelectedPluginId(plugin.id)}
                    >
                      {selected && !reducedMotion && (
                        <motion.span
                          layoutId="ecosystem-agent-pill"
                          className="ecosystem-agent-btn__bg"
                          transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                        />
                      )}
                      <span className="ecosystem-agent-btn__text">{plugin.name}</span>
                    </button>
                  );
                })}
              </div>

              <div className="ecosystem-grid">
                <div className="ecosystem-card">
                  <div className="ecosystem-card__head">
                    <h3>{activePlugin.name} Plugin</h3>
                    <DecryptedText
                      text={activePlugin.manifestPath}
                      reducedMotion={reducedMotion}
                      className="ecosystem-path"
                    />
                  </div>
                  <p className="ecosystem-sub">
                    Skills target: <code>{activePlugin.skillsPath}</code>
                  </p>
                  <ul className="ecosystem-cap-list">
                    {activePlugin.capabilities.map((cap) => (
                      <li key={cap}>
                        <Icon name="check" />
                        <span>{cap}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="ecosystem-cmd-box">
                    <pre className="doc-code">
                      <code>{activePlugin.installCmd}</code>
                    </pre>
                    <ClickSpark reducedMotion={reducedMotion}>
                      <button
                        type="button"
                        className="button button--primary"
                        onClick={() => {
                          void copyText(`plugin-${activePlugin.id}`, activePlugin.installCmd);
                        }}
                      >
                        <Icon name={copiedId === `plugin-${activePlugin.id}` ? 'check' : 'copy'} />
                        <span>
                          {copiedId === `plugin-${activePlugin.id}` ? 'Copied install' : 'Copy install'}
                        </span>
                      </button>
                    </ClickSpark>
                  </div>
                </div>

                <div className="ecosystem-card ecosystem-card--code">
                  <div className="ecosystem-card__head">
                    <h3>Native Manifest</h3>
                    <a className="text-link" href={`${sourceBase}/${activePlugin.manifestPath}`}>
                      <span>View file</span>
                      <Icon name="external" />
                    </a>
                  </div>
                  <pre className="doc-code manifest-preview">
                    <code>{activePlugin.manifestSnippet}</code>
                  </pre>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'mcp' && activeTool && (
            <motion.div
              key="mcp"
              id="eco-panel-mcp"
              role="tabpanel"
              aria-labelledby="eco-tab-mcp"
              className="ecosystem-panel"
              initial={reducedMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reducedMotion ? undefined : { opacity: 0, y: -8 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="mcp-tool-grid" role="group" aria-label="MCP Server tools">
                {mcpTools.map((tool) => {
                  const selected = tool.name === activeTool.name;
                  return (
                    <button
                      key={tool.name}
                      type="button"
                      className="mcp-tool-btn"
                      aria-pressed={selected}
                      onClick={() => setSelectedToolName(tool.name)}
                    >
                      <code>{tool.name}</code>
                      <span>{tool.summary}</span>
                    </button>
                  );
                })}
              </div>

              <div className="ecosystem-grid">
                <div className="ecosystem-card">
                  <div className="ecosystem-card__head">
                    <h3>JSON-RPC 2.0 Tool Call</h3>
                    <span className="atelier-mode-tag">stdio · bin/mcp.mjs</span>
                  </div>
                  <pre className="doc-code manifest-preview">
                    <code>{activeTool.requestJson}</code>
                  </pre>
                  <p className="mcp-response-line">
                    <Icon name="check" />
                    <span>{activeTool.responsePreview}</span>
                  </p>
                </div>

                <div className="ecosystem-card">
                  <div className="ecosystem-card__head">
                    <h3>MCP Config &amp; Resources</h3>
                    <a className="text-link" href={`${sourceBase}/bin/mcp.mjs`}>
                      <span>bin/mcp.mjs</span>
                      <Icon name="external" />
                    </a>
                  </div>
                  <p className="ecosystem-sub">
                    Exposes <code>uiux://skills/&lt;slug&gt;</code> resources with strict workspace path guards.
                  </p>
                  <pre className="doc-code manifest-preview">
                    <code>{mcpConfigSnippet}</code>
                  </pre>
                  <ClickSpark reducedMotion={reducedMotion}>
                    <button
                      type="button"
                      className="button button--secondary"
                      onClick={() => {
                        void copyText('mcp-config', mcpConfigSnippet);
                      }}
                    >
                      <Icon name={copiedId === 'mcp-config' ? 'check' : 'copy'} />
                      <span>{copiedId === 'mcp-config' ? 'Copied config' : 'Copy mcp_config.json'}</span>
                    </button>
                  </ClickSpark>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'hooks-evals' && (
            <motion.div
              key="hooks-evals"
              id="eco-panel-hooks-evals"
              role="tabpanel"
              aria-labelledby="eco-tab-hooks-evals"
              className="ecosystem-panel"
              initial={reducedMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reducedMotion ? undefined : { opacity: 0, y: -8 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="ecosystem-grid">
                <div className="ecosystem-card">
                  <div className="ecosystem-card__head">
                    <h3>Antigravity PreToolUse Hook</h3>
                    <a className="text-link" href={`${sourceBase}/hooks.json`}>
                      <span>hooks.json</span>
                      <Icon name="external" />
                    </a>
                  </div>
                  <p className="ecosystem-sub">
                    Non-blocking advisory guard (opt-in <code>enabled: false</code>) inspecting edited frontend files via{' '}
                    <code>{hookConfig.scriptPath}</code>.
                  </p>
                  <pre className="doc-code manifest-preview">
                    <code>{hookConfig.antigravitySnippet}</code>
                  </pre>
                </div>

                <div className="ecosystem-card">
                  <div className="ecosystem-card__head">
                    <h3>Claude Code PostToolUse Hook</h3>
                    <a className="text-link" href={`${sourceBase}/hooks/hooks.json`}>
                      <span>hooks/hooks.json</span>
                      <Icon name="external" />
                    </a>
                  </div>
                  <p className="ecosystem-sub">
                    Automatically surfaces contrast, heading-skip, clickable-div, and emoji warnings after edits.
                  </p>
                  <pre className="doc-code manifest-preview">
                    <code>{hookConfig.claudeSnippet}</code>
                  </pre>
                </div>
              </div>

              <div className="eval-suite-box">
                <div className="ecosystem-card__head">
                  <h3>10-Fixture UI/UX Defect Eval Benchmark</h3>
                  <a className="text-link" href={`${sourceBase}/evals/run-evals.mjs`}>
                    <span>node evals/run-evals.mjs</span>
                    <Icon name="external" />
                  </a>
                </div>
                <div className="eval-fixture-grid">
                  {evalFixtures.map((fix) => (
                    <a
                      key={fix.file}
                      className="eval-fixture-card"
                      href={`${sourceBase}/evals/fixtures/${fix.file}`}
                    >
                      <div className="eval-fixture-card__top">
                        <code>{fix.file}</code>
                        <span className="atelier-mode-tag">{fix.skill}</span>
                      </div>
                      <p>{fix.defect}</p>
                      <span className="eval-fixture-rule">{fix.rule}</span>
                    </a>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
