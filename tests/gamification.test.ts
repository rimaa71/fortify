import { describe, expect, it } from 'vitest';
import { BADGES, LEVELS, levelForXp, questsForDay } from '../electron/shared/gamification';

describe('gamification rules', () => {
  it('maps XP to levels monotonically', () => {
    expect(levelForXp(0).def.level).toBe(1);
    expect(levelForXp(LEVELS[2].minXp).def.level).toBe(3);
    expect(levelForXp(LEVELS[LEVELS.length - 1].minXp).def.level).toBe(LEVELS.length);
  });

  it('reports progress towards the next level', () => {
    const state = levelForXp(LEVELS[0].minXp + 60);
    expect(state.def.level).toBe(1);
    expect(state.currentLevelXp).toBe(60);
    expect(state.progress).toBeGreaterThan(0);
    expect(state.progress).toBeLessThan(1);
  });

  it('picks the same three quests for a given day', () => {
    const first = questsForDay(20_000).map((quest) => quest.id);
    const second = questsForDay(20_000).map((quest) => quest.id);
    expect(first).toEqual(second);
    expect(first).toHaveLength(3);
  });

  it('keeps badge ids unique and targets positive', () => {
    const ids = new Set(BADGES.map((badge) => badge.id));
    expect(ids.size).toBe(BADGES.length);
    expect(BADGES.every((badge) => badge.target > 0)).toBe(true);
  });
});
