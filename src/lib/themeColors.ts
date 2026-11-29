import { useSettings } from '../hooks/queries';
import { resolveTheme, type ResolvedTheme } from '../features/theme/theme';

/**
 * Solid colours for chart/SVG paint.
 *
 * SVG presentation attributes do not resolve CSS `var()`, so components that
 * draw with SVG or canvas read these instead of the theme tokens.
 */
export const THEME_COLORS: Record<
  ResolvedTheme,
  { primary: string; secondary: string; muted: string; destructive: string }
> = {
  noir: { primary: '#f5f5f7', secondary: '#2a2a32', muted: '#8a8a94', destructive: '#e05555' },
  ember: { primary: '#2fc6b2', secondary: '#26314f', muted: '#9aa7c7', destructive: '#e05555' },
  paper: { primary: '#1a1a1e', secondary: '#e4e4e2', muted: '#6a6a72', destructive: '#d93b3b' },
};

export function useThemeColors() {
  const { data: settings } = useSettings();
  return THEME_COLORS[resolveTheme(settings?.theme ?? 'noir')];
}
