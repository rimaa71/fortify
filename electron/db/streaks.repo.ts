import { getDb } from '../db/connection';
import { session } from '../services/session.service';
import type { AppMode, StreakRecord, StreakSummary, DayStatus } from '../shared/types';
import { daysInclusive, toDayKey, wholeDaysBetween } from '../services/date.util';

interface StreakRow {
  id: number;
  start_ts: number;
  end_ts: number | null;
  status: 'active' | 'ended';
  end_reason: string | null;
}

interface RelapseRow {
  id: number;
  ts: number;
  triggers: string;
  note: string | null;
}

export function getActiveStreak(): StreakRow | null {
  const row = getDb()
    .prepare(`SELECT * FROM streaks WHERE status = 'active' ORDER BY start_ts DESC LIMIT 1`)
    .get() as StreakRow | undefined;
  return row ?? null;
}

export function listStreaks(): StreakRecord[] {
  const rows = getDb()
    .prepare(`SELECT * FROM streaks ORDER BY start_ts DESC`)
    .all() as StreakRow[];
  return rows.map((row) => ({
    id: row.id,
    startTs: row.start_ts,
    endTs: row.end_ts,
    status: row.status,
    endReason: row.end_reason,
  }));
}

export function startStreak(ts = Date.now()): void {
  const db = getDb();
  const existing = getActiveStreak();
  if (existing) return;
  db.prepare(`INSERT INTO streaks (start_ts, status) VALUES (?, 'active')`).run(ts);
}

export function endActiveStreak(ts: number, reason: string): number | null {
  const db = getDb();
  const active = getActiveStreak();
  if (!active) return null;
  db.prepare(`UPDATE streaks SET end_ts = ?, status = 'ended', end_reason = ? WHERE id = ?`).run(
    ts,
    reason,
    active.id,
  );
  return active.id;
}

/** Day-by-day coverage of all streaks, marking days that contain a relapse. */
export function buildCoverage(now = Date.now()): Map<string, DayStatus> {
  const map = new Map<string, DayStatus>();
  const streaks = getDb().prepare(`SELECT * FROM streaks ORDER BY start_ts ASC`).all() as StreakRow[];
  const relapses = getDb().prepare(`SELECT ts FROM relapses`).all() as { ts: number }[];
  const relapseDays = new Set(relapses.map((r) => toDayKey(r.ts)));

  for (const streak of streaks) {
    const end = streak.end_ts ?? now;
    const start = new Date(streak.start_ts);
    const last = new Date(end);
    for (let d = new Date(start.getFullYear(), start.getMonth(), start.getDate()); d <= last; ) {
      const key = toDayKey(d.getTime());
      const existing = map.get(key);
      const relapse = relapseDays.has(key);
      if (!existing) {
        map.set(key, { date: key, clean: !relapse, relapse });
      } else {
        map.set(key, { date: key, clean: existing.clean && !relapse, relapse: existing.relapse || relapse });
      }
      d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1);
    }
  }

  for (const key of relapseDays) {
    const existing = map.get(key);
    if (!existing) {
      map.set(key, { date: key, clean: false, relapse: true });
    } else {
      map.set(key, { ...existing, relapse: true });
    }
  }

  return map;
}

export function getStreakSummary(now = Date.now()): StreakSummary {
  const active = getActiveStreak();
  const streaks = listStreaks();
  const coverage = buildCoverage(now);

  let bestDays = 0;
  let bestStreakId: number | null = null;
  let bestStartedAt: number | null = null;
  for (const streak of streaks) {
    const duration = wholeDaysBetween(streak.startTs, streak.endTs ?? now);
    if (duration > bestDays || (duration === bestDays && bestStreakId === null)) {
      bestDays = duration;
      bestStreakId = streak.id;
      bestStartedAt = streak.startTs;
    }
  }

  const totalCleanDays = [...coverage.values()].filter((d) => d.clean).length;
  const relapseCount = (getDb().prepare(`SELECT COUNT(*) AS c FROM relapses`).get() as { c: number }).c;
  const lastRelapse = getDb()
    .prepare(`SELECT MAX(ts) AS ts FROM relapses`)
    .get() as { ts: number | null };

  const elapsed = active ? Math.max(0, now - active.start_ts) : 0;
  const days = Math.floor(elapsed / 86_400_000);
  const hours = Math.floor((elapsed % 86_400_000) / 3_600_000);
  const minutes = Math.floor((elapsed % 3_600_000) / 60_000);
  const seconds = Math.floor((elapsed % 60_000) / 1000);

  return {
    activeStreakId: active?.id ?? null,
    startedAt: active?.start_ts ?? null,
    days,
    hours,
    minutes,
    seconds,
    bestDays,
    bestStreakId,
    bestStartedAt,
    totalCleanDays,
    relapseCount,
    lastRelapseAt: lastRelapse.ts ?? null,
  };
}

