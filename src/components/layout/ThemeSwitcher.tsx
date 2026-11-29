import * as Popover from '@radix-ui/react-popover';
import { Check, Palette } from 'lucide-react';
import { THEMES, applyTheme, resolveTheme } from '../../features/theme/theme';
import { useSettings, useUpdateSettings } from '../../hooks/queries';
import { cn } from '../../lib/utils';

export function ThemeSwitcher() {
  const { data: settings } = useSettings();
  const updateSettings = useUpdateSettings();
  const current = resolveTheme(settings?.theme ?? 'noir');

  const choose = (theme: (typeof THEMES)[number]['id'], event: React.MouseEvent): void => {
    const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
    const origin = { x: event.clientX || rect.left + rect.width / 2, y: event.clientY || rect.top };
    applyTheme(theme, origin);
    void updateSettings.mutateAsync({ theme: theme });
  };

  return (
    <Popover.Root>
      <Popover.Trigger asChild>
        <button
          type="button"
          className="flex h-9 items-center gap-2 rounded-full border border-border/70 bg-background/40 px-3 text-xs font-medium text-muted-foreground transition-colors hover:border-foreground/25 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/70"
          aria-label="Change theme"
        >
          <Palette className="h-4 w-4" />
          <span className="hidden capitalize md:inline">{current}</span>
        </button>
      </Popover.Trigger>

      <Popover.Portal>
        <Popover.Content
          sideOffset={10}
          align="end"
          className="surface-raised z-50 w-72 p-2 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95"
        >
          <p className="px-3 pb-2 pt-2 text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
            Appearance
          </p>
          {THEMES.map((theme) => {
            const active = current === theme.id;
            return (
              <button
                key={theme.id}
                type="button"
                onClick={(event) => choose(theme.id, event)}
                className={cn(
                  'flex w-full items-start gap-3 rounded-xl p-3 text-left transition-colors',
                  active ? 'bg-secondary/70' : 'hover:bg-secondary/40',
                )}
              >
                <span
                  className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border/70"
                  style={{ background: theme.swatch.base }}
                  aria-hidden="true"
                >
                  <span
                    className="h-4 w-4 rounded-full"
                    style={{ background: theme.swatch.accent, boxShadow: `0 0 0 2px ${theme.swatch.surface}` }}
                  />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-1.5 text-sm font-medium text-foreground">
                    {theme.name}
                    {active ? <Check className="h-3.5 w-3.5 text-primary" aria-hidden="true" /> : null}
                  </span>
                  <span className="mt-0.5 block text-xs leading-snug text-muted-foreground">
                    {theme.description}
                  </span>
                </span>
              </button>
            );
          })}
          <p className="px-3 pb-2 pt-2 text-[11px] leading-snug text-muted-foreground/80">
            Follow the system setting
          </p>
          <button
            type="button"
            onClick={(event) => {
              const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
              applyTheme('auto', { x: event.clientX || rect.left, y: event.clientY || rect.top });
              void updateSettings.mutateAsync({ theme: 'auto' });
            }}
            className={cn(
              'mb-1 flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-sm transition-colors',
              settings?.theme === 'auto'
                ? 'bg-secondary/70 text-foreground'
                : 'text-muted-foreground hover:bg-secondary/40 hover:text-foreground',
            )}
          >
            <span
              className="h-3 w-3 rounded-full"
              style={{
                background: 'linear-gradient(120deg, #08080a 50%, #faf9f6 50%)',
              }}
              aria-hidden="true"
            />
            Auto
            {settings?.theme === 'auto' ? (
              <Check className="ml-auto h-3.5 w-3.5 text-primary" aria-hidden="true" />
            ) : null}
          </button>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
