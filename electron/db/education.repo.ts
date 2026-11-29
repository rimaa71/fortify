import { getDb } from '../db/connection';
import type { EducationProgress } from '../shared/types';

export function listEducationProgress(): EducationProgress[] {
  const rows = getDb()
    .prepare(`SELECT module_id, completed_at, quiz_score FROM education_progress`)
    .all() as { module_id: string; completed_at: number | null; quiz_score: number | null }[];
  return rows.map((row) => ({
    moduleId: row.module_id,
    completedAt: row.completed_at,
    quizScore: row.quiz_score,
  }));
}

export function completeModule(moduleId: string, score: number): EducationProgress {
  const db = getDb();
  const completedAt = Date.now();
  db.prepare(
    `INSERT INTO education_progress (module_id, completed_at, quiz_score) VALUES (?, ?, ?)
     ON CONFLICT(module_id) DO UPDATE SET completed_at = excluded.completed_at, quiz_score = excluded.quiz_score`,
  ).run(moduleId, completedAt, score);
  return { moduleId, completedAt, quizScore: score };
}
