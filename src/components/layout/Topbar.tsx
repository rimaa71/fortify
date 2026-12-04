import { Lock } from 'lucide-react';
import { useAppStore, type Route } from '../../store/app.store';
import { Badge } from '../ui/misc';
import { ThemeSwitcher } from './ThemeSwitcher';
import { ShortcutsHelp } from './ShortcutsHelp';
import { useProfile, useSettings } from '../../hooks/queries';

const TITLES: Record<Route, { title: string; subtitle: string }> = {
  home: { title: 'Home', subtitle: 'One day at a time. This one counts.' },
  journal: { title: 'Journal', subtitle: 'Write it down. Only you can read it.' },
  urges: { title: 'Urges', subtitle: 'Every wave you rode out.' },
  learn: { title: 'Learn', subtitle: 'Short, honest science. No hype.' },
  stats: { title: 'Stats', subtitle: 'Your data, your patterns.' },
  settings: { title: 'Settings', subtitle: 'Privacy, reminders and control.' },
  donate: { title: 'Support Fortify', subtitle: 'Ways to keep it free and private.' },
};

export function Topbar() {
  const route = useAppStore((state) => state.route);
  const mode = useAppStore((state) => state.mode);
  const { data: settings } = useSettings();
  const { data: profile } = useProfile();
  const meta = TITLES[route];

  return (
    <header className="flex shrink-0 items-center justify-between gap-4 border-b border-border/60 bg-background/60 px-5 py-4 backdrop-blur-xl lg:px-8">
      <div className="min-w-0">
        <div className="flex items-center gap-2.5">
          <h1 className="truncate text-lg font-semibold tracking-tight text-foreground">
            {meta.title}
          </h1>
          <Badge
            variant="outline"
            className="border-foreground/15 text-muted-foreground"
          >
            {mode === 'teen' ? 'Teen mode' : 'Adult mode'}
          </Badge>
        </div>
        <p className="hidden truncate text-xs text-muted-foreground sm:block">{meta.subtitle}</p>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <ThemeSwitcher />
        <ShortcutsHelp />
        {profile?.hasPin ? (
          <button
            type="button"
            onClick={() => {
              void window.fortify.app.lock();
              useAppStore.getState().setLocked(true);
            }}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-border/70 bg-background/40 text-muted-foreground transition-colors hover:border-foreground/25 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/70"
            aria-label="Lock Fortify now"
            title="Lock Fortify now"
          >
            <Lock className="h-4 w-4" />
          </button>
        ) : null}
        <span className="sr-only">Disguised window: {settings?.disguiseEnabled ? 'on' : 'off'}</span>
      </div>
    </header>
  );
}
