import { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Target } from 'lucide-react';
import { Button } from '../../components/ui/button';

const ROUND_SECONDS = 30;

export function FocusGame({ onFinish }: { onFinish: (score: number) => void }) {
  const [running, setRunning] = useState(false);
  const [score, setScore] = useState(0);
  const [remaining, setRemaining] = useState(ROUND_SECONDS);
  const [position, setPosition] = useState({ x: 50, y: 50 });
  const [flash, setFlash] = useState(false);
  const frameRef = useRef<number | null>(null);
  const velocityRef = useRef({ x: 0.6, y: 0.5 });

  const moveTarget = useCallback(() => {
    setPosition((current) => {
      let { x, y } = current;
      const velocity = velocityRef.current;
      x += velocity.x;
      y += velocity.y;
      if (x > 88 || x < 12) velocity.x *= -1;
      if (y > 86 || y < 14) velocity.y *= -1;
      velocity.x *= 0.995;
      velocity.y *= 0.995;
      velocityRef.current = velocity;
      return {
        x: Math.min(88, Math.max(12, x)),
        y: Math.min(86, Math.max(14, y)),
      };
    });
  }, []);

  useEffect(() => {
    if (!running) return;
    const loop = (): void => {
      moveTarget();
      frameRef.current = requestAnimationFrame(loop);
    };
    frameRef.current = requestAnimationFrame(loop);
    return () => {
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
    };
  }, [running, moveTarget]);

  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => {
      setRemaining((value) => {
        if (value <= 1) {
          setRunning(false);
          setTimeout(() => onFinish(score), 0);
          return 0;
        }
        return value - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [running, score, onFinish]);

  const hit = (): void => {
    setScore((value) => value + 1);
    setFlash(true);
    setTimeout(() => setFlash(false), 120);
  };

  if (!running) {
    return (
      <div className="flex flex-col items-center gap-5 text-center">
        <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-foreground shadow-lg shadow-accent/20">
          <Target className="h-9 w-9 text-white" />
        </div>
        <div>
          <p className="text-base font-medium text-foreground">Focus tap</p>
          <p className="mt-1 max-w-xs text-sm text-muted-foreground">
            Thirty seconds of simple, absorbing attention. Your hands have one job, and it is not the
            thing you are used to reaching for.
          </p>
        </div>
        <Button
          variant="accent"
          onClick={() => {
            setScore(0);
            setRemaining(ROUND_SECONDS);
            setRunning(true);
          }}
        >
          Start the 30-second round
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex w-full items-center justify-between text-sm">
        <span className="stat-number text-lg font-semibold text-foreground">{score} taps</span>
        <span className="stat-number rounded-full bg-secondary/70 px-3 py-1 text-muted-foreground">
          {remaining}s
        </span>
      </div>
      <div
        className="relative h-72 w-full overflow-hidden rounded-3xl border border-border/60 bg-[radial-gradient(circle_at_50%_50%,rgba(45,212,191,0.12),transparent_70%)]"
        role="application"
        aria-label="Focus tap game"
      >
        <motion.button
          type="button"
          onClick={hit}
          animate={{ left: `${position.x}%`, top: `${position.y}%` }}
          transition={{ type: 'spring', stiffness: 220, damping: 22 }}
          className={`absolute flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-foreground shadow-[0_0_30px_-6px_hsl(var(--foreground)/0.6)] transition-transform ${flash ? 'scale-90' : 'scale-100'}`}
        >
          <Target className="h-6 w-6 text-white" />
          <span className="sr-only">Tap the target</span>
        </motion.button>
      </div>
      <p className="text-xs text-muted-foreground">Tap the moving target as fast as you can.</p>
    </div>
  );
}
