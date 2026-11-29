import { getDb } from '../db/connection';
import type { AppSettings, ThemeSetting } from '../shared/types';

export const DEFAULT_SETTINGS: AppSettings = {
  theme: 'noir',
  disguiseEnabled: false,
  disguiseTitle: 'Notes',
  notificationsEnabled: false,
  notificationTime: '20:00',
  dailyQuestsEnabled: true,
  globalHotkeyEnabled: false,
  globalHotkey: 'Ctrl+Shift+U',
  autoStartEnabled: false,
  reduceMotion: false,
  soundEnabled: true,
  accountabilityPartnerEnabled: false,
  parentalAccountability: false,
  celebratedMilestone: 0,
};

export function getSettings(): AppSettings {
  const rows = getDb().prepare(`SELECT key, value FROM settings`).all() as {
    key: string;
    value: string;
  }[];
  const stored: Record<string, string> = {};
  for (const row of rows) stored[row.key] = row.value;

  const settings: AppSettings = { ...DEFAULT_SETTINGS };
  const mutable = settings as unknown as Record<string, unknown>;
  for (const key of Object.keys(DEFAULT_SETTINGS) as (keyof AppSettings)[]) {
    const raw = stored[key];
    if (raw === undefined) continue;
    const fallback = DEFAULT_SETTINGS[key];
    if (typeof fallback === 'boolean') {
      mutable[key] = raw === 'true';
    } else if (typeof fallback === 'number') {
      mutable[key] = Number(raw);
    } else {
      mutable[key] = raw;
    }
  }
  return settings;
}

export function updateSettings(patch: Partial<AppSettings>): AppSettings {
  const db = getDb();
  const stmt = db.prepare(
    `INSERT INTO settings (key, value) VALUES (?, ?)
     ON CONFLICT(key) DO UPDATE SET value = excluded.value`,
  );
  const write = db.transaction((entries: [string, unknown][]) => {
    for (const [key, value] of entries) stmt.run(key, String(value));
  });
  write(Object.entries(patch) as [string, unknown][]);
  return getSettings();
}

export function getTheme(): ThemeSetting {
  return getSettings().theme;
}
