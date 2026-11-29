import fs from 'node:fs';
import path from 'node:path';
import { dialog, app } from 'electron';
import { closeDatabase, getDb, openDatabase } from '../db/connection';
import { getSettings } from '../db/settings.repo';
import { getProfile, listRelapses } from '../db/streaks.repo';
import { listJournalEntries } from '../db/journal.repo';
import { listUrgeEvents } from '../db/urges.repo';
import { listEducationProgress } from '../db/education.repo';
import { session } from './session.service';
import type { ApiResult, ExportResult } from '../shared/types';

export function databasePath(): string {
  return path.join(app.getPath('userData'), 'fortify.db');
}

export function buildSnapshot() {
  const db = getDb();
  const profile = getProfile();
  const streaks = db.prepare(`SELECT * FROM streaks ORDER BY start_ts ASC`).all();
  const achievements = db.prepare(`SELECT * FROM achievements`).all();
  const xpEvents = db.prepare(`SELECT * FROM xp_events ORDER BY ts ASC`).all();
  const quests = db.prepare(`SELECT * FROM quests`).all();

  return {
    exportedAt: new Date().toISOString(),
    app: 'Fortify',
    version: app.getVersion(),
    profile: { ...profile, pinHash: undefined, pinSalt: undefined },
    settings: getSettings(),
    streaks,
    relapses: listRelapses(),
    journalEntries: listJournalEntries({ limit: 100000 }),
    urgeEvents: listUrgeEvents(),
    educationProgress: listEducationProgress(),
    achievements,
    xpEvents,
    quests,
  };
}

function csvEscape(value: unknown): string {
  if (value === null || value === undefined) return '';
  const text = Array.isArray(value) ? value.join('|') : String(value);
  if (/[",\n]/.test(text)) return `"${text.replace(/"/g, '""')}"`;
  return text;
}

function toCsv(snapshot: ReturnType<typeof buildSnapshot>): string {
  const sections: { title: string; rows: Record<string, unknown>[] }[] = [
    { title: 'streaks', rows: snapshot.streaks as Record<string, unknown>[] },
    { title: 'relapses', rows: snapshot.relapses as unknown as Record<string, unknown>[] },
    { title: 'journal_entries', rows: snapshot.journalEntries as unknown as Record<string, unknown>[] },
    { title: 'urge_events', rows: snapshot.urgeEvents as unknown as Record<string, unknown>[] },
    { title: 'education_progress', rows: snapshot.educationProgress as unknown as Record<string, unknown>[] },
    { title: 'achievements', rows: snapshot.achievements as Record<string, unknown>[] },
    { title: 'xp_events', rows: snapshot.xpEvents as Record<string, unknown>[] },
  ];

  const out: string[] = [];
  for (const section of sections) {
    out.push(`# section: ${section.title}`);
    if (section.rows.length === 0) {
      out.push('(no records)');
      out.push('');
      continue;
    }
    const headers = [...new Set(section.rows.flatMap((row) => Object.keys(row)))];
    out.push(headers.join(','));
    for (const row of section.rows) {
      out.push(headers.map((header) => csvEscape(row[header])).join(','));
    }
    out.push('');
  }
  return out.join('\n');
}

async function saveWithDialog(defaultName: string, extension: string, contents: string): Promise<ExportResult> {
  const result = await dialog.showSaveDialog({
    title: 'Export your data',
    defaultPath: path.join(app.getPath('documents'), defaultName),
    filters: [{ name: extension.toUpperCase(), extensions: [extension] }],
  });
  if (result.canceled || !result.filePath) return { ok: false, error: 'cancelled' };
  try {
    fs.writeFileSync(result.filePath, contents, 'utf8');
    return { ok: true, path: result.filePath };
  } catch (error) {
    return { ok: false, error: (error as Error).message };
  }
}

export async function exportData(format: 'json' | 'csv'): Promise<ExportResult> {
  const snapshot = buildSnapshot();
  const stamp = new Date().toISOString().slice(0, 10);
  if (format === 'json') {
    return saveWithDialog(`fortify-export-${stamp}.json`, 'json', JSON.stringify(snapshot, null, 2));
  }
  return saveWithDialog(`fortify-export-${stamp}.csv`, 'csv', toCsv(snapshot));
}

export async function backupDatabase(): Promise<ExportResult> {
  try {
    const source = databasePath();
    const dir = path.join(app.getPath('userData'), 'backups');
    fs.mkdirSync(dir, { recursive: true });
    const stamp = new Date().toISOString().replace(/[:.]/g, '-');
    const target = path.join(dir, `fortify-backup-${stamp}.db`);
    getDb().pragma('wal_checkpoint(TRUNCATE)');
    fs.copyFileSync(source, target);
    return { ok: true, path: target };
  } catch (error) {
    return { ok: false, error: (error as Error).message };
  }
}

export async function restoreDatabase(sourcePath: string): Promise<ApiResult> {
  try {
    if (!fs.existsSync(sourcePath)) return { ok: false, error: 'That backup file does not exist.' };
    closeDatabase();
    fs.copyFileSync(sourcePath, databasePath());
    try {
      fs.rmSync(`${databasePath()}-wal`, { force: true });
      fs.rmSync(`${databasePath()}-shm`, { force: true });
    } catch {
      /* ignore */
    }
    openDatabase(databasePath());
    await session.init(app.getPath('userData'));
    return { ok: true };
  } catch (error) {
    openDatabase(databasePath());
    return { ok: false, error: (error as Error).message };
  }
}

export async function wipeEverything(): Promise<void> {
  const userData = app.getPath('userData');
  closeDatabase();
  for (const file of ['fortify.db', 'fortify.db-wal', 'fortify.db-shm', 'key.bin']) {
    try {
      fs.rmSync(path.join(userData, file), { force: true });
    } catch {
      /* ignore */
    }
  }
  try {
    fs.rmSync(path.join(userData, 'backups'), { recursive: true, force: true });
  } catch {
    /* ignore */
  }
  openDatabase(databasePath());
  await session.init(userData);
}
