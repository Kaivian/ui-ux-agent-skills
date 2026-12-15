import { Suspense, lazy, useState, type MutableRefObject, type PointerEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import type { SkillEntry } from '../types';
import { Icon } from '../components/Icons';
import { DecryptedText } from '../components/reactbits/DecryptedText';
import { Dock } from '../components/reactbits/Dock';
import { StarBorder } from '../components/reactbits/StarBorder';
import { getDisciplineSpec } from './disciplineThemes';
import { WebGLErrorBoundary, detectWebGL } from './webglSupport';

const AtelierCanvas = lazy(() => import('./AtelierCanvas'));

interface HeroAtelierStageProps {
  skills: SkillEntry[];
  activeIndex: number;
  onSelectIndex: (nextIndex: number) => void;
  sourceBase: string;
  reducedMotion: boolean;
  scrollProgressRef: MutableRefObject<number>;
}

export function HeroAtelierStage({
  skills,
  activeIndex,
  onSelectIndex,
  sourceBase,
  reducedMotion,
  scrollProgressRef,
}: HeroAtelierStageProps) {
  const [webglReady, setWebglReady] = useState(() => detectWebGL());
  const [wireframe, setWireframe] = useState(false);
  const [paused, setPaused] = useState(() => reducedMotion);
  const [statusMessage, setStatusMessage] = useState('');
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  const total = skills.length;
  const active = skills[activeIndex] || skills[0];
  const spec = getDisciplineSpec(active.category);
  const ordinal = String(activeIndex + 1).padStart(2, '0');
  const totalStr = String(total).padStart(2, '0');

  function selectSkill(next: number) {
    const wrapped = (next + total) % total;
    onSelectIndex(wrapped);
    const nextSkill = skills[wrapped];
    setStatusMessage(`${nextSkill.displayName}, discipline ${wrapped + 1} of ${total}.`);
  }

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    if (webglReady || reducedMotion || paused) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const nx = (event.clientX - rect.left) / rect.width - 0.5;
    const ny = (event.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: -ny * 12, y: nx * 16 });
  }

  function handlePointerLeave() {
    setTilt({ x: 0, y: 0 });
  }

  const fallbackStage = (
    <div
      className="atelier-fallback"
      style={
        {
          '--tilt-x': `${tilt.x.toFixed(2)}deg`,
          '--tilt-y': `${tilt.y.toFixed(2)}deg`,
        } as React.CSSProperties
      }
    >
      <img
        id="atlas-image"
        src={`./studies/${active.category}.svg`}
        width="400"
        height="296"
        alt=""
        fetchPriority="high"
      />
    </div>
  );

  return (
    <div className="hero-stage-column">
      <StarBorder className="hero-star-frame">
        <figure className="hero-figure" id="hero-atelier" aria-label="Interactive 3D skill atlas">
          <div
            className="atlas-stage"
            data-cursor="orbit"
            onPointerMove={handlePointerMove}
            onPointerLeave={handlePointerLeave}
          >
            <div className="atlas-bar">
              <span>
                <Icon name="layers" />
                <span>3D Atelier</span>
              </span>
              <span className="atlas-bar__right">
                <span className="atelier-mode-tag">
                  <DecryptedText text={spec.code} reducedMotion={reducedMotion} />
                </span>
                <span id="atlas-count">
                  {ordinal} / {totalStr}
                </span>
              </span>
            </div>

            <span className="registration reg-start" aria-hidden="true" />
            <span className="registration reg-end" aria-hidden="true" />

            {webglReady ? (
              <div className="atelier-canvas-wrap">
                <WebGLErrorBoundary fallback={fallbackStage}>
                  <Suspense fallback={fallbackStage}>
                    <AtelierCanvas
                      category={active.category}
                      wireframe={wireframe}
                      paused={paused}
                      reducedMotion={reducedMotion}
                      scrollProgressRef={scrollProgressRef}
                      onContextLost={() => setWebglReady(false)}
                    />
                  </Suspense>
                </WebGLErrorBoundary>
              </div>
            ) : (
              fallbackStage
            )}

            <div className="atelier-hud">
              <span className="atelier-specimen-note">
                <DecryptedText text={spec.specimen} reducedMotion={reducedMotion} />
              </span>
              <div className="atelier-hud__actions">
                {webglReady && (
                  <>
                    <button
                      type="button"
                      className="atelier-action-btn"
                      aria-pressed={wireframe}
                      onClick={() => setWireframe((v) => !v)}
                    >
                      <Icon name="wireframe" />
                      <span>Blueprint</span>
                    </button>
                    <button
                      type="button"
                      className="atelier-action-btn"
                      onClick={() => setPaused((v) => !v)}
                      aria-label={paused ? 'Play 3D motion' : 'Pause 3D motion'}
                    >
                      <Icon name={paused ? 'play' : 'pause'} />
                      <span>{paused ? 'Play' : 'Pause'}</span>
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>

          <figcaption className="atlas-caption">
            <div className="atlas-caption__links">
              <a id="atlas-link" href={`${sourceBase}/${active.path}`}>
                <AnimatePresence mode="wait">
                  <motion.span
                    key={active.id}
                    id="atlas-title"
                    initial={reducedMotion ? false : { opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reducedMotion ? undefined : { opacity: 0, y: -4 }}
                    transition={{ duration: 0.16 }}
                  >
                    {active.displayName}
                  </motion.span>
                </AnimatePresence>
                <Icon name="external" />
              </a>
              <a className="atlas-guide-link" href={`./skills/${active.id}.html`}>
                <span>Read guide</span>
                <Icon name="arrow" />
              </a>
            </div>
            <div className="atlas-controls">
              <button
                type="button"
                id="atlas-prev"
                aria-label="Previous skill"
                onClick={() => selectSkill(activeIndex - 1)}
              >
                <Icon name="arrow" className="reverse" />
              </button>
              <button
                type="button"
                id="atlas-next"
                aria-label="Next skill"
                onClick={() => selectSkill(activeIndex + 1)}
              >
                <Icon name="arrow" />
              </button>
            </div>
            <span className="sr-only" id="atlas-status" role="status">
              {statusMessage}
            </span>
          </figcaption>
        </figure>
      </StarBorder>

      <Dock
        skills={skills}
        activeIndex={activeIndex}
        onSelectIndex={selectSkill}
        reducedMotion={reducedMotion}
      />
    </div>
  );
}
