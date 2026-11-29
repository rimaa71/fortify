import { useCallback, useEffect, useRef } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { AppShell } from './components/layout/AppShell';
import { Toaster } from './components/common/Toaster';
import { UrgeOverlay } from './features/urges/UrgeOverlay';
import { LockScreen } from './pages/LockScreen';
import { Onboarding } from './pages/Onboarding';
import { useProfile, useSettings } from './hooks/queries';
import { useAppStore } from './store/app.store';
import { applyTheme, watchSystemTheme } from './features/theme/theme';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
      staleTime: 15_000,
    },
  },
});

function ThemeController() {
  const { data: settings } = useSettings();
  const reduceMotion = useAppStore((state) => state.reduceMotion);
  const booted = useRef(false);

  useEffect(() => {
    if (!settings) return;
    // First application is instant - no wipe on launch.
    applyTheme(settings.theme, undefined, { animate: booted.current });
    booted.current = true;
    const unwatch = watchSystemTheme(() => {
      if (settings.theme === 'auto') applyTheme('auto');
    });
    return unwatch;
  }, [settings?.theme]);

  useEffect(() => {
    useAppStore.getState().setReduceMotion(Boolean(settings?.reduceMotion));
  }, [settings?.reduceMotion]);

  useEffect(() => {
    document.documentElement.classList.toggle('reduce-motion', reduceMotion);
  }, [reduceMotion]);

  return null;
}

function Root() {
  const { data: profile, isLoading, refetch } = useProfile();
  const locked = useAppStore((state) => state.locked);
  const setLocked = useAppStore((state) => state.setLocked);
  const setMode = useAppStore((state) => state.setMode);
  const setOnboarded = useAppStore((state) => state.setOnboarded);

  useEffect(() => {
    let cancelled = false;
    window.fortify.app
      .hasPin()
      .then((hasPin) => {
        if (!cancelled) setLocked(hasPin);
      })
      .catch(() => {
        if (!cancelled) setLocked(false);
      });
    return () => {
      cancelled = true;
    };
  }, [setLocked]);

  useEffect(() => {
    if (profile) {
      setMode(profile.mode);
      setOnboarded(profile.onboarded);
    }
  }, [profile, setMode, setOnboarded]);

  const refresh = useCallback(async () => {
    await refetch();
    setLocked(false);
  }, [refetch, setLocked]);

  if (isLoading || locked === null) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-background">
        <motion.div
          animate={{ scale: [1, 1.08, 1], opacity: [0.6, 1, 0.6] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
          className="h-16 w-16 rounded-3xl bg-foreground"
        />
        <span className="sr-only">Loading Fortify</span>
      </div>
    );
  }

  if (locked) {
    return (
      <>
        <LockScreen onUnlocked={() => void refresh()} />
        <Toaster />
      </>
    );
  }

  if (!profile?.onboarded) {
    return (
      <>
        <Onboarding onComplete={() => void refetch()} />
        <Toaster />
      </>
    );
  }

  return (
    <>
      <ThemeController />
      <AppShell />
      <UrgeOverlay />
      <Toaster />
    </>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Root />
    </QueryClientProvider>
  );
}
