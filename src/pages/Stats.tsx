import { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Clock4, Download, Flame, Lightbulb, TrendingUp } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/misc';
import { EmptyState, LoadingState } from '../components/common/states';
import { useStats } from '../hooks/queries';
import { RELAPSE_TRIGGER_LABELS } from '@shared/copy';
import { useThemeColors } from '../lib/themeColors';
import { toast } from '../store/app.store';

function hourLabel(hour: number): string {
  const suffix = hour < 12 ? 'am' : 'pm';
  const value = hour % 12 === 0 ? 12 : hour % 12;
  return `${value}${suffix}`;
}

export function StatsPage() {
  const { data: stats, isLoading } = useStats();
  const [exporting, setExporting] = useState(false);
  const colors = useThemeColors();
  const TEAL = colors.primary;
  const VIOLET = colors.muted;
  const AMBER = colors.destructive;

  const daily = useMemo(
    () =>
      (stats?.daily ?? []).slice(-120).map((day) => ({
        date: day.date.slice(5),
        clean: day.clean ? 1 : 0,
        reset: day.relapse ? 1 : 0,
      })),
    [stats],
  );

  const moodData = useMemo(
    () =>
      (stats?.moodOverTime ?? []).map((entry) => ({
        date: entry.date.slice(5),
        mood: entry.mood,
      })),
    [stats],
  );

  const exportData = async (format: 'json' | 'csv'): Promise<void> => {
    setExporting(true);
    const result = await window.fortify.app.exportData(format);
    setExporting(false);
    if (result.ok) {
      toast.success('Export ready', result.path);
    } else if (result.error !== 'cancelled') {
      toast.warning('Export failed', result.error);
    }
  };

  if (isLoading) return <LoadingState label="Loading your statistics" />;
  if (!stats) return <EmptyState title="No statistics yet" description="Start tracking and the patterns will appear here." />;

  const hasData = stats.totals.cleanDays > 0 || stats.totals.urges > 0 || stats.totals.journals > 0;

  if (!hasData) {
    return (
      <EmptyState
        icon={<TrendingUp className="h-9 w-9" />}
        title="Nothing to chart yet"
        description="Start a streak, log a journal entry or ride out an urge. As soon as there is data, this page fills with patterns you can actually use."
        action={
          <Button variant="outline" size="sm" onClick={() => void exportData('json')}>
            <Download className="h-4 w-4" />
            Export data anyway
          </Button>
        }
      />
    );
  }

  return (
    <div className="flex flex-col gap-5 pb-24">
      <div className="grid gap-5 lg:grid-cols-4">
        <Summary label="Clean days" value={stats.totals.cleanDays} icon={Flame} />
        <Summary label="Best streak" value={`${stats.totals.bestStreak}d`} icon={TrendingUp} />
        <Summary label="Urges survived" value={stats.totals.urgesSurvived} icon={Lightbulb} />
        <Summary label="Total XP" value={stats.totals.xp} icon={Clock4} />
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <CardTitle>Last 120 days</CardTitle>
            <Badge variant="muted">bright = clean day · red = reset</Badge>
          </div>
        </CardHeader>
        <CardContent className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={daily} margin={{ top: 8, right: 8, bottom: 0, left: -20 }}>
              <defs>
                <linearGradient id="cleanFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={TEAL} stopOpacity={0.55} />
                  <stop offset="100%" stopColor={TEAL} stopOpacity={0.05} />
                </linearGradient>
                <linearGradient id="resetFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={AMBER} stopOpacity={0.6} />
                  <stop offset="100%" stopColor={AMBER} stopOpacity={0.05} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.15)" vertical={false} />
              <XAxis dataKey="date" tick={{ fill: 'rgba(148,163,184,0.7)', fontSize: 11 }} interval="preserveStartEnd" />
              <YAxis hide domain={[0, 1]} />
              <Tooltip
                contentStyle={{
                  background: 'hsl(224 44% 9%)',
                  border: '1px solid rgba(148,163,184,0.2)',
                  borderRadius: 12,
                  fontSize: 12,
                }}
                labelFormatter={(label) => label}
              />
              <Area type="monotone" dataKey="clean" stroke={TEAL} fill="url(#cleanFill)" strokeWidth={2} />
              <Area type="monotone" dataKey="reset" stroke={AMBER} fill="url(#resetFill)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>What tends to trigger a reset</CardTitle>
          </CardHeader>
          <CardContent className="h-64">
            {stats.triggerBreakdown.length === 0 ? (
              <p className="flex h-full items-center justify-center text-sm text-muted-foreground">
                Log a few resets with tags and the pattern will show up here.
              </p>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.triggerBreakdown} layout="vertical" margin={{ left: 12 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.15)" horizontal={false} />
                  <XAxis type="number" hide allowDecimals={false} />
                  <YAxis
                    type="category"
                    dataKey="trigger"
                    width={104}
                    tick={{ fill: 'rgba(148,163,184,0.8)', fontSize: 11 }}
                    tickFormatter={(value: string) => RELAPSE_TRIGGER_LABELS[value] ?? value}
                  />
                  <Tooltip
                    cursor={{ fill: 'rgba(148,163,184,0.08)' }}
                    contentStyle={{
                      background: 'hsl(224 44% 9%)',
                      border: '1px solid rgba(148,163,184,0.2)',
                      borderRadius: 12,
                      fontSize: 12,
                    }}
                    labelFormatter={(value) => RELAPSE_TRIGGER_LABELS[String(value)] ?? String(value)}
                  />
                  <Bar dataKey="count" radius={[0, 8, 8, 0]} barSize={18}>
                    {stats.triggerBreakdown.map((entry) => (
                      <Cell key={entry.trigger} fill={VIOLET} fillOpacity={0.85} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Urges survived per week</CardTitle>
          </CardHeader>
          <CardContent className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.urgesPerWeek} margin={{ top: 8, right: 8, bottom: 0, left: -20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.15)" vertical={false} />
                <XAxis dataKey="week" tick={{ fill: 'rgba(148,163,184,0.7)', fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fill: 'rgba(148,163,184,0.7)', fontSize: 11 }} />
                <Tooltip
                  cursor={{ fill: 'rgba(148,163,184,0.08)' }}
                  contentStyle={{
                    background: 'hsl(224 44% 9%)',
                    border: '1px solid rgba(148,163,184,0.2)',
                    borderRadius: 12,
                    fontSize: 12,
                  }}
                />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="survived" stackId="a" fill={TEAL} radius={[0, 0, 0, 0]} />
                <Bar dataKey="total" stackId="a" fill="rgba(148,163,184,0.25)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Mood over time</CardTitle>
          </CardHeader>
          <CardContent className="h-56">
            {moodData.length === 0 ? (
              <p className="flex h-full items-center justify-center text-sm text-muted-foreground">
                Add a mood to a journal entry and the trend appears here.
              </p>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={moodData} margin={{ top: 8, right: 8, bottom: 0, left: -20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.15)" vertical={false} />
                  <XAxis dataKey="date" tick={{ fill: 'rgba(148,163,184,0.7)', fontSize: 11 }} />
                  <YAxis domain={[1, 5]} ticks={[1, 2, 3, 4, 5]} tick={{ fill: 'rgba(148,163,184,0.7)', fontSize: 11 }} />
                  <Tooltip
                    contentStyle={{
                      background: 'hsl(224 44% 9%)',
                      border: '1px solid rgba(148,163,184,0.2)',
                      borderRadius: 12,
                      fontSize: 12,
                    }}
                  />
                  <Line type="monotone" dataKey="mood" stroke={VIOLET} strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Patterns worth knowing</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <Insight
              icon={<Clock4 className="h-4 w-4" />}
              title="Your risk window"
              body={
                stats.bestHour
                  ? `Resets cluster around ${hourLabel(stats.bestHour.hour)}. That is when the environment changes usually matter most.`
                  : 'Log a few more entries and your risk window will show up here.'
              }
            />
            <Insight
              icon={<Flame className="h-4 w-4" />}
              title="Your riskiest triggers"
              body={
                stats.riskiestTriggers.length > 0
                  ? stats.riskiestTriggers
                      .slice(0, 3)
                      .map((item) => RELAPSE_TRIGGER_LABELS[item.trigger] ?? item.trigger)
                      .join(', ') + '. One change for the top one is worth more than five intentions.'
                  : 'Tag your resets and your top triggers will be listed here.'
              }
            />
            <Insight
              icon={<TrendingUp className="h-4 w-4" />}
              title="Overall"
              body={`${stats.totals.cleanDays} clean days, ${stats.totals.relapses} resets logged, ${stats.totals.urgesSurvived} urges ridden out, ${stats.totals.journals} journal entries.`}
            />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <CardTitle>Your data, your call</CardTitle>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" disabled={exporting} onClick={() => void exportData('csv')}>
                <Download className="h-4 w-4" />
                Export CSV
              </Button>
              <Button variant="outline" size="sm" disabled={exporting} onClick={() => void exportData('json')}>
                <Download className="h-4 w-4" />
                Export JSON
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Everything Fortify knows about you can be exported as a readable file. No account, no
            server, no tracking - the data is already yours.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

function Summary({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: string | number;
  icon: typeof Flame;
}) {
  return (
    <Card>
      <CardContent className="flex items-center gap-3 py-5">
        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-secondary">
          <Icon className="h-5 w-5 text-primary" />
        </span>
        <span>
          <span className="block text-xs uppercase tracking-wider text-muted-foreground">{label}</span>
          <span className="stat-number block text-2xl font-semibold text-foreground">{value}</span>
        </span>
      </CardContent>
    </Card>
  );
}

function Insight({
  icon,
  title,
  body,
}: {
  icon: React.ReactNode;
  title: string;
  body: string;
}) {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-border/60 bg-background/40 p-4">
      <span className="mt-0.5 text-primary">{icon}</span>
      <span>
        <span className="block text-sm font-medium text-foreground">{title}</span>
        <span className="mt-0.5 block text-sm text-muted-foreground">{body}</span>
      </span>
    </div>
  );
}
