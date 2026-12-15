import type { AgentEntry, CommandEntry } from '../types';
import { Icon } from './Icons';

interface ReferenceSectionProps {
  commands: CommandEntry[];
  agents: AgentEntry[];
  sourceBase: string;
}

const ordinal = (n: number) => String(n).padStart(2, '0');

export function ReferenceSection({ commands, agents, sourceBase }: ReferenceSectionProps) {
  return (
    <section className="shell section reference-section" id="commands" aria-labelledby="resources-title">
      <div className="section-heading">
        <div>
          <p className="section-kicker">
            <Icon name="agent" />
            <span>Commands &amp; Profiles</span>
          </p>
          <h2 id="resources-title">Command reference</h2>
        </div>
        <p>Open any slash command or specialist subagent profile to inspect its full instructions on GitHub.</p>
      </div>

      <div className="resource-grid">
        <section className="resource-group" aria-labelledby="commands-title">
          <div className="resource-heading">
            <Icon name="command" />
            <h3 id="commands-title">Slash commands</h3>
            <span>{ordinal(commands.length)}</span>
          </div>
          <ul>
            {commands.map((cmd) => (
              <li key={cmd.id}>
                <a href={`${sourceBase}/${cmd.path}`}>
                  <div>
                    <code>{cmd.command}</code>
                    <p>{cmd.description}</p>
                  </div>
                  <Icon name="external" />
                </a>
              </li>
            ))}
          </ul>
        </section>

        <section className="resource-group" aria-labelledby="agents-title">
          <div className="resource-heading">
            <Icon name="agent" />
            <h3 id="agents-title">Specialist agents</h3>
            <span>{ordinal(agents.length)}</span>
          </div>
          <ul>
            {agents.map((ag) => (
              <li key={ag.id}>
                <a href={`${sourceBase}/${ag.path}`}>
                  <div>
                    <code>{ag.name}</code>
                    <p>{ag.description}</p>
                  </div>
                  <Icon name="external" />
                </a>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </section>
  );
}
