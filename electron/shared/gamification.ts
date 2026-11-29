/** Definitions shared by the Electron main process and the renderer. */

export interface LevelDef {
  level: number;
  name: string;
  title: string;
  minXp: number;
}

export const LEVELS: LevelDef[] = [
  { level: 1, name: 'Spark', title: 'The first spark', minXp: 0 },
  { level: 2, name: 'Ember', title: 'Still glowing', minXp: 120 },
  { level: 3, name: 'Flame', title: 'Steady and warm', minXp: 320 },
  { level: 4, name: 'Wildfire', title: 'Hard to contain', minXp: 650 },
  { level: 5, name: 'Inferno', title: 'Unmistakable', minXp: 1100 },
  { level: 6, name: 'Phoenix', title: 'Rising from the reset', minXp: 1700 },
  { level: 7, name: 'Titan', title: 'Steady under pressure', minXp: 2400 },
  { level: 8, name: 'Ascendant', title: 'You are the pattern now', minXp: 3200 },
  { level: 9, name: 'Beacon', title: 'Guiding your own way', minXp: 4200 },
  { level: 10, name: 'Legend', title: 'Completely your own', minXp: 5500 },
];

export function levelForXp(xp: number): { def: LevelDef; next: LevelDef | null; currentLevelXp: number; xpToNext: number; progress: number } {
  let index = 0;
  for (let i = 0; i < LEVELS.length; i += 1) {
    if (xp >= LEVELS[i].minXp) index = i;
  }
  const def = LEVELS[index];
  const next = LEVELS[index + 1] ?? null;
  const currentLevelXp = xp - def.minXp;
  const xpToNext = next ? next.minXp - xp : 0;
  const span = next ? next.minXp - def.minXp : 1;
  return {
    def,
    next,
    currentLevelXp,
    xpToNext,
    progress: next ? Math.min(1, currentLevelXp / span) : 1,
  };
}

export type BadgeMetric =
  | 'streakDays'
  | 'totalCleanDays'
  | 'urgesSurvived'
  | 'journals'
  | 'modules'
  | 'relapsesLogged'
  | 'questsDone'
  | 'nightOwl';

export interface BadgeDef {
  id: string;
  name: string;
  description: string;
  icon: string;
  tier: 'bronze' | 'silver' | 'gold';
  metric: BadgeMetric;
  target: number;
}

