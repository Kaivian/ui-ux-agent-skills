import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Icon } from './Icons';
import { DecryptedText } from './reactbits/DecryptedText';

interface WorkflowSectionProps {
  sourceBase: string;
  reducedMotion: boolean;
}

interface WorkflowStage {
  id: string;
  title: string;
  summary: string;
  command: string;
  commandPath: string;
  mcpTool: string;
  snippet: string;
  checks: string[];
}

const STAGES: WorkflowStage[] = [
  {
    id: 'tokens',
    title: 'Set the visual rules',
    summary: 'Define semantic surface, label, border, and focus roles across Light & Dark themes before laying out components.',
    command: '/design-system',
    commandPath: 'commands/design-system.md',
    mcpTool: 'uiux_generate_tokens({ brandHue: 225, format: "all" })',
    snippet: '--fg-primary: light-dark(#1e1b18, #f7f2ea);',
    checks: ['WCAG AA 16.3:1 body text verified', 'APCA Lc >= 75 across both themes'],
  },
  {
    id: 'compose',
    title: 'Build the settings form',
    summary: 'Compose semantic slots, concentric radii, validation messages, and a save control covering idle, pending, and saved states.',
    command: '/compose-component',
    commandPath: 'commands/compose-component.md',
    mcpTool: 'uiux_get_skill({ skill: "ui-component-architecture", reference: "component-states.md" })',
    snippet: '<button type="button" aria-busy="true" data-state="loading">Saving</button>',
    checks: ['Zero button width jump across states', '9 lifecycle states & focus recovery wired'],
  },
  {
    id: 'a11y',
    title: 'Test the keyboard path',
    summary: 'Verify landmark order, Escape dismissal, WCAG 2.4.11 focus visibility, and 44px touch targets across LTR and RTL.',
    command: '/a11y-check',
    commandPath: 'commands/a11y-check.md',
    mcpTool: 'uiux_lint_ui({ path: "./src/SettingsPanel.tsx" })',
    snippet: 'Scanned 14 files: 0 errors, 0 warnings (--strict)',
    checks: ['0 clickable divs, 0 missing alt attributes', 'Focus preserved after table sort & modal close'],
  },
  {
    id: 'audit',
    title: 'Verify in the live browser',
    summary: 'Capture measured Playwright/Chromium evidence and enforce advisory pre-edit guardrails via hooks & local MCP.',
    command: '/ui-audit',
    commandPath: 'commands/ui-audit.md',
    mcpTool: 'node bin/cli.mjs contrast ./src/tokens.css',
    snippet: 'Summary: 32/32 semantic pairs passed (Light & Dark)',
    checks: ['0px horizontal overflow (320px–1440px)', 'P0–P3 findings grounded in DOM & visual evidence'],
  },
];

export function WorkflowSection({ sourceBase, reducedMotion }: WorkflowSectionProps) {
  const [activeStage, setActiveStage] = useState(0);
  const current = STAGES[activeStage] || STAGES[0];

  return (
    <section id="workflow" className="workflow-section" aria-labelledby="workflow-title">
      <div className="shell section workflow-layout">
        <div className="workflow-intro">
          <div>
            <p className="section-kicker">
              <Icon name="command" />
              <span>Choreographed Agent Loop</span>
            </p>
            <h2 id="workflow-title">A skill in practice.</h2>
            <p>
              Take a settings panel from its first semantic token through browser verification. Select any stage to inspect
              the exact command and MCP check your coding agent executes.
            </p>
          </div>

          <div className="workflow-telemetry" aria-live="polite">
            <div className="workflow-telemetry__bar">
              <span>Stage {String(activeStage + 1).padStart(2, '0')} / {String(STAGES.length).padStart(2, '0')}</span>
              <strong>
                <DecryptedText text={current.command} reducedMotion={reducedMotion} />
              </strong>
            </div>
            <AnimatePresence mode="wait">
              <motion.div
                key={current.id}
                className="workflow-telemetry__body"
                initial={reducedMotion ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reducedMotion ? undefined : { opacity: 0, y: -6 }}
                transition={{ duration: 0.18 }}
              >
                <pre className="workflow-telemetry__cmd">
                  <code>{`$ ${current.mcpTool}\n> ${current.snippet}`}</code>
                </pre>
                <ul className="workflow-telemetry__checks">
                  {current.checks.map((line) => (
                    <li key={line}>[PASS] {line}</li>
                  ))}
                </ul>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        <ol className="workflow-steps">
          {STAGES.map((stage, idx) => {
            const isActive = idx === activeStage;
            return (
              <li key={stage.id} data-active={isActive ? 'true' : 'false'}>
                <h3>{stage.title}</h3>
                <p>{stage.summary}</p>
                <div className="workflow-step-actions">
                  <button
                    type="button"
                    className="workflow-step-btn"
                    aria-pressed={isActive}
                    onClick={() => setActiveStage(idx)}
                  >
                    {isActive ? 'Inspecting telemetry' : 'Preview telemetry'}
                  </button>
                  <a href={`${sourceBase}/${stage.commandPath}`}>
                    <code>{stage.command}</code>
                    <Icon name="arrow" />
                  </a>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
