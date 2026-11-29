import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, CheckCircle2, HeartHandshake, Lock, ShieldCheck, Sparkles } from 'lucide-react';
import logo from '../assets/fortify-logo.png';
import { Button } from '../components/ui/button';
import { Textarea } from '../components/ui/inputs';
import { Disclaimer } from '../components/common/states';
import { useAppStore } from '../store/app.store';
import { toast } from '../store/app.store';
import type { AppMode } from '@shared/types';

interface Step {
  id: number;
  title: string;
  subtitle: string;
}

const STEPS: Step[] = [
  { id: 1, title: 'A private place to keep count', subtitle: 'Everything happens on this device.' },
  { id: 2, title: 'Who is this for?', subtitle: 'You can change this whenever you like.' },
  { id: 3, title: 'Why are you here?', subtitle: 'Write it for the version of you that forgets.' },
  { id: 4, title: 'One decision at a time', subtitle: 'Here is how the app works.' },
];

export function Onboarding({ onComplete }: { onComplete: () => void }) {
  const [step, setStep] = useState(1);
  const [mode, setMode] = useState<AppMode>('adult');
  const [why, setWhy] = useState('');
  const [saving, setSaving] = useState(false);
  const setModeStore = useAppStore((state) => state.setMode);

  const finish = async (): Promise<void> => {
    setSaving(true);
    try {
      await window.fortify.app.completeOnboarding({ mode, whyNote: why.trim() });
      setModeStore(mode);
      toast.success('You are set', 'Day one starts whenever you are ready.');
      onComplete();
    } finally {
      setSaving(false);
    }
  };

  const meta = STEPS[step - 1];

  return (
    <div className="veil-bg-teal fixed inset-0 z-[80] overflow-y-auto">
      <div className="mx-auto flex min-h-full w-full max-w-2xl flex-col px-6 py-10">
        <div className="flex items-center gap-3">
          <img
            src={logo}
            alt=""
            width={36}
            height={36}
            className="h-9 w-9 rounded-xl border border-foreground/10 object-cover"
          />
          <span className="text-sm font-semibold tracking-tight text-foreground">Fortify</span>
        </div>

        <div className="flex items-center gap-2 pt-8">
          {STEPS.map((item) => (
            <span
              key={item.id}
              className={`h-1.5 flex-1 rounded-full transition-colors ${
                item.id <= step ? 'bg-primary' : 'bg-secondary'
              }`}
              aria-hidden="true"
            />
          ))}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            className="flex flex-1 flex-col justify-center py-10"
          >
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
              Step {step} of {STEPS.length}
            </p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
              {meta.title}
            </h1>
            <p className="mt-2 text-base text-muted-foreground">{meta.subtitle}</p>

            {step === 1 ? (
              <div className="mt-8 flex flex-col gap-3">
                {[
                  {
                    icon: Lock,
                    title: 'Encrypted on your machine',
                    body: 'Your journal and notes are encrypted with AES-256-GCM before they are written to disk. The key never leaves this computer.',
                  },
                  {
                    icon: ShieldCheck,
                    title: 'No accounts, no analytics, no tracking',
                    body: 'Fortify does not phone home. There is no server, no telemetry and no sign-in. Disconnect from the internet and it still works.',
                  },
                  {
                    icon: HeartHandshake,
                    title: 'No shame, ever',
                    body: 'A reset is logged as information, not a failure. The app never calls you weak, dirty or broken - because that is not true.',
                  },
                ].map((item) => (
                  <div
                    key={item.title}
                    className="flex items-start gap-4 rounded-2xl border border-border/60 bg-card/60 p-5"
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-secondary">
                      <item.icon className="h-5 w-5 text-primary" />
                    </span>
                    <span>
                      <span className="block text-sm font-semibold text-foreground">{item.title}</span>
                      <span className="mt-1 block text-sm text-muted-foreground">{item.body}</span>
                    </span>
                  </div>
                ))}
              </div>
            ) : null}

            {step === 2 ? (
              <div className="mt-8 grid gap-3 sm:grid-cols-2">
                <ModeCard
                  title="Teen mode"
                  body="Plain language, age-appropriate lessons, and gentle prompts to involve a parent, teacher or counsellor. No explicit content anywhere."
                  selected={mode === 'teen'}
                  onSelect={() => setMode('teen')}
                />
                <ModeCard
                  title="Adult mode"
                  body="The full library, including deeper neurobiology and habit-loop material, plus the optional accountability partner."
                  selected={mode === 'adult'}
                  onSelect={() => setMode('adult')}
                />
              </div>
            ) : null}

            {step === 3 ? (
              <div className="mt-8 flex flex-col gap-4">
                <Textarea
                  value={why}
                  onChange={(event) => setWhy(event.target.value)}
                  rows={6}
                  placeholder="I want to be present with the people I love. I want to stop losing hours to something that gives me nothing back..."
                />
                <p className="text-sm text-muted-foreground">
                  This note is encrypted and shown back to you in Urge Mode, when you need the reason most.
                </p>
                {mode === 'teen' ? (
                  <p className="rounded-xl border border-primary/30 bg-primary/10 p-4 text-sm text-foreground/90">
                    If something in your life is getting hard to manage on your own, talking to a parent,
                    teacher, school counsellor or doctor is a good idea - and it is not a punishment.
                  </p>
                ) : null}
              </div>
            ) : null}

            {step === 4 ? (
              <div className="mt-8 flex flex-col gap-3">
                {[
                  'The big number on Home is your current streak, down to the second.',
                  'The amber button is for Urge Mode: breathing, a delay timer, a focus game and your why note.',
                  'A reset asks one question - what triggered it - and then helps you restart. That is the whole loop.',
                ].map((line) => (
                  <div key={line} className="flex items-start gap-3 text-sm text-foreground/85">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-foreground/70" />
                    <span>{line}</span>
                  </div>
                ))}
                <p className="mt-4 text-xs text-muted-foreground/80">
                  Fortify is free and there are no ads. If it helps you, you can support it later from
                  Settings.
                </p>
                <Disclaimer className="mt-2" />
              </div>
            ) : null}
          </motion.div>
        </AnimatePresence>

        <div className="flex items-center justify-between gap-3 border-t border-border/60 pt-6">
          <Button variant="ghost" onClick={() => setStep((value) => Math.max(1, value - 1))} disabled={step === 1}>
            Back
          </Button>
          {step < STEPS.length ? (
            <Button variant="accent" onClick={() => setStep((value) => value + 1)}>
              Continue
              <ArrowRight className="h-4 w-4" />
            </Button>
          ) : (
            <Button variant="accent" size="lg" onClick={() => void finish()} disabled={saving}>
              <Sparkles className="h-4 w-4" />
              {saving ? 'Setting up...' : 'Open Fortify'}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

function ModeCard({
  title,
  body,
  selected,
  onSelect,
}: {
  title: string;
  body: string;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      className={`flex flex-col gap-2 rounded-2xl border p-5 text-left transition-all ${
        selected
          ? 'border-primary/70 bg-primary/10 shadow-lg shadow-primary/10'
          : 'border-border/60 bg-card/50 hover:border-border'
      }`}
    >
      <span className="flex items-center justify-between">
        <span className="text-base font-semibold text-foreground">{title}</span>
        {selected ? <CheckCircle2 className="h-5 w-5 text-primary" /> : null}
      </span>
      <span className="text-sm text-muted-foreground">{body}</span>
    </button>
  );
}
