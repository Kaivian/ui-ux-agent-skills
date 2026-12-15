import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MotionConfig } from 'motion/react';
import rawSiteData from './generated/site-data.json';
import type { SiteDataPayload } from './types';
import { useReducedMotion, useThemeState } from './utils/theme';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { SkillShowroom } from './components/SkillShowroom';
import { WorkflowSection } from './components/WorkflowSection';
import { CraftLabSection } from './components/CraftLabSection';
import { PluginEcosystemSection } from './components/PluginEcosystemSection';
import { InstallConsoleSection } from './components/InstallConsoleSection';
import { ReferenceSection } from './components/ReferenceSection';
import { Footer } from './components/Footer';
import { CommandPalette } from './components/CommandPalette';
import { PrecisionCursor } from './components/PrecisionCursor';

const CATALOG_ORDER = [
  'design-system',
  'components',
  'layout',
  'data-views',
  'forms',
  'navigation',
  'accessibility',
  'motion',
  'ux-writing',
  'ai-patterns',
  'handoff',
  'ux-audit',
];

const SITE_DATA = rawSiteData as SiteDataPayload;

export function App() {
  const {
    indexData,
    installOptions,
    cliModules,
    plugins,
    mcpTools,
    mcpConfigSnippet,
    hookConfig,
    evalFixtures,
    repoUrl,
  } = SITE_DATA;
  const sourceBase = `${repoUrl}/blob/main`;
  const { preference, isDark, updateTheme } = useThemeState();
  const reducedMotion = useReducedMotion();

  const orderedSkills = useMemo(
    () =>
      [...indexData.skills].sort(
        (a, b) => CATALOG_ORDER.indexOf(a.category) - CATALOG_ORDER.indexOf(b.category),
      ),
    [indexData.skills],
  );

  const [activeSkillIndex, setActiveSkillIndex] = useState(0);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const scrollProgressRef = useRef(0);
  const rootContainerRef = useRef<HTMLDivElement>(null);

  const inspectSkillByCategory = useCallback(
    (category: string) => {
      const idx = orderedSkills.findIndex((s) => s.category === category);
      if (idx !== -1) setActiveSkillIndex(idx);
    },
    [orderedSkills],
  );

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      ScrollTrigger.create({
        start: 0,
        end: 'max',
        onUpdate: (self) => {
          scrollProgressRef.current = self.progress;
        },
      });

      gsap.utils.toArray<HTMLElement>('.section-heading').forEach((heading) => {
        gsap.fromTo(
          heading,
          { y: 14 },
          {
            y: 0,
            duration: 0.5,
            ease: 'power2.out',
            clearProps: 'transform',
            scrollTrigger: {
              trigger: heading,
              start: 'top 92%',
              once: true,
            },
          },
        );
      });
    });

    return () => {
      mm.revert();
    };
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <div ref={rootContainerRef}>
        <PrecisionCursor reducedMotion={reducedMotion} />

        <Header
          indexData={indexData}
          repoUrl={repoUrl}
          themePreference={preference}
          onThemeChange={updateTheme}
          onOpenCommandPalette={() => setPaletteOpen(true)}
        />

        <main id="main">
          <HeroSection
            indexData={indexData}
            orderedSkills={orderedSkills}
            activeSkillIndex={activeSkillIndex}
            onSelectSkillIndex={setActiveSkillIndex}
            sourceBase={sourceBase}
            reducedMotion={reducedMotion}
            scrollProgressRef={scrollProgressRef}
          />

          <SkillShowroom
            skills={orderedSkills}
            sourceBase={sourceBase}
            reducedMotion={reducedMotion}
            onInspectSkill={inspectSkillByCategory}
          />

          <WorkflowSection sourceBase={sourceBase} reducedMotion={reducedMotion} />

          <CraftLabSection isDark={isDark} reducedMotion={reducedMotion} />

          <PluginEcosystemSection
            plugins={plugins}
            mcpTools={mcpTools}
            mcpConfigSnippet={mcpConfigSnippet}
            hookConfig={hookConfig}
            evalFixtures={evalFixtures}
            sourceBase={sourceBase}
            reducedMotion={reducedMotion}
          />

          <InstallConsoleSection
            installOptions={installOptions}
            cliModules={cliModules}
            repoUrl={repoUrl}
            reducedMotion={reducedMotion}
          />

          <ReferenceSection
            commands={indexData.commands}
            agents={indexData.agents}
            sourceBase={sourceBase}
          />
        </main>

        <Footer indexData={indexData} repoUrl={repoUrl} />

        <CommandPalette
          open={paletteOpen}
          onClose={() => setPaletteOpen(false)}
          indexData={indexData}
          sourceBase={sourceBase}
          onInspectSkill={inspectSkillByCategory}
          onThemeChange={updateTheme}
        />
      </div>
    </MotionConfig>
  );
}
