import { useEffect, useMemo, useRef, useState } from 'react';
import type { SiteIndexData } from '../types';
import type { ThemePreference } from '../utils/theme';
import { Icon } from './Icons';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  indexData: SiteIndexData;
  sourceBase: string;
  onInspectSkill: (category: string) => void;
  onThemeChange: (mode: ThemePreference) => void;
}

interface PaletteItem {
  id: string;
  title: string;
  subtitle: string;
  tag: string;
  keywords: string;
  run: () => void;
}

let cachedDisplayTransition: boolean | undefined;

function canTransitionDisplay(): boolean {
  if (cachedDisplayTransition !== undefined) return cachedDisplayTransition;
  if (typeof window === 'undefined' || !window.CSS?.supports?.('transition-behavior', 'allow-discrete') || !document.body) {
    return false;
  }
  const probe = document.createElement('div');
  probe.style.cssText = 'transition: display 1s allow-discrete !important; display: block;';
  document.body.appendChild(probe);
  getComputedStyle(probe).display;
  probe.style.display = 'none';
  cachedDisplayTransition = getComputedStyle(probe).display === 'block';
  probe.remove();
  return cachedDisplayTransition;
}

function supportsTopLayerExit(): boolean {
  return Boolean(window.CSS?.supports?.('overlay', 'auto')) && canTransitionDisplay();
}

