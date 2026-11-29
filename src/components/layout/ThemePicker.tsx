import { Check } from 'lucide-react';
import { THEMES, applyTheme, resolveTheme } from '../../features/theme/theme';
import { useSettings, useUpdateSettings } from '../../hooks/queries';
import { cn } from '../../lib/utils';
import type { ThemeSetting } from '@shared/types';

export function ThemePicker() {
  const { data: settings } = useSettings();
  const updateSettings = useUpdateSettings();
  const current = resolveTheme(settings?.theme ?? 'noir');

  const choose = (theme: ThemeSetting, event: React.MouseEvent): void => {
    const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
    applyTheme(theme, {
      x: event.clientX || rect.left + rect.width / 2,
      y: event.clientY || rect.top + rect.height / 2,
    });
    void updateSettings.mutateAsync({ theme });
  };

  return (
    <div className="grid gap-2 sm:grid-cols-3">
      {THEMES.map((theme) => {
        const active = current === theme.id && settings?.theme !== 'auto';
        return (
          <button
            key={theme.id}
            type="button"
            onClick={(event) => choose(theme.id, event)}
            aria-pressed={active}
            className={cn(
              'group flex flex-col gap-2 rounded-2xl border p-3 text-left transition-all duration-200 hover:-translate-y-0.5',
              active
                ? 'border-foreground/40 bg-secondary/70'
                : 'border-border/70 bg-background/40 hover:border-foreground/25',
            )}
          >
            <span
              className="relative h-16 w-full overflow-hidden rounded-xl border border-foreground/10"
              style={{ background: theme.swatch.base }}
              aria-hidden="true"
            >
              <span
                className="absolute inset-x-3 top-3 h-2.5 rounded-full"
                style={{ background: theme.swatch.accent, opacity: 0.85 }}
              />
              <span
                className="absolute inset-x-3 top-7 h-1.5 w-2/3 rounded-full"
                style={{ background: theme.swatch.accent, opacity: 0.35 }}
              />
              <span
                className="absolute bottom-2 left-3 right-3 h-4 rounded-md"
                style={{ background: theme.swatch.surface, border: `1px solid ${theme.swatch.accent}33` }}
              />
              {active ? (
                <span className="absolute right-2 top-2 flex h-4 w-4 items-center justify-center rounded-full bg-foreground">
                  <Check className="h-2.5 w-2.5 text-background" aria-hidden="true" />
                </span>
              ) : null}
            </span>
            <span>
              <span className="block text-sm font-medium text-foreground">{theme.name}</span>
              <span className="mt-0.5 block text-[11px] leading-snug text-muted-foreground">
                {theme.description}
              </span>
            </span>
          </button>
        );
      })}
      <button
        type="button"
        onClick={(event) => choose('auto', event)}
        aria-pressed={settings?.theme === 'auto'}
        className={cn(
          'flex items-center gap-2.5 rounded-2xl border px-3 py-2 text-left text-xs text-muted-foreground transition-colors hover:text-foreground',
          settings?.theme === 'auto'
            ? 'border-foreground/40 bg-secondary/70 text-foreground'
            : 'border-border/70 bg-background/40 hover:border-foreground/25',
        )}
      >
        <span
          className="h-3.5 w-3.5 shrink-0 rounded-full"
          style={{ background: 'linear-gradient(120deg, #08080a 50%, #faf9f6 50%)' }}
          aria-hidden="true"
        />
        Auto - follows your system setting
      </button>
    </div>
  );
}
