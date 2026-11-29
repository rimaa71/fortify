import { useState } from 'react';
import { motion } from 'framer-motion';
import { Delete, Lock, ShieldCheck } from 'lucide-react';
import { Button } from '../components/ui/button';
import { toast } from '../store/app.store';

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'clear', '0', 'back'];

export function LockScreen({ onUnlocked }: { onUnlocked: () => void }) {
  const [pin, setPin] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [checking, setChecking] = useState(false);

  const press = (key: string): void => {
    setError(null);
    if (key === 'clear') {
      setPin('');
      return;
    }
    if (key === 'back') {
      setPin((value) => value.slice(0, -1));
      return;
    }
    if (pin.length >= 8) return;
    setPin((value) => `${value}${key}`);
  };

  const submit = async (value: string): Promise<void> => {
    setChecking(true);
    const result = await window.fortify.app.unlock(value);
    setChecking(false);
    if (result.ok) {
      onUnlocked();
      return;
    }
    setError(result.error ?? 'That PIN did not match.');
    setPin('');
  };

  return (
    <div className="veil-bg fixed inset-0 z-[95] flex flex-col items-center justify-center gap-8">
      <div className="flex flex-col items-center gap-3 text-center">
        <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-foreground">
          <Lock className="h-6 w-6 text-background" />
        </span>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">Fortify is locked</h1>
        <p className="max-w-sm text-sm text-muted-foreground">
          Your journal stays encrypted until you enter your PIN. Nothing was sent anywhere in the
          meantime.
        </p>
      </div>

      <div className="flex flex-col items-center gap-4">
        <div className="flex h-3 items-center gap-2" aria-live="polite">
          {Array.from({ length: 8 }).map((_, index) => (
            <span
              key={index}
              className={`h-3 w-3 rounded-full transition-colors ${
                index < pin.length ? 'bg-primary' : 'bg-secondary'
              }`}
            />
          ))}
        </div>
        {error ? (
          <motion.p
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-sm text-destructive"
          >
            {error}
          </motion.p>
        ) : null}

        <div className="grid w-64 grid-cols-3 gap-2">
          {KEYS.map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => press(key)}
              className="flex h-14 items-center justify-center rounded-2xl border border-border/60 bg-card/60 text-lg font-medium text-foreground transition-colors hover:border-primary/50 hover:bg-primary/10"
            >
              {key === 'clear' ? 'Clear' : key === 'back' ? <Delete className="h-5 w-5" /> : key}
            </button>
          ))}
        </div>

        <Button
          variant="accent"
          size="lg"
          className="w-64"
          disabled={pin.length < 4 || checking}
          onClick={() => void submit(pin)}
        >
          <ShieldCheck className="h-4 w-4" />
          {checking ? 'Unlocking...' : 'Unlock'}
        </Button>
      </div>

      <button
        type="button"
        className="text-xs text-muted-foreground/70 underline-offset-4 hover:underline"
        onClick={() =>
          toast.warning(
            'No way around the PIN',
            'The encryption key is derived from it. Removing the PIN has to be done from an unlocked session.',
          )
        }
      >
        I forgot my PIN
      </button>
    </div>
  );
}
