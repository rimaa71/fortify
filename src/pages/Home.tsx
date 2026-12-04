import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Award,
  CalendarCheck,
  CheckCircle2,
  ChevronRight,
  Copy,
  Flame,
  Heart,
  ListChecks,
  NotebookPen,
  Play,
  RefreshCw,
  Sparkles,
  Trophy,
  Users,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge, Progress, Skeleton } from '../components/ui/misc';
import { CalendarHeatmap } from '../features/streak/CalendarHeatmap';
import { QuickJournal } from '../features/journal/QuickJournal';
import { RelapseDialog } from '../features/streak/RelapseDialog';
import { ReflectionScreen } from '../features/streak/ReflectionScreen';
import { MilestoneCelebration } from '../features/streak/MilestoneCelebration';
import { useCountUp } from '../lib/useCountUp';
import {
  useCalendar,
  useGamification,
  useProfile,
  useSettings,
  useStartStreak,
  useStats,
  useStreak,
  useUpdateSettings,
} from '../hooks/queries';
import { useAppStore, toast } from '../store/app.store';
import { URGE_QUOTES } from '@shared/copy';
import { iconFor } from '../lib/icons';

const MILESTONES = [1, 3, 7, 14, 30, 60, 90, 180, 365];

function formatDayKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function nextMilestone(days: number): { target: number; previous: number } | null {
  for (const target of MILESTONES) {
    if (days < target) {
      const index = MILESTONES.indexOf(target);
      return { target, previous: index > 0 ? MILESTONES[index - 1] : 0 };
    }
  }
  return null;
}

