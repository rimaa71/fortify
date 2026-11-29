import Database from 'better-sqlite3';
import { MIGRATIONS } from './migrations';

export type Db = Database.Database;

let instance: Db | null = null;

export function openDatabase(filePath: string): Db {
  if (instance) return instance;
  const db = new Database(filePath);
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');
  db.pragma('busy_timeout = 5000');
  migrate(db);
  instance = db;
  return db;
}

export function getDb(): Db {
  if (!instance) throw new Error('Database has not been opened yet');
  return instance;
}

export function closeDatabase(): void {
  if (instance) {
    instance.close();
    instance = null;
  }
}

interface MigrationRow {
  version: number;
}

function migrate(db: Db): void {
  db.exec(
    `CREATE TABLE IF NOT EXISTS schema_migrations (
       version INTEGER PRIMARY KEY,
       applied_at INTEGER NOT NULL
     )`,
  );

  const applied = new Set(
    (db.prepare('SELECT version FROM schema_migrations').all() as MigrationRow[]).map(
      (row) => row.version,
    ),
  );

  const insert = db.prepare('INSERT INTO schema_migrations (version, applied_at) VALUES (?, ?)');

  for (const migration of MIGRATIONS) {
    if (applied.has(migration.version)) continue;
    const run = db.transaction(() => {
      db.exec(migration.sql);
      insert.run(migration.version, Date.now());
    });
    run();
  }
}
