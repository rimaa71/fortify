import type { ThemeSetting } from '@shared/types';

export type ResolvedTheme = 'noir' | 'ember' | 'paper';

export interface ThemeDefinition {
  id: ResolvedTheme;
  name: string;
  description: string;
  /** Swatch colours used by the theme picker preview. */
  swatch: { base: string; surface: string; accent: string };
}

export const THEMES: ThemeDefinition[] = [
  {
    id: 'noir',
    name: 'Noir',
    description: 'Deep monochrome with soft ambient light. The default.',
    swatch: { base: '#09090c', surface: '#15151a', accent: '#f5f5f7' },
  },
  {
    id: 'ember',
    name: 'Ember',
    description: 'The teal-to-violet identity, for people who like colour.',
    swatch: { base: '#0b1020', surface: '#121a33', accent: '#26a396' },
  },
  {
    id: 'paper',
    name: 'Paper',
    description: 'Warm off-white for daytime use.',
    swatch: { base: '#faf9f6', surface: '#ffffff', accent: '#7c3aed' },
  },
];

const THEME_COLORS: Record<ResolvedTheme, string> = {
  noir: '#08080a',
  ember: '#0b1020',
  paper: '#faf9f6',
};

export function resolveTheme(theme: ThemeSetting): ResolvedTheme {
  if (theme === 'auto') {
    const prefersLight = window.matchMedia('(prefers-color-scheme: light)').matches;
    return prefersLight ? 'paper' : 'noir';
  }
  return theme;
}

function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function syncThemeColor(theme: ResolvedTheme): void {
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', THEME_COLORS[theme]);
}

/** Remembers the choice so the theme can be applied before first paint. */
export function rememberTheme(theme: ThemeSetting): void {
  try {
    localStorage.setItem('fortify:theme', theme);
  } catch {
    /* ignore */
  }
}

/**
 * Applies a theme. When the browser supports the View Transition API the
 * change is revealed with a circular wipe that starts at the pointer, which is
 * what makes switching feel physical rather than a flicker.
 */
export function applyTheme(
  theme: ThemeSetting,
  origin?: { x: number; y: number },
  options: { animate?: boolean } = {},
): void {
  const root = document.documentElement;
  const next = resolveTheme(theme);
  const commit = (): void => {
    root.dataset.theme = next;
    syncThemeColor(next);
  };

  const canTransition =
    options.animate !== false &&
    typeof document.startViewTransition === 'function' &&
    !prefersReducedMotion();

  if (!canTransition) {
    commit();
    rememberTheme(theme);
    return;
  }

  if (origin) {
    const radius = Math.hypot(
      Math.max(origin.x, window.innerWidth - origin.x),
      Math.max(origin.y, window.innerHeight - origin.y),
    );
    root.style.setProperty('--reveal-x', `${origin.x}px`);
    root.style.setProperty('--reveal-y', `${origin.y}px`);
    root.style.setProperty('--reveal-radius', `${radius}px`);
  }

  root.dataset.themeTransition = 'reveal';
  rememberTheme(theme);
  const transition = document.startViewTransition(commit);
  void transition.finished.finally(() => {
    delete root.dataset.themeTransition;
  });
}

/** Keeps `auto` in sync with the operating system. */
export function watchSystemTheme(onChange: () => void): () => void {
  const media = window.matchMedia('(prefers-color-scheme: light)');
  const listener = (): void => onChange();
  media.addEventListener('change', listener);
  return () => media.removeEventListener('change', listener);
}