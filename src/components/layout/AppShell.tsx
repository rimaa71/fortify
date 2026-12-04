import { lazy, Suspense, useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Home, NotebookPen, Settings, BarChart3, BookOpen, Wind } from 'lucide-react';
import { useAppStore, type Route } from '../../store/app.store';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import { PanicButton } from './PanicButton';
import { Skeleton } from '../ui/misc';
import { cn } from '../../lib/utils';

// Heavy screens are code-split so the first paint stays small.
const HomePage = lazy(() => import('../../pages/Home').then((module) => ({ default: module.HomePage })));
const JournalPage = lazy(() =>
  import('../../pages/Journal').then((module) => ({ default: module.JournalPage })),
);
const UrgesPage = lazy(() => import('../../pages/Urges').then((module) => ({ default: module.UrgesPage })));
const LearnPage = lazy(() => import('../../pages/Learn').then((module) => ({ default: module.LearnPage })));
const StatsPage = lazy(() => import('../../pages/Stats').then((module) => ({ default: module.StatsPage })));
const SettingsPage = lazy(() =>
  import('../../pages/Settings').then((module) => ({ default: module.SettingsPage })),
);
const DonatePage = lazy(() => import('../../pages/Donate').then((module) => ({ default: module.DonatePage })));

const MOBILE_NAV: { route: Route; label: string; icon: typeof Home }[] = [
  { route: 'home', label: 'Home', icon: Home },
  { route: 'journal', label: 'Journal', icon: NotebookPen },
  { route: 'urges', label: 'Urges', icon: Wind },
  { route: 'learn', label: 'Learn', icon: BookOpen },
  { route: 'stats', label: 'Stats', icon: BarChart3 },
  { route: 'settings', label: 'Settings', icon: Settings },
];

const ROUTE_ORDER: Route[] = ['home', 'journal', 'urges', 'learn', 'stats', 'settings'];

export function AppShell() {
  const route = useAppStore((state) => state.route);
  const setRoute = useAppStore((state) => state.setRoute);
  const mounted = useRef(false);

  useEffect(() => {
    mounted.current = true;
  }, []);

  useEffect(() => {
    const off = window.fortify.app.onUrgeHotkey(() => {
      useAppStore.getState().openUrge();
    });
    return off;
  }, []);

  useEffect(() => {
    const off = window.fortify.app.onDemoRoute((next) => {
      setRoute(next as Route);
    });
    return off;
  }, [setRoute]);

  // Developer aid: `electron . --demo=learn` opens straight into a screen.
  useEffect(() => {
    const demo = window.fortify.app.initialDemo;
    if (!demo) return;
    if (demo === 'urge') {
      useAppStore.getState().openUrge();
    } else {
      setRoute(demo as Route);
    }
  }, [setRoute]);

  // Keyboard navigation: Ctrl/Cmd + 1..6, Ctrl/Cmd + Shift + U for Urge Mode.
  useEffect(() => {
    const onKey = (event: KeyboardEvent): void => {
      const modifier = event.ctrlKey || event.metaKey;
      if (!modifier) return;
      const digit = Number(event.key);
      if (digit >= 1 && digit <= ROUTE_ORDER.length) {
        event.preventDefault();
        setRoute(ROUTE_ORDER[digit - 1]);
        return;
      }
      if (event.key.toLowerCase() === 'u' && event.shiftKey) {
        event.preventDefault();
        useAppStore.getState().openUrge();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [setRoute]);

  return (
    <div className="flex h-screen w-full overflow-hidden bg-background">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar />
        <main className="flex-1 overflow-y-auto px-5 py-6 lg:px-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={route}
              // The first paint must be fully visible: a throttled window can
              // pause the animation clock, and content must never depend on it.
              initial={mounted.current ? { opacity: 0, y: 8 } : false}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              transition={{ duration: 0.19, ease: [0.16, 1, 0.3, 1] }}
              className="mx-auto w-full max-w-6xl"
            >
              <Suspense
                fallback={
                  <div className="flex flex-col gap-4">
                    <Skeleton className="h-20 w-full" />
                    <Skeleton className="h-64 w-full" />
                  </div>
                }
              >
                {route === 'home' ? <HomePage /> : null}
                {route === 'journal' ? <JournalPage /> : null}
                {route === 'urges' ? <UrgesPage /> : null}
                {route === 'learn' ? <LearnPage /> : null}
                {route === 'stats' ? <StatsPage /> : null}
                {route === 'settings' ? <SettingsPage /> : null}
                {route === 'donate' ? <DonatePage /> : null}
              </Suspense>
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      <nav
        className="fixed inset-x-0 bottom-0 z-40 flex items-center justify-around border-t border-border/50 bg-background/85 px-2 py-2 backdrop-blur-xl lg:hidden"
        aria-label="Primary"
      >
        {MOBILE_NAV.map((item) => {
          const Icon = item.icon;
          const active = route === item.route;
          return (
            <button
              key={item.route}
              type="button"
              onClick={() => setRoute(item.route)}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'flex flex-col items-center gap-1 rounded-xl px-3 py-1.5 text-[11px] transition-colors duration-200',
                active ? 'text-foreground' : 'text-muted-foreground hover:text-foreground',
              )}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              {item.label}
            </button>
          );
        })}
      </nav>

      <PanicButton />
    </div>
  );
}
