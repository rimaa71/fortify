import { createRelapse } from '../db/streaks.repo';
import { createJournalEntry } from '../db/journal.repo';
import { createUrgeEvent } from '../db/urges.repo';
import { completeModule, listEducationProgress } from '../db/education.repo';
import { moduleById } from '../shared/education';
import { XP } from '../shared/gamification';
import type { JournalInput, RelapseInput, TriggerId, UrgeInput } from '../shared/types';
import { awardXp, syncBadges } from './gamification.service';

/**
 * Every user action that should be rewarded goes through here, so XP and
 * badges can never be skipped by a different call path.
 */
export const activity = {
  logRelapse(input: RelapseInput) {
    const record = createRelapse({
      ts: input.ts,
      triggers: (input.triggers ?? []) as TriggerId[],
      note: input.note ?? null,
    });
    awardXp(XP.relapseLogged, 'relapse:logged', record.id);
    syncBadges();
    return record;
  },

  logJournalEntry(input: JournalInput) {
    const entry = createJournalEntry(input);
    awardXp(XP.journalEntry, 'journal:created', entry.id);
    syncBadges();
    return entry;
  },

  logUrgeEvent(input: UrgeInput) {
    const event = createUrgeEvent(input);
    awardXp(event.survived ? XP.urgeSurvived : XP.urgeLogged, 'urge:logged', event.id);
    syncBadges();
    return event;
  },

  completeEducationModule(moduleId: string, score: number) {
    const existing = listEducationProgress()
      .filter((row) => row.completedAt)
      .map((row) => row.moduleId);
    const progress = completeModule(moduleId, score);
    if (!existing.includes(moduleId)) {
      const module = moduleById(moduleId);
      awardXp(module?.xp ?? XP.moduleBase, `education:${moduleId}`);
      syncBadges();
    }
    return progress;
  },
};
