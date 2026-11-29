import { motion } from 'framer-motion';
import { BarChart3, BookOpen, Home, NotebookPen, Settings, Wind } from 'lucide-react';
import logo from '../../assets/fortify-logo.png';
import { useAppStore, type Route } from '../../store/app.store';
import { cn } from '../../lib/utils';
import { useGamification } from '../../hooks/queries';
import { DONATION } from '@shared/donate';

const NAV: { route: Route; label: string; icon: typeof Home }[] = [
  { route: 'home', label: 'Home', icon: Home },
  { route: 'journal', label: 'Journal', icon: NotebookPen },
  { route: 'urges', label: 'Urges', icon: Wind },
  { route: 'learn', label: 'Learn', icon: BookOpen },
  { route: 'stats', label: 'Stats', icon: BarChart3 },
  { route: 'settings', label: 'Settings', icon: Settings },
];

export function Sidebar() {
  const route = useAppStore((state) => state.route);
  const setRoute = useAppStore((state) => state.setRoute);
  const { data: game } = useGamification();

  return (
    <aside className="hidden h-full w-64 shrink-0 flex-col border-r border-border/50 bg-background/40 lg:flex">
      <div className="flex items-center gap-3 px-5 py-5">
        <img
          src={logo}
          alt="Fortify"
          width={40}
          height={40}
          className="h-10 w-10 rounded-xl border border-border/70 object-cover"
        />
        <div className="min-w-0">
          <p className="text-base font-semibold leading-tight tracking-tight text-foreground">
            Fortify
          </p>
          <p className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/80">
            private by design
          </p>
        </div>
      </div>

      <nav className="flex-1 space-y-0.5 px-3" aria-label="Main navigation">
        {NAV.map((item) => {
          const Icon = item.icon;
          const active = route === item.route;
          return (
            <button
              key={item.route}
              type="button"
              onClick={() => setRoute(item.route)}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'group relative flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors duration-200',
                active ? 'text-foreground' : 'text-muted-foreground hover:text-foreground',
              )}
            >
              {active ? (
                <motion.span
                  layoutId="nav-active"
                  className="absolute inset-0 rounded-xl border border-foreground/10 bg-secondary/70 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06),0_8px_20px_-12px_rgba(0,0,0,0.8)] dark:border-white/10"
                  transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                />
              ) : null}
              <Icon className="relative h-4 w-4" />
              <span className="relative">{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="m-3 space-y-2">
        <div className="gradient-surface rounded-2xl border border-border/60 p-4">
          <div className="flex items-baseline justify-between">
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
              Level {game?.level ?? 1}
            </p>
            <p className="stat-number text-xs text-muted-foreground">{game?.xp ?? 0} XP</p>
          </div>
          <p className="mt-1 text-base font-semibold text-foreground">
            {game?.levelName ?? 'Spark'}
          </p>
          <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-foreground/80 transition-[width] duration-700"
              style={{ width: `${Math.round((game?.progressToNext ?? 0) * 100)}%` }}
            />
          </div>
          <p className="mt-2 text-[11px] text-muted-foreground/80">
            {game?.xpToNext ? `${game.xpToNext} XP to the next level` : 'Top level reached'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setRoute('settings')}
          className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs text-muted-foreground transition-colors hover:text-foreground"
        >
          <span className="flex h-6 w-6 items-center justify-center rounded-md border border-border/70">
            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="M12 21s-7-4.5-9.5-9A5.5 5.5 0 0 1 12 6.5 5.5 5.5 0 0 1 21.5 12C19 16.5 12 21 12 21z" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
          <span className="min-w-0">
            <span className="block font-medium text-foreground">Support Fortify</span>
            <span className="block truncate">Donate {DONATION.asset} ({DONATION.network})</span>
          </span>
        </button>
      </div>
    </aside>
  );
}
