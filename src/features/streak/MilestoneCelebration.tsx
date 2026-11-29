import { motion } from 'framer-motion';
import { useEffect } from 'react';
import { X } from 'lucide-react';
import { Button } from '../../components/ui/button';

const COPY: Record<number, { title: string; body: string }> = {
  1: {
    title: 'Day one',
    body: 'The first one is the hardest. You are still here, and that is the whole trick.',
  },
  3: {
    title: 'Three days',
    body: 'The first real stretch. Sleep and mood usually start shifting around now.',
  },
  7: {
    title: 'One week',
    body: 'A week of choices, not a week of luck. That difference is what changes you.',
  },
  14: {
    title: 'Two weeks',
    body: 'The habit loop is weakening. The cues still arrive - they just have less pull.',
  },
  30: {
    title: 'One month',
    body: 'Thirty days of data, and not one of them says you cannot do this.',
  },
  60: {
    title: 'Two months',
    body: 'You are living the pattern instead of fighting it. That is the goal.',
  },
  90: {
    title: 'Three months',
    body: 'Three months. Whatever anyone promised you at day 90, the real win is showing up.',
  },
  180: {
    title: 'Half a year',
    body: 'Half a year of yourself. That is not a streak, that is a life.',
  },
  365: {
    title: 'A full year',
    body: 'Three hundred and sixty-five days. You do not need this app the way you did - and that is a good thing.',
  },
};

export function MilestoneCelebration({
  days,
  open,
  onClose,
}: {
  days: number;
  open: boolean;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;
  const copy = COPY[days] ?? {
    title: `${days} days`,
    body: 'Another stretch of days you chose yourself.',
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="veil-bg fixed inset-0 z-[96] flex items-center justify-center px-5"
      role="dialog"
      aria-modal="true"
      aria-label={`Milestone: ${copy.title}`}
    >
      <div className="relative flex w-full max-w-lg flex-col items-center gap-6 text-center">
        <motion.div
          initial={{ scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 220, damping: 18, delay: 0.05 }}
          className="relative flex h-28 w-28 items-center justify-center rounded-3xl border border-foreground/15 bg-gradient-surface"
        >
          <motion.span
            aria-hidden="true"
            className="absolute inset-0 rounded-3xl"
            style={{
              background:
                'radial-gradient(circle at 50% 40%, hsl(var(--foreground) / 0.22), transparent 65%)',
            }}
            animate={{ scale: [1, 1.35, 1], opacity: [0.5, 0.2, 0.5] }}
            transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
          />
          <span className="stat-number relative text-5xl font-semibold tracking-tight text-foreground">
            {days}
          </span>
        </motion.div>

        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-muted-foreground">
            Streak milestone
          </p>
          <h2 className="mt-2 text-3xl font-semibold tracking-tight text-foreground">
            {copy.title}
          </h2>
          <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-muted-foreground">
            {copy.body}
          </p>
        </div>

        <Button variant="accent" size="lg" onClick={onClose}>
          Keep going
        </Button>
        <button
          type="button"
          onClick={onClose}
          className="absolute -right-1 -top-1 flex h-8 w-8 items-center justify-center rounded-full border border-border/70 bg-background/60 text-muted-foreground transition-colors hover:text-foreground"
          aria-label="Close"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </motion.div>
  );
}
