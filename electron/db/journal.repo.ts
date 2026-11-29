import { getDb } from '../db/connection';
import { session } from '../services/session.service';
import type { JournalEntry, JournalInput } from '../shared/types';
import { safeParseArray } from './streaks.repo';

interface JournalRow {
  id: number;
  ts: number;
  mood: number | null;
  tags: string;
  body: string | null;
  created_at: number;
}

function mapRow(row: JournalRow): JournalEntry {
  return {
    id: row.id,
    ts: row.ts,
    mood: row.mood,
    tags: safeParseArray(row.tags),
    body: row.body ? (session.decrypt(row.body) ?? '') : '',
    createdAt: row.created_at,
  };
}

export function listJournalEntries(query: { search?: string; tag?: string; limit?: number } = {}): JournalEntry[] {
  const clauses: string[] = [];
  const params: unknown[] = [];

  if (query.tag) {
    clauses.push('tags LIKE ?');
    params.push(`%"${query.tag}"%`);
  }

  let sql = `SELECT * FROM journal_entries`;
  if (clauses.length) sql += ` WHERE ${clauses.join(' AND ')}`;
  sql += ` ORDER BY ts DESC`;
  if (query.limit && query.limit > 0) {
    sql += ` LIMIT ${Math.floor(query.limit)}`;
  }

  const rows = getDb().prepare(sql).all(...params) as JournalRow[];
  const entries = rows.map(mapRow);

  if (query.search && query.search.trim()) {
    const needle = query.search.trim().toLowerCase();
    return entries.filter(
      (entry) =>
        entry.body.toLowerCase().includes(needle) ||
        entry.tags.some((tag) => tag.toLowerCase().includes(needle)),
    );
  }

  return entries;
}

export function createJournalEntry(input: JournalInput): JournalEntry {
  const db = getDb();
  const ts = input.ts ?? Date.now();
  const info = db
    .prepare(
      `INSERT INTO journal_entries (ts, mood, tags, body, created_at) VALUES (?, ?, ?, ?, ?)`,
    )
    .run(
      ts,
      input.mood ?? null,
      JSON.stringify(input.tags ?? []),
      session.encrypt(input.body ?? ''),
      Date.now(),
    );
  const row = db.prepare(`SELECT * FROM journal_entries WHERE id = ?`).get(info.lastInsertRowid) as JournalRow;
  return mapRow(row);
}

export function updateJournalEntry(id: number, input: JournalInput): JournalEntry {
  const db = getDb();
  db.prepare(`UPDATE journal_entries SET ts = ?, mood = ?, tags = ?, body = ? WHERE id = ?`).run(
    input.ts ?? Date.now(),
    input.mood ?? null,
    JSON.stringify(input.tags ?? []),
    session.encrypt(input.body ?? ''),
    id,
  );
  const row = db.prepare(`SELECT * FROM journal_entries WHERE id = ?`).get(id) as JournalRow;
  return mapRow(row);
}

export function deleteJournalEntry(id: number): void {
  getDb().prepare(`DELETE FROM journal_entries WHERE id = ?`).run(id);
}

export function journalTags(): string[] {
  const rows = getDb().prepare(`SELECT tags FROM journal_entries`).all() as { tags: string }[];
  const set = new Set<string>();
  for (const row of rows) for (const tag of safeParseArray(row.tags)) set.add(tag);
  return [...set].sort();
}
