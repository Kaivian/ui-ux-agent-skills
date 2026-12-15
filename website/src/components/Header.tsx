import { useEffect, useRef } from 'react';
import type { SiteIndexData } from '../types';
import type { ThemePreference } from '../utils/theme';
import { CustomSelect } from './CustomSelect';
import { Icon } from './Icons';

interface HeaderProps {
  indexData: SiteIndexData;
  repoUrl: string;
  themePreference: ThemePreference;
  onThemeChange: (next: ThemePreference) => void;
  onOpenCommandPalette: () => void;
}

const THEME_OPTIONS = [
  { value: 'system', label: 'System' },
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
];

export function Header({
  indexData,
  repoUrl,
  themePreference,
  onThemeChange,
  onOpenCommandPalette,
}: HeaderProps) {
  const progressRef = useRef<HTMLDivElement>(null);
  const mobileNavRef = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    const el = progressRef.current;
    if (!el || window.CSS?.supports?.('animation-timeline', 'scroll()')) return;
    const update = () => {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = scrollable > 0 ? Math.max(0, Math.min(1, window.scrollY / scrollable)) : 0;
      el.style.transform = `scaleX(${ratio})`;
    };
    window.addEventListener('scroll', update, { passive: true });
    update();
    return () => window.removeEventListener('scroll', update);
  }, []);

  useEffect(() => {
    const details = mobileNavRef.current;
    if (!details) return;
    const summary = details.querySelector('summary');
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && details.open) {
        details.open = false;
        summary?.focus();
      }
    };
    const onPointerDown = (event: PointerEvent) => {
      if (details.open && !details.contains(event.target as Node)) {
        details.open = false;
      }
    };
    const onFocusOut = (event: FocusEvent) => {
      if (details.open && event.relatedTarget && !details.contains(event.relatedTarget as Node)) {
        details.open = false;
      }
    };
    details.addEventListener('keydown', onKeyDown);
    details.addEventListener('focusout', onFocusOut);
    document.addEventListener('pointerdown', onPointerDown);
    return () => {
      details.removeEventListener('keydown', onKeyDown);
      details.removeEventListener('focusout', onFocusOut);
      document.removeEventListener('pointerdown', onPointerDown);
    };
  }, []);

  const closeMobileNav = () => {
    if (mobileNavRef.current) mobileNavRef.current.open = false;
  };

  return (
    <>
      <div ref={progressRef} className="scroll-progress" aria-hidden="true" />
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <header className="site-header">
        <div className="shell header-inner">
          <a className="brand" href="./" aria-label={`${indexData.displayName} home`}>
            <img src="./logo.svg" width="34" height="34" alt="" />
            <span>UI/UX Agent Skills</span>
          </a>

          <nav className="desktop-nav" aria-label="Primary">
            <a href="#skills">Skill library</a>
            <a href="#workflow">Workflow</a>
            <a href="#lab">Craft lab</a>
            <a href="#ecosystem">Ecosystem</a>
            <a href="#install">Install</a>
            <a href="#commands">Reference</a>
          </nav>

          <div className="header-actions">
            <button
              type="button"
              id="cmd-palette-trigger"
              className="cmd-trigger"
              aria-label="Search showroom and commands"
              onClick={onOpenCommandPalette}
            >
              <Icon name="search" />
              <span className="cmd-trigger__label">Search</span>
              <kbd className="cmd-trigger__kbd">Ctrl K</kbd>
            </button>

            <div className="theme-control">
              <span className="sr-only" id="theme-choice-label">
                Appearance
              </span>
              <CustomSelect
                id="theme-choice"
                variant="theme"
                labelledby="theme-choice-label"
                leading="monitor"
                options={THEME_OPTIONS}
                value={themePreference}
                onChange={(val) => onThemeChange(val as ThemePreference)}
                optionIcons={{ system: 'monitor', light: 'sun', dark: 'moon' }}
                ariaLabel="Appearance"
              />
            </div>

            <a className="header-repo" href={repoUrl}>
              <span>GitHub</span>
              <Icon name="external" />
            </a>

            <details ref={mobileNavRef} className="mobile-nav">
              <summary aria-label="Navigation menu">
                <Icon name="menu" />
              </summary>
              <nav aria-label="Mobile navigation">
                <a href="#skills" onClick={closeMobileNav}>
                  Skill library
                </a>
                <a href="#workflow" onClick={closeMobileNav}>
                  Workflow
                </a>
                <a href="#lab" onClick={closeMobileNav}>
                  Craft lab
                </a>
                <a href="#ecosystem" onClick={closeMobileNav}>
                  Ecosystem
                </a>
                <a href="#install" onClick={closeMobileNav}>
                  Install
                </a>
                <a href="#commands" onClick={closeMobileNav}>
                  Reference
                </a>
                <a href={repoUrl} onClick={closeMobileNav}>
                  <span>GitHub repository</span>
                  <Icon name="external" />
                </a>
              </nav>
            </details>
          </div>
        </div>
      </header>
    </>
  );
}
