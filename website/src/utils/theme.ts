import { useEffect, useState } from 'react';

export type ThemePreference = 'system' | 'light' | 'dark';

function readStoredPreference(): ThemePreference {
  try {
    const val = localStorage.getItem('ui-theme');
    if (val === 'light' || val === 'dark') return val;
  } catch {
    // Ignore storage access failures.
  }
  const attr = document.documentElement.dataset.theme;
  if (attr === 'light' || attr === 'dark') return attr;
  return 'system';
}

export function applyThemePreference(mode: ThemePreference, persist = true): void {
  const root = document.documentElement;
  const meta = document.querySelector('meta[name="color-scheme"]');
  if (mode === 'system') {
    delete root.dataset.theme;
    if (meta) meta.setAttribute('content', 'light dark');
  } else {
    root.dataset.theme = mode;
    if (meta) meta.setAttribute('content', mode);
  }
  if (persist) {
    try {
      if (mode === 'system') localStorage.removeItem('ui-theme');
      else localStorage.setItem('ui-theme', mode);
    } catch {
      // Ignore storage access failures.
    }
  }
}

export function useThemeState() {
  const [preference, setPreference] = useState<ThemePreference>(() => readStoredPreference());
  const [systemDark, setSystemDark] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.matchMedia('(prefers-color-scheme: dark)').matches : false,
  );

  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onSchemeChange = () => setSystemDark(mq.matches);
    mq.addEventListener('change', onSchemeChange);

    const onStorage = (event: StorageEvent) => {
      if (event.key !== 'ui-theme') return;
      const next: ThemePreference =
        event.newValue === 'light' || event.newValue === 'dark' ? event.newValue : 'system';
      applyThemePreference(next, false);
      setPreference(next);
    };
    window.addEventListener('storage', onStorage);

    return () => {
      mq.removeEventListener('change', onSchemeChange);
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  const updateTheme = (mode: ThemePreference) => {
    applyThemePreference(mode, true);
    setPreference(mode);
  };

  const isDark = preference === 'dark' || (preference === 'system' && systemDark);
  return { preference, isDark, updateTheme };
}

export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.matchMedia('(prefers-reduced-motion: reduce)').matches : false,
  );

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(mq.matches);
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  return reduced;
}
