export interface DisciplineSceneSpec {
  code: string;
  specimen: string;
  primary: string;
  secondary: string;
  accent: string;
  metal: string;
}

export const DISCIPLINE_SCENES: Record<string, DisciplineSceneSpec> = {
  'design-system': {
    code: 'SYS-01',
    specimen: 'OKLCH radial color wheel',
    primary: '#f18c54',
    secondary: '#f5d2b8',
    accent: '#ffad76',
    metal: '#c77c4e',
  },
  components: {
    code: 'CMP-02',
    specimen: 'Exploded concentric surface stack',
    primary: '#9aa2e0',
    secondary: '#d4d9ff',
    accent: '#ff9e69',
    metal: '#7c84bd',
  },
  layout: {
    code: 'LAY-03',
    specimen: 'Parametric bento elevation grid',
    primary: '#7cc6c9',
    secondary: '#d6f1f0',
    accent: '#ff9e69',
    metal: '#538e96',
  },
  'data-views': {
    code: 'DAT-04',
    specimen: 'Okabe-Ito analytical stratum',
    primary: '#73b3cf',
    secondary: '#d7edf7',
    accent: '#f5a65b',
    metal: '#48768f',
  },
  forms: {
    code: 'FRM-05',
    specimen: 'Three-stage wizard conduit',
    primary: '#a896d9',
    secondary: '#e6def8',
    accent: '#ffb27a',
    metal: '#7564a8',
  },
  navigation: {
    code: 'NAV-06',
    specimen: 'Spatial command aperture',
    primary: '#7fc2ba',
    secondary: '#d2f0ec',
    accent: '#ff9e69',
    metal: '#4f857f',
  },
  accessibility: {
    code: 'A11Y-07',
    specimen: 'WCAG optical target calipers',
    primary: '#a7bd78',
    secondary: '#e5efd0',
    accent: '#ffad70',
    metal: '#6a8248',
  },
  motion: {
    code: 'MOT-08',
    specimen: 'Harmonic CSS spring ribbon',
    primary: '#be9cd4',
    secondary: '#eddcf7',
    accent: '#ffad76',
    metal: '#85649e',
  },
  'ux-writing': {
    code: 'TXT-09',
    specimen: 'BiDi typographic measure',
    primary: '#df916a',
    secondary: '#fae0d0',
    accent: '#ffd0a8',
    metal: '#9c5c3e',
  },
  'ai-patterns': {
    code: 'AIX-10',
    specimen: 'Streaming token orbital gate',
    primary: '#86add8',
    secondary: '#dceaf9',
    accent: '#ffaa6c',
    metal: '#5478a3',
  },
  handoff: {
    code: 'HND-11',
    specimen: 'Figma-to-code variable bridge',
    primary: '#7bc1a3',
    secondary: '#d8f2e6',
    accent: '#ff9e69',
    metal: '#4e8a71',
  },
  'ux-audit': {
    code: 'AUD-12',
    specimen: 'Heuristic inspection loupe',
    primary: '#d8ad62',
    secondary: '#fbe4b8',
    accent: '#ff9860',
    metal: '#9a7436',
  },
};

export function getDisciplineSpec(category: string): DisciplineSceneSpec {
  return DISCIPLINE_SCENES[category] || DISCIPLINE_SCENES['design-system'];
}
