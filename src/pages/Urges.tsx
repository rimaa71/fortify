import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, Sparkles, Waves, Wind } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge, Progress } from '../components/ui/misc';
import { EmptyState } from '../components/common/states';
import { useUrges } from '../hooks/queries';
import { useAppStore } from '../store/app.store';
import { TACTIC_LABELS } from '@shared/copy';
import { formatRelative } from '../lib/utils';

export function UrgesPage() {
  const { data: urges, isLoading } = useUrges();
  const openUrge = useAppStore((state) => state.openUrge);
  const [filter, setFilter] = useState<'all' | 'survived'>('all');

  const list = useMemo(() => {
    const all = urges ?? [];
    return filter === 'survived' ? all.filter((urge) => urge.survived) : all;
  }, [urges, filter]);

  const total = urges?.length ?? 0;
  const survived = urges?.filter((urge) => urge.survived).length ?? 0;
  const rate = total > 0 ? Math.round((survived / total) * 100) : 0;

  const tacticCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const urge of urges ?? []) {
      const key = urge.tactic ?? 'none';
      map.set(key, (map.get(key) ?? 0) + 1);
    }
    return [...map.entries()].sort((a, b) => b[1] - a[1]);
  }, [urges]);

  return (
    <div className="flex flex-col gap-5 pb-24">
      <Card className="gradient-surface relative overflow-hidden">
        <div className="pointer-events-none absolute -left-10 -bottom-24 h-64 w-64 rounded-full bg-[radial-gradient(circle,hsl(var(--glow)/0.14),transparent_65%)]" />
        <CardContent className="relative flex flex-col items-start gap-5 py-8 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight text-foreground">
              Need a minute? Open Urge Mode.
            </h2>
            <p className="mt-2 max-w-lg text-sm text-muted-foreground">
              Breathing, a delay timer, a focus game, a calming sound, and the reason you started - all
              in one place, with no network access.
            </p>
          </div>
          <Button variant="accent" size="lg" onClick={() => openUrge()}>
            <Wind className="h-4 w-4" />
            I am having an urge
          </Button>
        </CardContent>
      </Card>

      <div className="grid gap-5 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-emerald-400" />
              Urges survived
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="stat-number text-4xl font-semibold text-foreground">{survived}</p>
            <p className="mt-1 text-sm text-muted-foreground">out of {total} logged</p>
            <Progress className="mt-4" value={rate} />
            <p className="mt-2 text-xs text-muted-foreground">{rate}% of logged urges did not end in a reset</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Waves className="h-5 w-5 text-primary" />
              Most used tools
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-2">
            {tacticCounts.length === 0 ? (
              <p className="text-sm text-muted-foreground">Nothing logged yet.</p>
            ) : (
              tacticCounts.slice(0, 5).map(([tactic, count]) => (
                <div key={tactic} className="flex items-center justify-between text-sm">
                  <span className="text-foreground/85">{TACTIC_LABELS[tactic] ?? tactic}</span>
                  <Badge variant="muted">{count}</Badge>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-accent" />
              Why this matters
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Urges are not the problem. They are weather. What changes the outcome is what you do in the
              first ten minutes - and every log entry here is a rehearsal you can point to.
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <CardTitle>Urge log</CardTitle>
            <div className="flex gap-2">
              {(['all', 'survived'] as const).map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setFilter(value)}
                  aria-pressed={filter === value}
                  className={`rounded-full border px-3 py-1.5 text-xs transition-colors ${
                    filter === value
                      ? 'border-primary/60 bg-primary/15 text-foreground'
                      : 'border-border/70 text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {value === 'all' ? 'Everything' : 'Survived only'}
                </button>
              ))}
            </div>
          </div>
        </CardHeader>
        <CardContent className="flex flex-col gap-2">
          {isLoading ? (
            <p className="text-sm text-muted-foreground">Loading your urge log...</p>
          ) : list.length === 0 ? (
            <EmptyState
              icon={<Wind className="h-8 w-8" />}
              title="No urges logged yet"
              description="When an urge shows up and you ride it out, log it here. Watching the count climb is its own kind of motivation."
            />
          ) : (
            list.map((urge, index) => (
              <motion.div
                key={urge.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: Math.min(0.3, index * 0.02) }}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border/60 bg-background/40 px-4 py-3"
              >
                <div className="flex items-center gap-3">
                  <span
                    className={`h-2 w-2 rounded-full ${
                      urge.survived ? 'bg-emerald-400' : 'bg-amber-400'
                    }`}
                    aria-hidden="true"
                  />
                  <span className="text-sm text-foreground/90">
                    {urge.survived ? 'Rode it out' : 'Reset logged'}
                  </span>
                  <Badge variant="muted">{TACTIC_LABELS[urge.tactic ?? 'none'] ?? 'No tactic'}</Badge>
                </div>
                <span className="text-xs text-muted-foreground">
                  {formatRelative(urge.ts)}
                  {urge.durationSec ? ` - ${Math.round(urge.durationSec / 60)} min in mode` : ''}
                </span>
              </motion.div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
