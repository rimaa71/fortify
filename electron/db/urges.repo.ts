import { getDb } from '../db/connection';
import type { UrgeEvent, UrgeInput } from '../shared/types';

interface UrgeRow {
  id: number;
  ts: number;
  survived: number;
  tactic: string | null;
  duration_sec: number | null;
}

function mapRow(row: UrgeRow): UrgeEvent {
  return {
    id: row.id,
    ts: row.ts,
    survived: Boolean(row.survived),
    tactic: row.tactic,
    durationSec: row.duration_sec,
  };
}

export function listUrgeEvents(): UrgeEvent[] {
  const rows = getDb().prepare(`SELECT * FROM urge_events ORDER BY ts DESC`).all() as UrgeRow[];
  return rows.map(mapRow);
}

export function createUrgeEvent(input: UrgeInput): UrgeEvent {
  const db = getDb();
  const info = db
    .prepare(
      `INSERT INTO urge_events (ts, survived, tactic, duration_sec) VALUES (?, ?, ?, ?)`,
    )
    .run(
      input.ts ?? Date.now(),
      input.survived ? 1 : 0,
      input.tactic ?? null,
      input.durationSec ?? null,
    );
  const row = db.prepare(`SELECT * FROM urge_events WHERE id = ?`).get(info.lastInsertRowid) as UrgeRow;
  return mapRow(row);
}
