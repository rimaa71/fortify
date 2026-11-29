import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useThemeColors } from '../../lib/themeColors';

type Phase = 'in' | 'hold' | 'out' | 'rest';

const PHASES: { phase: Phase; label: string; seconds: number; scale: number }[] = [
  { phase: 'in', label: 'Breathe in', seconds: 4, scale: 1 },
  { phase: 'hold', label: 'Hold', seconds: 4, scale: 1 },
  { phase: 'out', label: 'Breathe out', seconds: 6, scale: 0.62 },
  { phase: 'rest', label: 'Hold', seconds: 2, scale: 0.62 },
];

export function BreathingCircle({
  onComplete,
  running,
  totalSeconds = 60,
}: {
  onComplete: () => void;
  running: boolean;
  totalSeconds?: number;
}) {
  const [index, setIndex] = useState(0);
  const [remaining, setRemaining] = useState(totalSeconds);
  const completedRef = useRef(false);
  const colors = useThemeColors();

  useEffect(() => {
    if (!running) return;
    const phaseTimer = setInterval(() => {
      setIndex((current) => (current + 1) % PHASES.length);
    }, PHASES[index].seconds * 1000);
    return () => clearInterval(phaseTimer);
  }, [index, running]);

  useEffect(() => {
    if (!running) return;
    const tick = setInterval(() => {
      setRemaining((value) => {
        if (value <= 1) {
          if (!completedRef.current) {
            completedRef.current = true;
            setTimeout(onComplete, 0);
          }
          return 0;
        }
        return value - 1;
      });
    }, 1000);
    return () => clearInterval(tick);
  }, [running, onComplete]);

  const current = PHASES[index];
  const progress = 1 - remaining / totalSeconds;

  return (
    <div className="flex flex-col items-center gap-6">
      <div className="relative flex h-64 w-64 items-center justify-center">
        <div
          className="absolute inset-0 rounded-full"
          style={{
            background: `radial-gradient(circle, ${colors.primary}1f, transparent 65%)`,
          }}
          aria-hidden="true"
        />
        <AnimatePresence mode="wait">
          <motion.div
            key={current.phase + index}
            initial={{ scale: current.scale * 0.92, opacity: 0.75 }}
            animate={{ scale: current.scale, opacity: 1 }}
            exit={{ scale: current.scale * 0.98, opacity: 0 }}
            transition={{ duration: current.seconds * 0.95, ease: 'easeInOut' }}
            className="absolute inset-6 rounded-full"
            style={{
              border: `1px solid ${colors.primary}26`,
              background: `radial-gradient(circle at 30% 25%, ${colors.primary}59, ${colors.primary}1a 60%, transparent)`,
              boxShadow: `0 0 80px -20px ${colors.primary}66`,
            }}
          />
        </AnimatePresence>
        <div className="relative z-10 flex flex-col items-center gap-1 text-center">
          <motion.p
            key={current.label + index}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 260, ease: 'easeOut' }}
            className="text-xl font-semibold tracking-tight text-foreground"
          >
            {current.label}
          </motion.p>
          <p className="stat-number text-3xl font-light text-foreground/70">{remaining}s</p>
        </div>
        <svg className="absolute inset-0 -rotate-90" viewBox="0 0 100 100" aria-hidden="true">
          <circle cx="50" cy="50" r="48" fill="none" stroke={colors.secondary} strokeOpacity="0.25" strokeWidth="1.5" />
          <circle
            cx="50"
            cy="50"
            r="48"
            fill="none"
            stroke={colors.primary}
            strokeWidth="2"
            strokeLinecap="round"
            strokeDasharray={2 * Math.PI * 48}
            strokeDashoffset={2 * Math.PI * 48 * (1 - progress)}
            style={{ transition: 'stroke-dashoffset 1s linear' }}
          />
        </svg>
      </div>

      <p className="max-w-sm text-center text-sm leading-relaxed text-muted-foreground">
        Box breathing: in for four, hold, out for six. The wave usually starts losing force before the
        minute is up.
      </p>
    </div>
  );
}
