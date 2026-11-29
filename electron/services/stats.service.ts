import { getDb } from '../db/connection';
import { buildCoverage, getStreakSummary, listRelapses } from '../db/streaks.repo';
import { listJournalEntries } from '../db/journal.repo';
import { listUrgeEvents } from '../db/urges.repo';
import { totalXp } from './gamification.service';
import { isoWeekKey, toDayKey } from './date.util';
import type { StatsBundle } from '../shared/types';

export function buildStats(): StatsBundle {
  const db = getDb();
  const now = Date.now();
  const coverage = buildCoverage(now);
  const daily = [...coverage.values()].sort((a, b) => a.date.localeCompare(b.date));

  const relapses = listRelapses();
  const triggerCounts = new Map<string, number>();
  for (const relapse of relapses) {
    for (const trigger of relapse.triggers) {
      triggerCounts.set(trigger, (triggerCounts.get(trigger) ?? 0) + 1);
    }
  }
  const triggerBreakdown = [...triggerCounts.entries()]
    .map(([trigger, count]) => ({ trigger, count }))
    .sort((a, b) => b.count - a.count);

  const moodRows = listJournalEntries({ limit: 60 })
    .filter((entry) => entry.mood !== null)
    .reverse()
    .map((entry) => ({ date: toDayKey(entry.ts), mood: entry.mood as number, ts: entry.ts }));

  const urges = listUrgeEvents();
  const weekMap = new Map<string, { survived: number; total: number }>();
  for (let i = 7; i >= 0; i -= 1) {
    const ts = now - i * 7 * 86_400_000;
    weekMap.set(isoWeekKey(ts), { survived: 0, total: 0 });
  }
  for (const urge of urges) {
    const key = isoWeekKey(urge.ts);
    const entry = weekMap.get(key);
    if (!entry) continue;
    entry.total += 1;
    if (urge.survived) entry.survived += 1;
  }
  const urgesPerWeek = [...weekMap.entries()]
    .map(([week, value]) => ({ week, ...value }))
    .sort((a, b) => a.week.localeCompare(b.week));

  const hourCounts = new Array<number>(24).fill(0);
  for (const relapse of relapses) {
    hourCounts[new Date(relapse.ts).getHours()] += 1;
  }
  const riskiest = hourCounts
    .map((count, hour) => ({ hour, count }))
    .filter((entry) => entry.count > 0)
    .sort((a, b) => b.count - a.count);
  const bestHour = riskiest[0] ?? null;

  const urgeHours = new Array<number>(24).fill(0);
  for (const urge of urges) urgeHours[new Date(urge.ts).getHours()] += 1;
  const activeHours = urgeHours
    .map((count, hour) => ({ hour, count }))
    .filter((entry) => entry.count > 0);
  const safest =
    activeHours.length > 0
      ? activeHours
          .map((entry) => ({
            hour: entry.hour,
            count: Math.max(0, entry.count - (hourCounts[entry.hour] ?? 0)),
          }))
          .sort((a, b) => b.count - a.count)[0] ?? null
      : null;

  const streak = getStreakSummary();
  const journals = (
    db.prepare(`SELECT COUNT(*) AS c FROM journal_entries`).get() as { c: number }
  ).c;

  return {
    daily,
    triggerBreakdown,
    moodOverTime: moodRows,
    urgesPerWeek,
    bestHour,
    safestHour: safest && safest.count > 0 ? safest : null,
    riskiestTriggers: triggerBreakdown.slice(0, 5),
    totals: {
      cleanDays: streak.totalCleanDays,
      relapses: relapses.length,
      urges: urges.length,
      urgesSurvived: urges.filter((urge) => urge.survived).length,
      journals,
      xp: totalXp(),
      bestStreak: streak.bestDays,
    },
  };
}
