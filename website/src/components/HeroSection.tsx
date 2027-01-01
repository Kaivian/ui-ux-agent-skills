import type { MutableRefObject } from 'react';
import type { SiteIndexData, SkillEntry } from '../types';
import { HeroAtelierStage } from '../scene/HeroAtelierStage';
import { Icon } from './Icons';
import { MagneticLink } from './MagneticButton';
import { BlurText } from './reactbits/BlurText';
import { ClickSpark } from './reactbits/ClickSpark';
import { CountUp } from './reactbits/CountUp';
import { LogoLoop } from './reactbits/LogoLoop';
import { ShinyText } from './reactbits/ShinyText';

const AGENT_LABELS: Record<string, string> = {
  'claude-code': 'Claude Code',
  cursor: 'Cursor',
  'openai-codex': 'OpenAI Codex',
  antigravity: 'Antigravity',
  'gemini-cli': 'Gemini CLI',
  'github-copilot': 'GitHub Copilot',
  windsurf: 'Windsurf',
};

interface HeroSectionProps {
  indexData: SiteIndexData;
  orderedSkills: SkillEntry[];
  activeSkillIndex: number;
  onSelectSkillIndex: (nextIndex: number) => void;
  sourceBase: string;
  reducedMotion: boolean;
  scrollProgressRef: MutableRefObject<number>;
}

export function HeroSection({
  indexData,
  orderedSkills,
  activeSkillIndex,
  onSelectSkillIndex,
  sourceBase,
  reducedMotion,
  scrollProgressRef,
}: HeroSectionProps) {
  const agents = indexData.supportedAgents
    .filter((id) => id !== 'skills-sh')
    .map((id) => AGENT_LABELS[id] || id);

  return (
    <>
      <section className="hero-band" aria-labelledby="hero-title">
        <div className="shell hero">
          <div className="hero-copy">
            <p className="release-line">
              <span className="release-dot" aria-hidden="true" />
              <ShinyText text="Cross-agent UI/UX plugin" disabled={reducedMotion} />
              <span className="version">v{indexData.version}</span>
            </p>
            <h1 id="hero-title">
              <span className="hero-line">
                <BlurText text="12 UI/UX skills" reducedMotion={reducedMotion} className="hero-line__inner" />
              </span>
              <span className="hero-line">
                <em className="hero-line__inner">
                  <BlurText text="for AI coding agents." reducedMotion={reducedMotion} baseDelay={0.14} />
                </em>
              </span>
            </h1>
            <p className="hero-intro">
              <strong>
                {orderedSkills.length} specialized skills, {indexData.commands.length} slash commands, and{' '}
                {indexData.agents.length} specialist agents
              </strong>{' '}
              for Claude Code, Cursor, OpenAI Codex, Antigravity, Gemini CLI, Copilot, and Windsurf — with built-in WCAG
              &amp; APCA contrast checks, a11y linting, and a local MCP server.
            </p>

            <dl className="hero-metrics" aria-label="Toolkit inventory">
              <div className="hero-metric">
                <dt className="sr-only">Specialized UI/UX skills</dt>
                <dd>
                  <strong>
                    <CountUp to={orderedSkills.length} reducedMotion={reducedMotion} />
                  </strong>
                  <span>Specialized Skills</span>
                </dd>
              </div>
              <div className="hero-metric">
                <dt className="sr-only">Slash commands</dt>
                <dd>
                  <strong>
                    <CountUp to={indexData.commands.length} reducedMotion={reducedMotion} />
                  </strong>
                  <span>Slash Commands</span>
                </dd>
              </div>
              <div className="hero-metric">
                <dt className="sr-only">Specialist agents</dt>
                <dd>
                  <strong>
                    <CountUp to={indexData.agents.length} reducedMotion={reducedMotion} />
                  </strong>
                  <span>Specialist Agents</span>
                </dd>
              </div>
              <div className="hero-metric">
                <dt className="sr-only">Supported coding platforms</dt>
                <dd>
                  <strong>
                    <CountUp to={agents.length} suffix="+" reducedMotion={reducedMotion} />
                  </strong>
                  <span>Coding Platforms</span>
                </dd>
              </div>
            </dl>

            <ClickSpark reducedMotion={reducedMotion}>
              <div className="hero-actions">
                <MagneticLink href="#skills" className="button button--primary" reducedMotion={reducedMotion}>
                  <span>Explore skills</span>
                  <Icon name="arrow" />
                </MagneticLink>
                <MagneticLink href="#install" className="button button--secondary" reducedMotion={reducedMotion}>
                  <Icon name="terminal" />
                  <span>Install toolkit</span>
                </MagneticLink>
              </div>
            </ClickSpark>
          </div>

          <HeroAtelierStage
            skills={orderedSkills}
            activeIndex={activeSkillIndex}
            onSelectIndex={onSelectSkillIndex}
            sourceBase={sourceBase}
            reducedMotion={reducedMotion}
            scrollProgressRef={scrollProgressRef}
          />
        </div>
      </section>

      <div className="compat-strip">
        <div className="shell compat-inner">
          <p>{agents.length}+ platforms</p>
          <LogoLoop items={agents} ariaLabel="Supported coding agents" reducedMotion={reducedMotion} />
        </div>
      </div>
    </>
  );
}
