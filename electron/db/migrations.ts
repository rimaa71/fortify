/**
 * Ordered, append-only schema migrations.
 * Never edit an applied migration — add a new one.
 */

export interface Migration {
  version: number;
  name: string;
  sql: string;
}

export const MIGRATIONS: Migration[] = [
  {
    version: 1,
    name: 'init',
    sql: `
      CREATE TABLE IF NOT EXISTS users (
        id             INTEGER PRIMARY KEY CHECK (id = 1),
        mode           TEXT    NOT NULL DEFAULT 'adult',
        pin_hash       TEXT,
        pin_salt       TEXT,
        wrapped_dek    TEXT,
        why_note       TEXT,
        why_updated_at INTEGER,
        created_at     INTEGER NOT NULL,
        onboarded      INTEGER NOT NULL DEFAULT 0
      );

      CREATE TABLE IF NOT EXISTS settings (
        key   TEXT PRIMARY KEY,
        value TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS streaks (
        id         INTEGER PRIMARY KEY AUTOINCREMENT,
        start_ts   INTEGER NOT NULL,
        end_ts     INTEGER,
        status     TEXT    NOT NULL DEFAULT 'active',
        end_reason TEXT
      );

      CREATE TABLE IF NOT EXISTS relapses (
        id        INTEGER PRIMARY KEY AUTOINCREMENT,
        ts        INTEGER NOT NULL,
        triggers  TEXT    NOT NULL DEFAULT '[]',
        note      TEXT,
        streak_id INTEGER REFERENCES streaks(id) ON DELETE SET NULL,
        created_at INTEGER NOT NULL
      );

      CREATE TABLE IF NOT EXISTS journal_entries (
        id         INTEGER PRIMARY KEY AUTOINCREMENT,
        ts         INTEGER NOT NULL,
        mood       INTEGER,
        tags       TEXT    NOT NULL DEFAULT '[]',
        body       TEXT,
        created_at INTEGER NOT NULL
      );

      CREATE TABLE IF NOT EXISTS urge_events (
        id           INTEGER PRIMARY KEY AUTOINCREMENT,
        ts           INTEGER NOT NULL,
        survived     INTEGER NOT NULL DEFAULT 1,
        tactic       TEXT,
        duration_sec INTEGER,
        note         TEXT
      );

      CREATE TABLE IF NOT EXISTS achievements (
        id          TEXT PRIMARY KEY,
        unlocked_at INTEGER NOT NULL
      );

      CREATE TABLE IF NOT EXISTS education_progress (
        module_id    TEXT PRIMARY KEY,
        completed_at INTEGER,
        quiz_score   INTEGER
      );

      CREATE TABLE IF NOT EXISTS xp_events (
        id      INTEGER PRIMARY KEY AUTOINCREMENT,
        ts      INTEGER NOT NULL,
        amount  INTEGER NOT NULL,
        reason  TEXT    NOT NULL,
        ref_id  INTEGER
      );

      CREATE TABLE IF NOT EXISTS quests (
        id           TEXT PRIMARY KEY,
        quest_id     TEXT NOT NULL,
        day          TEXT NOT NULL,
        completed_at INTEGER NOT NULL
      );

      CREATE INDEX IF NOT EXISTS idx_journal_ts ON journal_entries (ts DESC);
      CREATE INDEX IF NOT EXISTS idx_relapses_ts ON relapses (ts DESC);
      CREATE INDEX IF NOT EXISTS idx_urges_ts ON urge_events (ts DESC);
      CREATE INDEX IF NOT EXISTS idx_xp_ts ON xp_events (ts DESC);
      CREATE INDEX IF NOT EXISTS idx_quests_day ON quests (day);
    `,
  },
  {
    version: 2,
    name: 'partner_shares',
    sql: `
      CREATE TABLE IF NOT EXISTS partner_shares (
        id         INTEGER PRIMARY KEY AUTOINCREMENT,
        code       TEXT    NOT NULL,
        payload    TEXT    NOT NULL,
        created_at INTEGER NOT NULL,
        expires_at INTEGER NOT NULL
      );

      CREATE TABLE IF NOT EXISTS meta (
        key   TEXT PRIMARY KEY,
        value TEXT NOT NULL
      );
    `,
  },
  {
    version: 3,
    name: 'theme_rebrand',
    sql: `
      UPDATE settings SET value = 'noir' WHERE key = 'theme' AND value IN ('dark', 'light');
    `,
  },
];
