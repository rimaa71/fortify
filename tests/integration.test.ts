import { describe, expect, it, beforeEach, vi } from 'vitest';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';

const userData = mkdtempSync(path.join(tmpdir(), 'fortify-test-'));

vi.mock('electron', () => {
  const key = crypto.createHash('sha256').update('test-dpapi-key').digest();
  return {
    app: {
      getPath: (name: string) => path.join(userData, name),
      getVersion: () => '1.0.0-test',
      isPackaged: false,
    },
    safeStorage: {
      isAsyncEncryptionAvailable: async () => true,
      encryptStringAsync: async (plain: string) => {
        const iv = crypto.randomBytes(12);
        const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
        const data = Buffer.concat([cipher.update(plain, 'utf8'), cipher.final()]);
        return Buffer.concat([iv, cipher.getAuthTag(), data]);
      },
      decryptStringAsync: async (blob: Buffer) => {
        const iv = blob.subarray(0, 12);
        const tag = blob.subarray(12, 28);
        const data = blob.subarray(28);
        const decipher = crypto.createDecipheriv('aes-256-gcm', key, iv);
        decipher.setAuthTag(tag);
        return Buffer.concat([decipher.update(data), decipher.final()]).toString('utf8');
      },
    },
    Notification: { isSupported: () => false, show() {} },
    dialog: { showSaveDialog: async () => ({ canceled: true }), showOpenDialog: async () => ({ canceled: true }) },
    shell: { openExternal() {}, showItemInFolder() {} },
    ipcMain: { handle() {} },
    BrowserWindow: class {},
    Tray: class {},
    Menu: { buildFromTemplate: () => ({}) },
    nativeImage: { createFromPath: () => ({ isEmpty: () => true }), createEmpty: () => ({}) },
    globalShortcut: { register: () => true, unregister() {}, unregisterAll() {} },
  };
});

const { openDatabase, getDb, closeDatabase } = await import('../electron/db/connection');
const { session } = await import('../electron/services/session.service');
const streaks = await import('../electron/db/streaks.repo');
const journal = await import('../electron/db/journal.repo');
const urges = await import('../electron/db/urges.repo');
expect(typeof urges.listUrgeEvents).toBe('function');
const gamification = await import('../electron/services/gamification.service');
const stats = await import('../electron/services/stats.service');
const partner = await import('../electron/services/partner.service');
const education = await import('../electron/db/education.repo');
const activity = (await import('../electron/services/activity.service')).activity;

const dbFile = path.join(userData, 'fortify.db');

describe('fortify core engine', () => {
  beforeEach(async () => {
    closeDatabase();
    for (const suffix of ['', '-wal', '-shm']) {
      rmSync(`${dbFile}${suffix}`, { force: true });
    }
    openDatabase(dbFile);
    await session.init(userData);
  });

  it('creates the schema and a default profile', () => {
    const tables = getDb()
      .prepare(`SELECT name FROM sqlite_master WHERE type = 'table'`)
      .all() as { name: string }[];
    const names = tables.map((row) => row.name);
    for (const expected of [
      'users',
      'settings',
      'streaks',
      'relapses',
      'journal_entries',
      'urge_events',
      'achievements',
      'education_progress',
      'xp_events',
      'quests',
    ]) {
      expect(names).toContain(expected);
    }
    const profile = streaks.getProfile();
    expect(profile.mode).toBe('adult');
    expect(profile.onboarded).toBe(false);
  });

  it('tracks a streak and reports it in days, hours and minutes', async () => {
    streaks.startStreak(Date.now() - 3 * 86_400_000 - 3600_000);
    const summary = streaks.getStreakSummary();
    expect(summary.days).toBe(3);
    expect(summary.activeStreakId).not.toBeNull();
    expect(summary.bestDays).toBe(3);
  });

  it('ends the streak when a reset is logged and keeps the history', () => {
    streaks.startStreak(Date.now() - 86_400_000);
    const relapse = streaks.createRelapse({ triggers: ['stress', 'late_night'], note: 'Rough night' });
    expect(relapse.triggers).toEqual(['stress', 'late_night']);
    expect(relapse.note).toBe('Rough night');

    const summary = streaks.getStreakSummary();
    expect(summary.activeStreakId).toBeNull();
    expect(summary.relapseCount).toBe(1);
    expect(summary.bestDays).toBe(1);
    // The day before the reset still counts as a clean day.
    expect(summary.totalCleanDays).toBe(1);
  });

  it('encrypts journal bodies at rest and decrypts them on read', () => {
    const entry = journal.createJournalEntry({
      body: 'A very private thought about my week.',
      mood: 3,
      tags: ['gratitude'],
    });
    expect(entry.body).toBe('A very private thought about my week.');

    const raw = getDb().prepare(`SELECT body FROM journal_entries WHERE id = ?`).get(entry.id) as {
      body: string;
    };
    expect(raw.body).not.toContain('private thought');
    expect(raw.body.startsWith('enc:v1:')).toBe(true);
  });

  it('awards XP for journal entries, urges and resets', () => {
    activity.logJournalEntry({ body: 'entry', mood: 4, tags: [] });
    activity.logUrgeEvent({ survived: true, tactic: 'breathing', durationSec: 60 });
    activity.logRelapse({ triggers: ['boredom'] });

    const state = gamification.getGamificationState();
    expect(state.xp).toBeGreaterThanOrEqual(40);
    expect(state.level).toBeGreaterThanOrEqual(1);
    expect(state.badges.length).toBeGreaterThan(0);
    expect(state.badges.find((badge) => badge.id === 'first-urge')?.unlocked).toBe(true);
  });

  it('builds statistics with trigger breakdown and risk window', () => {
    streaks.startStreak(Date.now() - 2 * 86_400_000);
    streaks.createRelapse({ triggers: ['stress'], ts: new Date(2026, 0, 2, 22, 30).getTime() });
    const bundle = stats.buildStats();
    expect(bundle.totals.relapses).toBe(1);
    expect(bundle.triggerBreakdown[0]).toEqual({ trigger: 'stress', count: 1 });
    expect(bundle.bestHour?.hour).toBe(22);
    expect(bundle.riskiestTriggers[0].trigger).toBe('stress');
  });

  it('shares and reads back a progress code', () => {
    streaks.startStreak(Date.now() - 5 * 86_400_000);
    const share = partner.generateShare('Alex');
    expect(share.code.startsWith('FORTIFY-')).toBe(true);
    expect(share.currentStreakDays).toBe(5);
    expect(share.displayName).toBe('Alex');

    const imported = partner.importShare(share.code);
    expect(imported.ok).toBe(true);
    expect(imported.data?.currentStreakDays).toBe(5);

    const damaged = partner.importShare('FORTIFY-XXXXXX');
    expect(damaged.ok).toBe(false);
  });

  it('stores module progress', () => {
    const progress = education.completeModule('brain-learning-to-crave', 100);
    expect(progress.quizScore).toBe(100);
    expect(education.listEducationProgress()).toHaveLength(1);
  });

  it('protects the vault with a PIN and refuses a wrong one', async () => {
    const result = await session.setPin('2468');
    expect(result.ok).toBe(true);
    expect(session.isLocked()).toBe(false);

    session.lock();
    expect(session.isLocked()).toBe(true);
    expect(session.unlock('1111').ok).toBe(false);
    expect(session.unlock('2468').ok).toBe(true);
    expect(session.isLocked()).toBe(false);
  });
});