export const BADGES: BadgeDef[] = [
  { id: 'first-day', name: 'Day One', description: 'Logged your first clean day.', icon: 'sprout', tier: 'bronze', metric: 'streakDays', target: 1 },
  { id: 'three-days', name: 'Three in a Row', description: 'Three clean days in a row.', icon: 'flame', tier: 'bronze', metric: 'streakDays', target: 3 },
  { id: 'week-one', name: 'One Week', description: 'Seven clean days in a row.', icon: 'calendar-check', tier: 'silver', metric: 'streakDays', target: 7 },
  { id: 'fortnight', name: 'Two Weeks', description: 'Fourteen clean days in a row.', icon: 'calendar-check', tier: 'silver', metric: 'streakDays', target: 14 },
  { id: 'month-one', name: 'One Month', description: 'Thirty clean days in a row.', icon: 'shield', tier: 'gold', metric: 'streakDays', target: 30 },
  { id: 'two-months', name: 'Two Months', description: 'Sixty clean days in a row.', icon: 'shield', tier: 'gold', metric: 'streakDays', target: 60 },
  { id: 'three-months', name: 'Three Months', description: 'Ninety clean days in a row.', icon: 'trophy', tier: 'gold', metric: 'streakDays', target: 90 },
  { id: 'half-year', name: 'Half a Year', description: 'One hundred and eighty clean days.', icon: 'trophy', tier: 'gold', metric: 'streakDays', target: 180 },
  { id: 'full-year', name: 'A Full Year', description: 'Three hundred and sixty-five clean days.', icon: 'crown', tier: 'gold', metric: 'streakDays', target: 365 },
  { id: 'hundred-days', name: 'Century', description: 'One hundred clean days in a row.', icon: 'medal', tier: 'gold', metric: 'streakDays', target: 100 },
  { id: 'first-urge', name: 'Rode It Out', description: 'Survived your first urge.', icon: 'wind', tier: 'bronze', metric: 'urgesSurvived', target: 1 },
  { id: 'ten-urges', name: 'Ten Waves', description: 'Survived ten urges.', icon: 'waves', tier: 'silver', metric: 'urgesSurvived', target: 10 },
  { id: 'fifty-urges', name: 'Storm Chaser', description: 'Survived fifty urges.', icon: 'waves', tier: 'gold', metric: 'urgesSurvived', target: 50 },
  { id: 'ten-journals', name: 'Ten Entries', description: 'Wrote ten journal entries.', icon: 'notebook-pen', tier: 'bronze', metric: 'journals', target: 10 },
  { id: 'fifty-journals', name: 'Fifty Entries', description: 'Wrote fifty journal entries.', icon: 'notebook-pen', tier: 'silver', metric: 'journals', target: 50 },
  { id: 'five-lessons', name: 'Five Lessons', description: 'Finished five learning modules.', icon: 'graduation-cap', tier: 'silver', metric: 'modules', target: 5 },
  { id: 'all-lessons', name: 'Full Library', description: 'Finished every learning module.', icon: 'library', tier: 'gold', metric: 'modules', target: 9 },
  { id: 'honest-reset', name: 'Honest Reset', description: 'Logged a relapse and kept going.', icon: 'refresh-cw', tier: 'bronze', metric: 'relapsesLogged', target: 1 },
  { id: 'comeback', name: 'Comeback', description: 'Logged a relapse, then reached three clean days again.', icon: 'trending-up', tier: 'silver', metric: 'relapsesLogged', target: 3 },
  { id: 'fifty-quests', name: 'Consistency', description: 'Completed fifty daily quests.', icon: 'list-checks', tier: 'silver', metric: 'questsDone', target: 50 },
];

export interface QuestDef {
  id: string;
  title: string;
  description: string;
  xp: number;
  icon: string;
  /** Automatic quests are detected from activity; manual ones are ticked by the user. */
  auto: boolean;
}

export const QUEST_POOL: QuestDef[] = [
  { id: 'journal', title: 'Write one journal entry', description: 'One honest paragraph. Two lines counts.', xp: 40, icon: 'notebook-pen', auto: true },
  { id: 'breathing', title: 'Complete a breathing session', description: 'One full round of box breathing.', xp: 30, icon: 'wind', auto: true },
  { id: 'lesson', title: 'Read one lesson', description: 'Finish a module in Learn.', xp: 35, icon: 'book-open', auto: true },
  { id: 'urge', title: 'Ride out one urge', description: 'Log an urge you let pass.', xp: 30, icon: 'shield', auto: true },
  { id: 'checkin', title: 'Check in with yourself', description: 'Take one quiet minute to notice how you are.', xp: 20, icon: 'heart', auto: false },
  { id: 'reflect', title: 'Read your why', description: 'Re-read the reason you started.', xp: 15, icon: 'compass', auto: false },
];

/** Deterministic daily rotation so the same three quests appear all day. */
export function questsForDay(dayIndex: number): QuestDef[] {
  const pool = [...QUEST_POOL];
  const size = 3;
  const picked: QuestDef[] = [];
  for (let i = 0; i < size; i += 1) {
    const index = (dayIndex + i * 2) % pool.length;
    const quest = pool[index];
    if (!picked.includes(quest)) picked.push(quest);
  }
  return picked;
}

export const XP = {
  journalEntry: 20,
  relapseLogged: 5,
  urgeSurvived: 15,
  urgeLogged: 5,
  moduleBase: 60,
} as const;
