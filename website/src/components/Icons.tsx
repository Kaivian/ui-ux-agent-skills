import type { ReactNode } from 'react';

export type IconName =
  | 'design-system'
  | 'components'
  | 'layout'
  | 'data-views'
  | 'forms'
  | 'navigation'
  | 'ux-writing'
  | 'ai-patterns'
  | 'handoff'
  | 'accessibility'
  | 'motion'
  | 'ux-audit'
  | 'search'
  | 'copy'
  | 'book'
  | 'terminal'
  | 'layers'
  | 'external'
  | 'arrow'
  | 'chevron'
  | 'menu'
  | 'check'
  | 'alert'
  | 'reset'
  | 'command'
  | 'agent'
  | 'sun'
  | 'moon'
  | 'monitor'
  | 'filter'
  | 'cube'
  | 'wireframe'
  | 'pause'
  | 'play'
  | 'spark'
  | 'close';

const GLYPHS: Record<IconName, ReactNode> = {
  'design-system': (
    <>
      <circle cx="12" cy="12" r="8" />
      <path d="M12 4v16a8 8 0 0 0 0-16Z" fill="currentColor" stroke="none" />
    </>
  ),
  components: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="3" />
      <path d="M3 9h18m-11 0v11" />
    </>
  ),
  layout: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <path d="M9 4v16m0-10h12" />
    </>
  ),
  'data-views': (
    <>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <path d="M3 10h18M3 15h18M9 10v10" />
    </>
  ),
  forms: (
    <>
      <rect x="4" y="4" width="16" height="16" rx="2" />
      <path d="M8 9h8M8 13h5M8 17h3" />
    </>
  ),
  navigation: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <path d="M9 4v16M5 9h2M5 13h2" />
    </>
  ),
  'ux-writing': <path d="M4 6h16M4 12h12M4 18h8" />,
  'ai-patterns': (
    <path d="M12 3v4M12 17v4M4.9 4.9l2.8 2.8M16.3 16.3l2.8 2.8M3 12h4M17 12h4M4.9 19.1l2.8-2.8M16.3 7.7l2.8-2.8" />
  ),
  handoff: (
    <>
      <rect x="3" y="4" width="7" height="16" rx="1.5" />
      <rect x="14" y="4" width="7" height="16" rx="1.5" />
      <path d="M10 12h4" />
    </>
  ),
  accessibility: (
    <>
      <circle cx="12" cy="5" r="2" />
      <path d="m4 9 8 2 8-2m-8 2v3m0 0-4 7m4-7 4 7" />
    </>
  ),
  motion: <path d="m3 16 5-8m1 8 5-8m1 8 5-8" />,
  'ux-audit': (
    <>
      <circle cx="10" cy="10" r="6" />
      <path d="m15 15 6 6m-14-11 2 2 4-4" />
    </>
  ),
  search: (
    <>
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="m16 16 5 5" />
    </>
  ),
  copy: (
    <>
      <rect x="8" y="8" width="12" height="13" rx="2" />
      <path d="M15 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3" />
    </>
  ),
  book: <path d="M3 4h5c2 0 3 1 4 2 1-1 2-2 4-2h5v14h-5c-2 0-3 1-4 2-1-1-2-2-4-2H3zM12 6v14" />,
  terminal: <path d="m4 6 6 6-6 6m9 0h7" />,
  layers: <path d="m3 8 9-5 9 5-9 5zm0 5 9 5 9-5m-18 5 9 5 9-5" />,
  external: <path d="M13 4h7v7m0-7L10 14m0-9H6a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-4" />,
  arrow: <path d="M4 12h16m-6-6 6 6-6 6" />,
  chevron: <path d="m6 9 6 6 6-6" />,
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  check: <path d="m5 12 4 4L19 6" />,
  alert: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v6m0 4h.01" />
    </>
  ),
  reset: <path d="M3 12a9 9 0 1 0 3-6.7L3 8m0-5v5h5" />,
  command: <path d="m8 9-3 3 3 3m8-6 3 3-3 3m-2-9-4 12" />,
  agent: (
    <>
      <rect x="4" y="7" width="16" height="13" rx="3" />
      <path d="M12 3v4M8 12h.01M16 12h.01M9 16h6" />
    </>
  ),
  sun: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" />
    </>
  ),
  moon: <path d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5 8.5 8.5 0 1 0 20.5 14.2Z" />,
  monitor: (
    <>
      <rect x="3" y="4" width="18" height="12" rx="2" />
      <path d="M8 20h8m-4-4v4" />
    </>
  ),
  filter: <path d="M4 6h16M7 12h10m-7 6h4" />,
  cube: <path d="m12 2 8 4.6v9.8L12 21l-8-4.6V6.6L12 2Zm0 19v-9.6m0 0L4 6.6m8 4.8 8-4.8" />,
  wireframe: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <ellipse cx="12" cy="12" rx="4" ry="8.5" />
      <path d="M3.5 12h17" />
    </>
  ),
  pause: <path d="M8 5v14M16 5v14" />,
  play: <path d="m7 5 12 7-12 7V5Z" />,
  spark: <path d="m12 3 1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3Z" />,
  close: <path d="m6 6 12 12M18 6 6 18" />,
};

export function Icon({ name, className = '' }: { name: IconName; className?: string }) {
  return (
    <svg
      className={className}
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {GLYPHS[name] || GLYPHS.book}
    </svg>
  );
}