export function HomePage() {
  const { data: streak, isLoading } = useStreak();
  const { data: game } = useGamification();
  const { data: stats } = useStats();
  const { data: profile } = useProfile();
  const { data: settings } = useSettings();
  const updateSettings = useUpdateSettings();
  const startStreak = useStartStreak();
  const openUrge = useAppStore((state) => state.openUrge);
  const mode = useAppStore((state) => state.mode);
  const setRoute = useAppStore((state) => state.setRoute);

  const [relapseOpen, setRelapseOpen] = useState(false);
  const [reflectionOpen, setReflectionOpen] = useState(false);
  const [quoteIndex, setQuoteIndex] = useState(0);
  const [celebrated, setCelebrated] = useState<number | null>(null);

  const range = useMemo(() => {
    const today = new Date();
    const from = new Date(today);
    from.setDate(from.getDate() - 181);
    return { from: formatDayKey(from), to: formatDayKey(today) };
  }, []);

  const { data: calendar } = useCalendar(range.from, range.to);

  useEffect(() => {
    const timer = setInterval(() => {
      setQuoteIndex((index) => (index + 1) % URGE_QUOTES.length);
    }, 20000);
    return () => clearInterval(timer);
  }, []);

  const activeDays = streak?.days ?? 0;
  const displayDays = useCountUp(activeDays);

  // Fire a celebration exactly once when a milestone is crossed.
  useEffect(() => {
    if (!streak?.activeStreakId) return;
    const hit = MILESTONES.filter((m) => m <= activeDays).pop() ?? 0;
    if (hit > (settings?.celebratedMilestone ?? 0)) {
      setCelebrated(hit);
      void updateSettings.mutateAsync({ celebratedMilestone: hit });
    }
  }, [activeDays, settings?.celebratedMilestone, streak?.activeStreakId, updateSettings]);

  if (isLoading) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-56 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  const active = Boolean(streak?.activeStreakId);
  const quote = URGE_QUOTES[quoteIndex];
  const milestone = nextMilestone(activeDays);
  const milestoneProgress = milestone
    ? Math.min(1, Math.max(0, (activeDays - milestone.previous) / (milestone.target - milestone.previous)))
    : 1;

  return (
    <div className="flex flex-col gap-5 pb-24">
      <div className="grid gap-5 xl:grid-cols-[1.6fr_1fr]">
        <Card className="gradient-surface relative overflow-hidden">
          <div
            className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full"
            style={{ background: 'radial-gradient(circle, hsl(var(--glow) / 0.14), transparent 65%)' }}
            aria-hidden="true"
          />
          <CardHeader className="relative">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <CardTitle className="flex items-center gap-2">
                <Flame className="h-5 w-5 text-foreground/80" />
                Current streak
              </CardTitle>
              <Badge variant={active ? 'default' : 'outline'} className="border-foreground/15">
                {active ? 'Running' : 'Not started'}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="relative">
            <div className="flex flex-wrap items-end gap-x-8 gap-y-4">
              <div>
                <p className="stat-number text-6xl font-semibold tracking-tight text-foreground sm:text-7xl">
                  {active ? displayDays : 0}
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {active ? 'days in a row' : 'days · ready when you are'}
                </p>
              </div>
              {active ? <Elapsed startedAt={streak?.startedAt ?? null} /> : null}
            </div>

            {active && milestone ? (
              <div className="mt-6 rounded-2xl border border-border/60 bg-background/30 p-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">
                    {milestone.target - activeDays} more day
                    {milestone.target - activeDays === 1 ? '' : 's'} to your next milestone
                  </span>
                  <span className="stat-number text-muted-foreground">{milestone.target} days</span>
                </div>
                <Progress className="mt-2.5" value={milestoneProgress * 100} />
              </div>
            ) : null}

            <div className="mt-6 flex flex-wrap gap-3">
              {active ? (
                <Button variant="outline" onClick={() => setRelapseOpen(true)}>
                  <RefreshCw className="h-4 w-4" />
                  I relapsed
                </Button>
              ) : (
                <Button variant="accent" onClick={() => void startStreak.mutateAsync()}>
                  <Play className="h-4 w-4" />
                  Start my streak
                </Button>
              )}
              <Button variant="secondary" onClick={() => openUrge()}>
                <Sparkles className="h-4 w-4" />
                I am having an urge
              </Button>
              <Button
                variant="ghost"
                onClick={() => {
                  void navigator.clipboard.writeText(
                    `${activeDays} days clean · best ${streak?.bestDays ?? 0} days · ${streak?.relapseCount ?? 0} resets`,
                  );
                  toast.success('Progress copied', 'Share it with someone you trust.');
                }}
              >
                <Copy className="h-4 w-4" />
                Copy progress
              </Button>
            </div>
            <p className="mt-3 text-xs text-muted-foreground/80">
              A reset is information, not a verdict. Logging one takes two minutes and it works.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Trophy className="h-5 w-5 text-foreground/80" />
              Your progress
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="grid grid-cols-2 gap-3">
              <Stat label="Best streak" value={`${streak?.bestDays ?? 0}d`} icon={Flame} />
              <Stat label="Clean days" value={streak?.totalCleanDays ?? 0} icon={CalendarCheck} />
              <Stat label="Resets" value={streak?.relapseCount ?? 0} icon={RefreshCw} />
              <Stat label="Urges survived" value={stats?.totals.urgesSurvived ?? 0} icon={CheckCircle2} />
            </div>
            <div className="gradient-surface rounded-2xl border border-border/60 p-4">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-foreground">
                  Level {game?.level ?? 1} · {game?.levelName ?? 'Spark'}
                </p>
                <p className="stat-number text-sm text-muted-foreground">{game?.xp ?? 0} XP</p>
              </div>
              <Progress className="mt-3" value={(game?.progressToNext ?? 0) * 100} />
              <p className="mt-2 text-xs text-muted-foreground">
                {game?.xpToNext ? `${game.xpToNext} XP to the next level` : 'Top level reached.'}
              </p>
            </div>
            {game && game.badges.length > 0 ? (
              <div className="rounded-2xl border border-border/60 p-4">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                  Next badge
                </p>
                {(() => {
                  const next = [...game.badges]
                    .filter((badge) => !badge.unlocked)
                    .sort((a, b) => a.progress / a.target - b.progress / b.target)
                    .pop();
                  if (!next) {
                    return <p className="mt-2 text-sm text-muted-foreground">Everything unlocked.</p>;
                  }
                  const Icon = iconFor(next.icon);
                  return (
                    <div className="mt-3 flex items-center gap-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-border/70 bg-background/40">
                        <Icon className="h-4 w-4 text-foreground/80" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium text-foreground">
                          {next.name}
                        </span>
                        <span className="block text-xs text-muted-foreground">
                          {next.progress}/{next.target} · {next.description}
                        </span>
                      </span>
                      <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground/70" />
                    </div>
                  );
                })()}
              </div>
            ) : null}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.6fr_1fr]">
        <Card>
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <CardTitle>Your last six months</CardTitle>
              <Badge variant="outline" className="border-foreground/15 text-muted-foreground">
                white = clean · red = reset
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <CalendarHeatmap days={calendar ?? []} />
          </CardContent>
        </Card>

        <div className="flex flex-col gap-5">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ListChecks className="h-5 w-5 text-foreground/80" />
                Today&apos;s quests
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-2">
              {(game?.quests ?? []).length === 0 ? (
                <p className="text-sm text-muted-foreground">No quests today. Enjoy the quiet.</p>
              ) : (
                game?.quests.map((quest) => {
                  const Icon = iconFor(quest.icon);
                  return (
                    <div
                      key={quest.id}
                      className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 transition-colors ${
                        quest.completed
                          ? 'border-foreground/20 bg-secondary/50'
                          : 'border-border/60 bg-background/30'
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <Icon className="h-4 w-4 shrink-0 text-foreground/70" />
                        <div className="min-w-0">
                          <p
                            className={`truncate text-sm font-medium ${
                              quest.completed ? 'text-muted-foreground line-through' : 'text-foreground'
                            }`}
                          >
                            {quest.title}
                          </p>
                          <p className="truncate text-xs text-muted-foreground">{quest.description}</p>
                        </div>
                      </div>
                      <Badge variant={quest.completed ? 'default' : 'outline'} className="border-foreground/15">
                        {quest.completed ? 'Done' : `+${quest.xp} XP`}
                      </Badge>
                    </div>
                  );
                })
              )}
            </CardContent>
          </Card>

          {profile?.whyNote ? (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Heart className="h-5 w-5 text-foreground/80" />
                  Why you started
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm leading-relaxed text-foreground/85">{profile.whyNote}</p>
              </CardContent>
            </Card>
          ) : null}
        </div>
      </div>

      <Card>
        <CardContent className="flex flex-col gap-3 py-6">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
            <Award className="h-4 w-4" />
            Something worth remembering
          </div>
          <blockquote className="text-base leading-relaxed text-foreground/85">
            “{quote.text}”
            {quote.source ? (
              <span className="mt-1 block text-xs text-muted-foreground/70">— {quote.source}</span>
            ) : null}
          </blockquote>
        </CardContent>
      </Card>

      <QuickJournal />

      {mode === 'teen' && settings?.parentalAccountability ? (
        <Card className="border-foreground/20 bg-secondary/40">
          <CardContent className="flex flex-wrap items-center justify-between gap-4 py-5">
            <div className="flex items-start gap-3">
              <Users className="mt-0.5 h-5 w-5 shrink-0 text-foreground/80" />
              <div>
                <p className="text-sm font-medium text-foreground">Talk to someone you trust</p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  You turned on parental accountability. Telling a parent, teacher or counsellor is not
                  a punishment — it is the fastest way to stop carrying this alone.
                </p>
              </div>
            </div>
            <Button variant="outline" size="sm" onClick={() => setRoute('journal')}>
              <NotebookPen className="h-4 w-4" />
              Write it down
            </Button>
          </CardContent>
        </Card>
      ) : null}

      <RelapseDialog
        open={relapseOpen}
        onOpenChange={setRelapseOpen}
        onLogged={() => setReflectionOpen(true)}
      />
      <ReflectionScreen
        open={reflectionOpen}
        onOpenChange={setReflectionOpen}
        onRestart={() => void startStreak.mutateAsync()}
      />
      <motion.div
        initial={false}
        animate={{ opacity: celebrated !== null ? 1 : 0, pointerEvents: celebrated !== null ? 'auto' : 'none' }}
      >
        {celebrated !== null ? (
          <MilestoneCelebration
            days={celebrated}
            open
            onClose={() => setCelebrated(null)}
          />
        ) : null}
      </motion.div>
    </div>
  );
}

/** Live hours / minutes / seconds, ticking every second without re-rendering the page. */
function Elapsed({ startedAt }: { startedAt: number | null }) {
  const [, force] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => force((value) => value + 1), 1000);
    return () => clearInterval(timer);
  }, []);

  if (!startedAt) return null;
  const diff = Math.max(0, Date.now() - startedAt);
  const hours = Math.floor((diff % 86_400_000) / 3_600_000);
  const minutes = Math.floor((diff % 3_600_000) / 60_000);
  const seconds = Math.floor((diff % 60_000) / 1000);

  return (
    <div className="stat-number flex gap-4 text-3xl font-light text-muted-foreground">
      <span>{String(hours).padStart(2, '0')}h</span>
      <span>{String(minutes).padStart(2, '0')}m</span>
      <span>{String(seconds).padStart(2, '0')}s</span>
    </div>
  );
}

function Stat({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: string | number;
  icon: typeof Flame;
}) {
  return (
    <div className="rounded-xl border border-border/60 bg-background/30 p-3">
      <div className="flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-muted-foreground">
        <Icon className="h-3 w-3" aria-hidden="true" />
        {label}
      </div>
      <p className="stat-number mt-1 text-xl font-semibold text-foreground">{value}</p>
    </div>
  );
}
