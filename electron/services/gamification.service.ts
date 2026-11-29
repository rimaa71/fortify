import { getDb } from '../db/connection';
import { BADGES, QUEST_POOL, levelForXp, questsForDay } from '../shared/gamification';
import type { BadgeInfo, GamificationState, QuestInfo } from '../shared/types';
import { getStreakSummary } from '../db/streaks.repo';
import { toDayKey } from './date.util';

export function awardXp(amount: number, reason: string, refId?: number | null): void {
  if (!amount) return;
  getDb()
    .prepare(`INSERT INTO xp_events (ts, amount, reason, ref_id) VALUES (?, ?, ?, ?)`)
    .run(Date.now(), amount, reason, refId ?? null);
}

export function totalXp(): number {
  const row = getDb().prepare(`SELECT COALESCE(SUM(amount), 0) AS total FROM xp_events`).get() as {
    total: number;
  };
  return row.total;
}

export interface Metrics {
  streakDays: number;
  totalCleanDays: number;
  urgesSurvived: number;
  journals: number;
  modules: number;
  relapsesLogged: number;
  questsDone: number;
  nightOwl: number;
}

export function collectMetrics(): Metrics {
  const db = getDb();
  const streak = getStreakSummary();
  const count = (sql: string): number => (db.prepare(sql).get() as { c: number }).c;

  const urges = db.prepare(`SELECT ts, survived FROM urge_events`).all() as {
    ts: number;
    survived: number;
  }[];
  const nightOwl = urges.filter((u) => {
    const hour = new Date(u.ts).getHours();
    return hour >= 22 || hour < 4;
  }).length;

  return {
    streakDays: Math.max(streak.days, streak.bestDays),
    totalCleanDays: streak.totalCleanDays,
    urgesSurvived: urges.filter((u) => u.survived === 1).length,
    journals: count(`SELECT COUNT(*) AS c FROM journal_entries`),
    modules: count(`SELECT COUNT(*) AS c FROM education_progress WHERE completed_at IS NOT NULL`),
    relapsesLogged: count(`SELECT COUNT(*) AS c FROM relapses`),
    questsDone: count(`SELECT COUNT(*) AS c FROM quests`),
    nightOwl,
  };
}

export function syncBadges(): BadgeInfo[] {
  const db = getDb();
  const metrics = collectMetrics();
  const unlocked = new Map<string, number>(
    (db.prepare(`SELECT id, unlocked_at FROM achievements`).all() as { id: string; unlocked_at: number }[]).map(
      (row) => [row.id, row.unlocked_at],
    ),
  );

  const insert = db.prepare(
    `INSERT INTO achievements (id, unlocked_at) VALUES (?, ?) ON CONFLICT(id) DO NOTHING`,
  );

  for (const badge of BADGES) {
    const progress = Math.min(metrics[badge.metric], badge.target);
    if (progress >= badge.target && !unlocked.has(badge.id)) {
      insert.run(badge.id, Date.now());
      unlocked.set(badge.id, Date.now());
    }
  }

  return BADGES.map((badge) => ({
    id: badge.id,
    name: badge.name,
    description: badge.description,
    icon: badge.icon,
    tier: badge.tier,
    unlocked: unlocked.has(badge.id),
    unlockedAt: unlocked.get(badge.id) ?? null,
    progress: Math.min(metrics[badge.metric], badge.target),
    target: badge.target,
  }));
}

function todayActivities(): { journal: boolean; breathing: boolean; lesson: boolean; urge: boolean } {
  const db = getDb();
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const startTs = start.getTime();

  const journal = Boolean(
    (db.prepare(`SELECT id FROM journal_entries WHERE ts >= ? LIMIT 1`).get(startTs) as { id: number } | undefined),
  );
  const breathing = Boolean(
    (
      db
        .prepare(`SELECT id FROM urge_events WHERE ts >= ? AND tactic = 'breathing' LIMIT 1`)
        .get(startTs) as { id: number } | undefined
    ),
  );
  const lesson = Boolean(
    (
      db
        .prepare(`SELECT module_id FROM education_progress WHERE completed_at >= ? LIMIT 1`)
        .get(startTs) as { module_id: string } | undefined
    ),
  );
  const urge = Boolean(
    (
      db
        .prepare(`SELECT id FROM urge_events WHERE ts >= ? AND survived = 1 LIMIT 1`)
        .get(startTs) as { id: number } | undefined
    ),
  );

  return { journal, breathing, lesson, urge };
}

/** Grants XP for quests that became satisfied today (once per day per quest). */
export function syncQuests(): QuestInfo[] {
  const db = getDb();
  const now = new Date();
  const dayIndex = Math.floor(now.getTime() / 86_400_000);
  const day = toDayKey(now.getTime());
  const todays = questsForDay(dayIndex);
  const activity = todayActivities();

  const completedRows = db.prepare(`SELECT quest_id FROM quests WHERE day = ?`).all(day) as {
    quest_id: string;
  }[];
  const completed = new Set(completedRows.map((row) => row.quest_id));

  const insert = db.prepare(
    `INSERT INTO quests (id, quest_id, day, completed_at) VALUES (?, ?, ?, ?) ON CONFLICT(id) DO NOTHING`,
  );

  for (const quest of todays) {
    if (completed.has(quest.id)) continue;
    const satisfied = quest.auto
      ? activity[
          (quest.id as 'journal' | 'breathing' | 'lesson' | 'urge') ?? 'journal'
        ] ?? false
      : false;
    if (!satisfied) continue;
    insert.run(`${day}:${quest.id}`, quest.id, day, Date.now());
    awardXp(quest.xp, `quest:${quest.id}`);
    completed.add(quest.id);
  }

  return todays.map((quest) => ({
    id: quest.id,
    title: quest.title,
    description: quest.description,
    xp: quest.xp,
    icon: quest.icon,
    completed: completed.has(quest.id),
  }));
}

export function markQuestComplete(questId: string): GamificationState {
  const db = getDb();
  const quest = QUEST_POOL.find((q) => q.id === questId);
  if (!quest) return getGamificationState();
  const day = toDayKey(Date.now());
  const id = `${day}:${quest.id}`;
  const existing = db.prepare(`SELECT id FROM quests WHERE id = ?`).get(id);
  if (!existing) {
    db.prepare(`INSERT INTO quests (id, quest_id, day, completed_at) VALUES (?, ?, ?, ?)`).run(
      id,
      quest.id,
      day,
      Date.now(),
    );
    awardXp(quest.xp, `quest:${quest.id}`);
  }
  return getGamificationState();
}

export function getGamificationState(): GamificationState {
  const xp = totalXp();
  const { def, next, currentLevelXp, xpToNext, progress } = levelForXp(xp);
  const streak = getStreakSummary();
  return {
    xp,
    level: def.level,
    levelName: def.name,
    levelTitle: def.title,
    currentLevelXp,
    nextLevelXp: next?.minXp ?? xp,
    xpToNext,
    progressToNext: progress,
    badges: syncBadges(),
    quests: syncQuests(),
    streakDays: streak.days,
  };
}
