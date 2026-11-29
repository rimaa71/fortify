import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BookHeart,
  CheckCircle2,
  Compass,
  Music4,
  NotebookPen,
  Play,
  Target,
  Wind,
  X,
} from 'lucide-react';
import { Button } from '../../components/ui/button';
import { Textarea } from '../../components/ui/inputs';
import { Badge } from '../../components/ui/misc';
import { useAppStore } from '../../store/app.store';
import { useCreateUrge, useProfile } from '../../hooks/queries';
import { URGE_QUOTES } from '@shared/copy';
import { BreathingCircle } from './BreathingCircle';
import { DelayTimer } from './DelayTimer';
import { FocusGame } from './FocusGame';
import { Soundscape } from './Soundscape';
import { RelapseDialog } from '../streak/RelapseDialog';

type Technique = 'menu' | 'breathing' | 'delay' | 'game' | 'soundscape' | 'journal' | 'why';

const DELAY_OPTIONS = [5, 10, 15];

export function UrgeOverlay() {
  const open = useAppStore((state) => state.urgeOpen);
  const closeUrge = useAppStore((state) => state.closeUrge);
  const pushToast = useAppStore((state) => state.pushToast);
  const createUrge = useCreateUrge();
  const { data: profile } = useProfile();

  const [technique, setTechnique] = useState<Technique>('menu');
  const [usedTactic, setUsedTactic] = useState<string | null>(null);
  const [quoteIndex, setQuoteIndex] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [delayMinutes, setDelayMinutes] = useState(10);
  const [breathingRunning, setBreathingRunning] = useState(false);
  const [note, setNote] = useState('');
  const [relapseOpen, setRelapseOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    setTechnique('menu');
    setUsedTactic(null);
    setSeconds(0);
    setNote('');
    setBreathingRunning(false);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const timer = setInterval(() => setSeconds((value) => value + 1), 1000);
    return () => clearInterval(timer);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const timer = setInterval(() => {
      setQuoteIndex((index) => (index + 1) % URGE_QUOTES.length);
    }, 12000);
    return () => clearInterval(timer);
  }, [open]);

  const quote = useMemo(() => URGE_QUOTES[quoteIndex], [quoteIndex]);

  const finishSession = async (tactic: string | null, survived = true): Promise<void> => {
    if (survived) {
      await createUrge.mutateAsync({
        survived: true,
        tactic,
        durationSec: seconds,
      });
      pushToast({
        title: 'Urge logged',
        description: 'That was a wave you rode out. It counts.',
        tone: 'success',
      });
      closeUrge();
    }
  };

  const handleGameFinish = (score: number): void => {
    setUsedTactic('game');
    pushToast({
      title: `${score} taps`,
      description: 'Thirty seconds of attention spent on the thing you chose.',
      tone: 'info',
    });
  };

  if (!open) return null;

  return (
    <>
      <AnimatePresence>
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="veil-bg fixed inset-0 z-[90] overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-label="Urge mode"
        >
          <div className="mx-auto flex min-h-full w-full max-w-3xl flex-col px-5 py-8">
            <header className="flex items-center justify-between gap-3">
              <div>
                <Badge variant="accent">
                  <Wind className="h-3 w-3" />
                  Urge mode
                </Badge>
                <p className="stat-number mt-2 text-xs text-muted-foreground">
                  session timer {String(Math.floor(seconds / 60)).padStart(2, '0')}:
                  {String(seconds % 60).padStart(2, '0')}
                </p>
              </div>
              <Button variant="ghost" size="icon" onClick={closeUrge} aria-label="Close urge mode">
                <X className="h-5 w-5" />
              </Button>
            </header>

            <AnimatePresence mode="wait">
              <motion.main
                key={technique}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.28, ease: 'easeOut' }}
                className="flex flex-1 flex-col items-center justify-center gap-8 py-8"
              >
                {technique === 'menu' ? (
                  <div className="flex w-full flex-col items-center gap-8">
                    <div className="flex flex-col items-center gap-3 text-center">
                      <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
                        You are having an urge.
                      </h1>
                      <p className="max-w-xl text-base text-muted-foreground">
                        This is a wave, not an instruction. It usually peaks and fades. Pick one tool and
                        give it a few minutes.
                      </p>
                    </div>

                    <div className="grid w-full gap-3 sm:grid-cols-2">
                      <button
                        type="button"
                        onClick={() => {
                          setUsedTactic('breathing');
                          setTechnique('breathing');
                          setBreathingRunning(true);
                        }}
                        className="group flex items-start gap-4 rounded-2xl border border-border/70 bg-card/60 p-5 text-left transition-all hover:border-primary/50 hover:bg-primary/5"
                      >
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-foreground">
                          <Wind className="h-5 w-5 text-white" />
                        </span>
                        <span>
                          <span className="flex items-center gap-2 text-base font-medium text-foreground">
                            One-minute breathing
                            <Play className="h-3.5 w-3.5 text-primary" />
                          </span>
                          <span className="mt-1 block text-sm text-muted-foreground">
                            Box breathing, four counts in and six out.
                          </span>
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setUsedTactic('delay');
                          setTechnique('delay');
                        }}
                        className="group flex items-start gap-4 rounded-2xl border border-border/70 bg-card/60 p-5 text-left transition-all hover:border-primary/50 hover:bg-primary/5"
                      >
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-secondary">
                          <Compass className="h-5 w-5 text-foreground" />
                        </span>
                        <span>
                          <span className="text-base font-medium text-foreground">Delay timer</span>
                          <span className="mt-1 block text-sm text-muted-foreground">
                            Buy ten minutes. Most urges do not survive them.
                          </span>
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setUsedTactic('game');
                          setTechnique('game');
                        }}
                        className="group flex items-start gap-4 rounded-2xl border border-border/70 bg-card/60 p-5 text-left transition-all hover:border-primary/50 hover:bg-primary/5"
                      >
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-secondary">
                          <Target className="h-5 w-5 text-foreground" />
                        </span>
                        <span>
                          <span className="text-base font-medium text-foreground">Focus tap game</span>
                          <span className="mt-1 block text-sm text-muted-foreground">
                            Thirty seconds of simple, absorbing attention.
                          </span>
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setUsedTactic('soundscape');
                          setTechnique('soundscape');
                        }}
                        className="group flex items-start gap-4 rounded-2xl border border-border/70 bg-card/60 p-5 text-left transition-all hover:border-primary/50 hover:bg-primary/5"
                      >
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-secondary">
                          <Music4 className="h-5 w-5 text-foreground" />
                        </span>
                        <span>
                          <span className="text-base font-medium text-foreground">Calming sound</span>
                          <span className="mt-1 block text-sm text-muted-foreground">
                            Rain, ocean or a low drone, generated on your device.
                          </span>
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setUsedTactic('journal');
                          setTechnique('journal');
                        }}
                        className="group flex items-start gap-4 rounded-2xl border border-border/70 bg-card/60 p-5 text-left transition-all hover:border-primary/50 hover:bg-primary/5"
                      >
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-secondary">
                          <NotebookPen className="h-5 w-5 text-foreground" />
                        </span>
                        <span>
                          <span className="text-base font-medium text-foreground">Write it out</span>
                          <span className="mt-1 block text-sm text-muted-foreground">
                            Name what you want. Naming it takes some of its power.
                          </span>
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setUsedTactic('why_note');
                          setTechnique('why');
                        }}
                        className="group flex items-start gap-4 rounded-2xl border border-border/70 bg-card/60 p-5 text-left transition-all hover:border-primary/50 hover:bg-primary/5"
                      >
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-secondary">
                          <BookHeart className="h-5 w-5 text-foreground" />
                        </span>
                        <span>
                          <span className="text-base font-medium text-foreground">Read your why</span>
                          <span className="mt-1 block text-sm text-muted-foreground">
                            The reason you started, written by you.
                          </span>
                        </span>
                      </button>
                    </div>
                  </div>
                ) : null}

                {technique === 'breathing' ? (
                  <BreathingCircle
                    running={breathingRunning}
                    onComplete={() => {
                      setBreathingRunning(false);
                      pushToast({
                        title: 'One minute done',
                        description: 'Notice that the wave already moved on.',
                        tone: 'success',
                      });
                    }}
                  />
                ) : null}

                {technique === 'delay' ? (
                  <div className="flex flex-col items-center gap-6">
                    <div className="flex flex-wrap justify-center gap-2">
                      {DELAY_OPTIONS.map((minutes) => (
                        <button
                          key={minutes}
                          type="button"
                          onClick={() => setDelayMinutes(minutes)}
                          aria-pressed={delayMinutes === minutes}
                          className={`rounded-full border px-5 py-2 text-sm font-medium transition-colors ${
                            delayMinutes === minutes
                              ? 'border-primary/60 bg-primary/15 text-foreground'
                              : 'border-border/70 text-muted-foreground hover:text-foreground'
                          }`}
                        >
                          {minutes} minutes
                        </button>
                      ))}
                    </div>
                    <DelayTimer
                      minutes={delayMinutes}
                      onStart={() => setUsedTactic('delay')}
                      onFinish={() => {
                        pushToast({
                          title: 'Ten minutes survived',
                          description: 'The urge passed, like it usually does.',
                          tone: 'success',
                        });
                      }}
                      onCancel={() => setTechnique('menu')}
                    />
                  </div>
                ) : null}

                {technique === 'game' ? <FocusGame onFinish={handleGameFinish} /> : null}

                {technique === 'soundscape' ? (
                  <Soundscape
                    onFinish={() => {
                      setUsedTactic('soundscape');
                      pushToast({ title: 'Sound stopped', tone: 'info' });
                    }}
                  />
                ) : null}

                {technique === 'journal' ? (
                  <div className="w-full max-w-xl">
                    <h2 className="text-xl font-semibold text-foreground">What do you actually want right now?</h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Write it in your own words. This note is only saved to your journal if you press
                      save.
                    </p>
                    <Textarea
                      className="mt-4 min-h-[180px]"
                      value={note}
                      onChange={(event) => setNote(event.target.value)}
                      placeholder="Right now I feel... I want... and I already know that tomorrow I would rather..."
                    />
                    <div className="mt-4 flex flex-wrap gap-2">
                      <Button
                        variant="accent"
                        onClick={() => {
                          if (note.trim()) {
                            window.fortify.journal
                              .create({ body: note.trim(), tags: ['urge'], mood: null })
                              .then(() =>
                                pushToast({
                                  title: 'Saved to your journal',
                                  description: 'Private, encrypted, and yours.',
                                  tone: 'success',
                                }),
                              )
                              .catch(() =>
                                pushToast({ title: 'Could not save that note', tone: 'warning' }),
                              );
                          }
                          setUsedTactic('journal');
                          setTechnique('menu');
                        }}
                      >
                        <NotebookPen className="h-4 w-4" />
                        Save and go back
                      </Button>
                      <Button variant="ghost" onClick={() => setTechnique('menu')}>
                        Discard
                      </Button>
                    </div>
                  </div>
                ) : null}

                {technique === 'why' ? (
                  <div className="w-full max-w-xl text-center">
                    <h2 className="text-xl font-semibold text-foreground">Why you started</h2>
                    {profile?.whyNote ? (
                      <blockquote className="mt-4 rounded-2xl border border-border/70 bg-card/60 p-6 text-left text-base leading-relaxed text-foreground/90">
                        {profile.whyNote}
                      </blockquote>
                    ) : (
                      <p className="mt-4 text-sm text-muted-foreground">
                        You have not written your reason yet. You can add it in Settings at any time.
                      </p>
                    )}
                    <Button variant="outline" className="mt-6" onClick={() => setTechnique('menu')}>
                      Back to tools
                    </Button>
                  </div>
                ) : null}
              </motion.main>
            </AnimatePresence>

            <footer className="mt-auto flex flex-col items-center gap-5 pt-6">
              <AnimatePresence mode="wait">
                <motion.blockquote
                  key={quote.text}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  className="max-w-2xl text-center text-sm italic leading-relaxed text-muted-foreground"
                >
                  “{quote.text}”
                  {quote.source ? (
                    <span className="mt-1 block text-xs not-italic text-muted-foreground/70">
                      — {quote.source}
                    </span>
                  ) : null}
                </motion.blockquote>
              </AnimatePresence>

              <div className="flex flex-wrap items-center justify-center gap-3">
                <Button
                  variant="accent"
                  size="lg"
                  onClick={() => void finishSession(usedTactic)}
                  disabled={createUrge.isPending}
                >
                  <CheckCircle2 className="h-4 w-4" />
                  I am still in the fight
                </Button>
                <Button variant="outline" size="lg" onClick={() => setRelapseOpen(true)}>
                  I gave in
                </Button>
              </div>
              <p className="text-center text-xs text-muted-foreground/70">
                Saying "I gave in" logs it and opens a two-minute reflection. No penalty, ever.
              </p>
            </footer>
          </div>
        </motion.div>
      </AnimatePresence>

      <RelapseDialog
        open={relapseOpen}
        onOpenChange={setRelapseOpen}
        onLogged={() => {
          closeUrge();
          pushToast({
            title: 'Logged. Restarting.',
            description: 'You are still in the fight. Start day one whenever you are ready.',
            tone: 'info',
          });
        }}
      />
    </>
  );
}