export function getCalendar(from: string, to: string): DayStatus[] {
  const coverage = buildCoverage();
  const cursor = new Date(`${from}T00:00:00`);
  const end = new Date(`${to}T00:00:00`).getTime();
  const out: DayStatus[] = [];
  if (Number.isNaN(cursor.getTime()) || Number.isNaN(end)) return out;
  for (; cursor.getTime() <= end; cursor.setDate(cursor.getDate() + 1)) {
    const key = toDayKey(cursor.getTime());
    const found = coverage.get(key);
    out.push(found ?? { date: key, clean: false, relapse: false });
  }
  return out;
}

export function listRelapses() {
  const rows = getDb().prepare(`SELECT * FROM relapses ORDER BY ts DESC`).all() as RelapseRow[];
  return rows.map((row) => ({
    id: row.id,
    ts: row.ts,
    triggers: safeParseArray(row.triggers),
    note: row.note ? session.decrypt(row.note) : null,
  }));
}

export function createRelapse(input: { ts?: number; triggers: string[]; note?: string | null }) {
  const db = getDb();
  const ts = input.ts ?? Date.now();
  const streakId = endActiveStreak(ts, 'relapse');
  const note = input.note?.trim() ? session.encrypt(input.note.trim()) : null;
  const info = db
    .prepare(
      `INSERT INTO relapses (ts, triggers, note, streak_id, created_at) VALUES (?, ?, ?, ?, ?)`,
    )
    .run(ts, JSON.stringify(input.triggers ?? []), note, streakId, Date.now());
  const row = db.prepare(`SELECT * FROM relapses WHERE id = ?`).get(info.lastInsertRowid) as RelapseRow;
  return {
    id: row.id,
    ts: row.ts,
    triggers: safeParseArray(row.triggers),
    note: row.note ? session.decrypt(row.note) : null,
  };
}

export function getProfile() {
  const row = session.userRow();
  return {
    id: row.id,
    mode: row.mode as AppMode,
    createdAt: row.created_at,
    onboarded: Boolean(row.onboarded),
    hasPin: Boolean(row.pin_hash),
    whyNote: row.why_note && !session.isLocked() ? session.decrypt(row.why_note) : null,
    whyUpdatedAt: row.why_updated_at ?? null,
  };
}

export function setMode(mode: AppMode) {
  getDb().prepare(`UPDATE users SET mode = ? WHERE id = 1`).run(mode);
  return getProfile();
}

export function completeOnboarding(mode: AppMode, whyNote: string) {
  const db = getDb();
  const encrypted = session.encrypt(whyNote.trim() || null);
  db.prepare(`UPDATE users SET mode = ?, onboarded = 1, why_note = ?, why_updated_at = ? WHERE id = 1`).run(
    mode,
    encrypted,
    Date.now(),
  );
  return getProfile();
}

export function setWhyNote(note: string) {
  const db = getDb();
  const trimmed = note.trim();
  db.prepare(`UPDATE users SET why_note = ?, why_updated_at = ? WHERE id = 1`).run(
    trimmed ? session.encrypt(trimmed) : null,
    Date.now(),
  );
}

export function cleanDaysBetween(startTs: number, endTs: number): number {
  const coverage = buildCoverage(endTs);
  let count = 0;
  for (let ts = startTs; ts <= endTs; ts += 86_400_000) {
    const day = coverage.get(toDayKey(ts));
    if (day?.clean) count += 1;
  }
  return Math.max(0, count);
}

export function streakDayCount(streak: StreakRecord, now = Date.now()): number {
  return Math.max(1, daysInclusive(streak.startTs, streak.endTs ?? now));
}

export function safeParseArray(value: string): string[] {
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
}
