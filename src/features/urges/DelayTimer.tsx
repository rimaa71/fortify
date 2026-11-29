import { useEffect, useRef, useState } from 'react';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { Button } from '../../components/ui/button';
import { useThemeColors } from '../../lib/themeColors';

export function DelayTimer({
  minutes,
  onFinish,
  onCancel,
  onStart,
}: {
  minutes: number;
  onFinish: () => void;
  onCancel: () => void;
  onStart?: () => void;
}) {
  const total = minutes * 60;
  const [remaining, setRemaining] = useState(total);
  const [running, setRunning] = useState(false);
  const doneRef = useRef(false);

  useEffect(() => {
    setRemaining(total);
    setRunning(false);
    doneRef.current = false;
  }, [total]);

  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => {
      setRemaining((value) => {
        if (value <= 1) {
          if (!doneRef.current) {
            doneRef.current = true;
            setRunning(false);
            setTimeout(onFinish, 0);
          }
          return 0;
        }
        return value - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [running, onFinish]);

  const mm = String(Math.floor(remaining / 60)).padStart(2, '0');
  const ss = String(remaining % 60).padStart(2, '0');
  const progress = 1 - remaining / total;
  const circumference = 2 * Math.PI * 52;
  const colors = useThemeColors();

  return (
    <div className="flex flex-col items-center gap-6">
      <div className="relative flex h-56 w-56 items-center justify-center">
        <svg className="absolute inset-0 -rotate-90" viewBox="0 0 120 120" aria-hidden="true">
          <circle cx="60" cy="60" r="52" fill="none" stroke={colors.secondary} strokeOpacity="0.3" strokeWidth="3" />
          <circle
            cx="60"
            cy="60"
            r="52"
            fill="none"
            stroke={colors.primary}
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={circumference * (1 - progress)}
            style={{ transition: 'stroke-dashoffset 1s linear' }}
          />
        </svg>
        <div className="flex flex-col items-center">
          <p className="stat-number text-4xl font-light tracking-tight text-foreground">
            {mm}:{ss}
          </p>
          <p className="mt-1 text-xs uppercase tracking-[0.2em] text-muted-foreground">delay timer</p>
        </div>
      </div>

      <p className="max-w-sm text-center text-sm text-muted-foreground">
        Most urges peak and fade well inside {minutes} minutes. You are not fighting it - you are just
        buying time.
      </p>

      <div className="flex flex-wrap items-center justify-center gap-2">
        {!running ? (
          <Button
            variant="accent"
            onClick={() => {
              setRunning(true);
              onStart?.();
            }}
          >
            <Play className="h-4 w-4" />
            {remaining === total ? 'Start timer' : 'Resume'}
          </Button>
        ) : (
          <Button variant="secondary" onClick={() => setRunning(false)}>
            <Pause className="h-4 w-4" />
            Pause
          </Button>
        )}
        <Button
          variant="ghost"
          onClick={() => {
            setRemaining(total);
            setRunning(false);
            doneRef.current = false;
          }}
        >
          <RotateCcw className="h-4 w-4" />
          Reset
        </Button>
        <Button variant="outline" onClick={onCancel}>
          Close timer
        </Button>
      </div>
    </div>
  );
}