export function CommandPalette({
  open,
  onClose,
  indexData,
  sourceBase,
  onInspectSkill,
  onThemeChange,
}: CommandPaletteProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);

  const closeWithAnimation = async () => {
    const dialog = dialogRef.current;
    if (!dialog || !dialog.open) {
      onClose();
      return;
    }
    if (!supportsTopLayerExit()) {
      dialog.setAttribute('data-closing', '');
      const animations = dialog.getAnimations({ subtree: true });
      if (animations.length > 0) {
        await Promise.race([
          Promise.allSettled(animations.map((a) => a.finished)),
          new Promise((resolve) => setTimeout(resolve, 400)),
        ]);
      }
      if (dialog.hasAttribute('data-closing')) {
        dialog.removeAttribute('data-closing');
      }
    }
    if (dialog.open) dialog.close();
    onClose();
  };

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.removeAttribute('data-closing');
      dialog.showModal();
      setQuery('');
      setActiveIndex(0);
      requestAnimationFrame(() => inputRef.current?.focus());
    } else if (!open && dialog.open) {
      void closeWithAnimation();
    }
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleCancel = (event: Event) => {
      event.preventDefault();
      void closeWithAnimation();
    };
    const handleNativeClose = () => {
      dialog.removeAttribute('data-closing');
      onClose();
    };

    dialog.addEventListener('cancel', handleCancel);
    dialog.addEventListener('close', handleNativeClose);

    // Fallback for browsers without <dialog closedby="any">
    let cleanupOutside: (() => void) | undefined;
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      let pressedOutside = false;
      const isOutside = (e: PointerEvent) => {
        const r = dialog.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      const onDown = (e: PointerEvent) => {
        pressedOutside = isOutside(e);
      };
      const onUp = (e: PointerEvent) => {
        if (pressedOutside && isOutside(e)) void closeWithAnimation();
      };
      dialog.addEventListener('pointerdown', onDown);
      dialog.addEventListener('pointerup', onUp);
      cleanupOutside = () => {
        dialog.removeEventListener('pointerdown', onDown);
        dialog.removeEventListener('pointerup', onUp);
      };
    }

    return () => {
      dialog.removeEventListener('cancel', handleCancel);
      dialog.removeEventListener('close', handleNativeClose);
      cleanupOutside?.();
    };
  }, [onClose]);

  const items = useMemo<PaletteItem[]>(() => {
    const jump = (hash: string) => {
      void closeWithAnimation().then(() => {
        const target = document.querySelector(hash);
        target?.scrollIntoView({ behavior: 'smooth' });
      });
    };

    const skillItems: PaletteItem[] = indexData.skills.map((skill) => ({
      id: `skill-${skill.id}`,
      title: skill.displayName,
      subtitle: skill.summary,
      tag: 'Inspect 3D',
      keywords: `${skill.name} ${skill.category} ${skill.tags.join(' ')} ${skill.trigger}`,
      run: () => {
        onInspectSkill(skill.category);
        jump('#hero-atelier');
      },
    }));

    const guideItems: PaletteItem[] = indexData.skills.map((skill) => ({
      id: `guide-${skill.id}`,
      title: `${skill.displayName} — Reader Guide`,
      subtitle: `Open full documentation and references for ${skill.trigger}`,
      tag: 'Docs',
      keywords: `docs guide reference ${skill.name} ${skill.displayName}`,
      run: () => {
        window.location.href = `./skills/${skill.id}.html`;
      },
    }));

    const commandItems: PaletteItem[] = indexData.commands.map((cmd) => ({
      id: `cmd-${cmd.id}`,
      title: cmd.command,
      subtitle: cmd.description,
      tag: 'Command',
      keywords: `command slash ${cmd.command} ${cmd.description}`,
      run: () => {
        window.location.href = `${sourceBase}/${cmd.path}`;
      },
    }));

    const sectionItems: PaletteItem[] = [
      {
        id: 'sec-skills',
        title: 'Jump to Skill Library',
        subtitle: 'Browse and filter all 12 UI/UX engineering disciplines',
        tag: 'Section',
        keywords: 'skills catalog library browse',
        run: () => jump('#skills'),
      },
      {
        id: 'sec-lab',
        title: 'Jump to OKLCH Craft Lab',
        subtitle: 'Live contrast verifier, 3D prism, AI UX & Vietnamese i18n specimens',
        tag: 'Section',
        keywords: 'craft lab oklch contrast playground rtl streaming vietnamese',
        run: () => jump('#lab'),
      },
      {
        id: 'sec-ecosystem',
        title: 'Jump to Plugins, MCP & Evals',
        subtitle: 'Inspect all 8 agent manifests, 5 MCP tools, hooks & 10 defect fixtures',
        tag: 'Section',
        keywords: 'plugins mcp hooks evals claude cursor codex antigravity gemini copilot windsurf',
        run: () => jump('#ecosystem'),
      },
      {
        id: 'sec-install',
        title: 'Jump to Quick Install Console',
        subtitle: 'Copy installation command for Claude, Cursor, Codex, Antigravity & Gemini',
        tag: 'Section',
        keywords: 'install cli npx mcp',
        run: () => jump('#install'),
      },
      {
        id: 'theme-light',
        title: 'Switch Appearance to Light Mode',
        subtitle: 'Warm archival paper surface tokens',
        tag: 'Theme',
        keywords: 'theme appearance light mode',
        run: () => {
          onThemeChange('light');
          void closeWithAnimation();
        },
      },
      {
        id: 'theme-dark',
        title: 'Switch Appearance to Dark Mode',
        subtitle: 'Obsidian studio surface tokens',
        tag: 'Theme',
        keywords: 'theme appearance dark mode',
        run: () => {
          onThemeChange('dark');
          void closeWithAnimation();
        },
      },
      {
        id: 'theme-system',
        title: 'Match System Appearance',
        subtitle: 'Follow OS light-dark preference automatically',
        tag: 'Theme',
        keywords: 'theme system auto light-dark',
        run: () => {
          onThemeChange('system');
          void closeWithAnimation();
        },
      },
    ];

    return [...skillItems, ...sectionItems, ...commandItems, ...guideItems];
  }, [indexData, sourceBase, onInspectSkill, onThemeChange]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items.slice(0, 12);
    return items
      .filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.subtitle.toLowerCase().includes(q) ||
          item.keywords.toLowerCase().includes(q),
      )
      .slice(0, 14);
  }, [items, query]);

  const safeIndex = Math.min(activeIndex, Math.max(0, filtered.length - 1));

  return (
    <dialog
      ref={dialogRef}
      id="cmd-palette"
      className="cmd-dialog"
      aria-labelledby="cmd-palette-title"
      {...({ closedby: 'any' } as Record<string, string>)}
    >
      <div className="cmd-dialog__head">
        <Icon name="search" />
        <h2 id="cmd-palette-title" className="sr-only">
          Showroom Command Palette
        </h2>
        <label htmlFor="cmd-palette-input" className="sr-only">
          Search skills, commands, or themes
        </label>
        <input
          ref={inputRef}
          id="cmd-palette-input"
          type="text"
          autoComplete="off"
          autoFocus
          placeholder="Search 12 skills, 13 slash commands, themes, or sections…"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setActiveIndex(0);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              e.preventDefault();
              e.stopPropagation();
              void closeWithAnimation();
            } else if (e.key === 'ArrowDown' && filtered.length) {
              e.preventDefault();
              setActiveIndex((safeIndex + 1) % filtered.length);
            } else if (e.key === 'ArrowUp' && filtered.length) {
              e.preventDefault();
              setActiveIndex((safeIndex - 1 + filtered.length) % filtered.length);
            } else if (e.key === 'Enter' && filtered[safeIndex]) {
              e.preventDefault();
              filtered[safeIndex].run();
            }
          }}
        />
        <button
          type="button"
          className="cmd-dialog__close"
          onClick={() => {
            void closeWithAnimation();
          }}
        >
          Esc
        </button>
      </div>

      <div className="cmd-dialog__list" role="region" aria-label="Command palette results">
        {filtered.length === 0 ? (
          <p className="cmd-item__sub" style={{ padding: '1rem' }}>
            No matching skills or commands for &ldquo;{query}&rdquo;.
          </p>
        ) : (
          filtered.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              className="cmd-item"
              data-active={idx === safeIndex ? 'true' : 'false'}
              onPointerEnter={() => setActiveIndex(idx)}
              onClick={item.run}
            >
              <span>
                <span className="cmd-item__title">{item.title}</span>
                <span className="cmd-item__sub">{item.subtitle}</span>
              </span>
              <span className="cmd-item__tag">{item.tag}</span>
            </button>
          ))
        )}
      </div>

      <div className="cmd-dialog__foot">
        <span>Arrow keys to navigate · Enter to run</span>
        <span>Ctrl / Cmd + K</span>
      </div>
    </dialog>
  );
}
