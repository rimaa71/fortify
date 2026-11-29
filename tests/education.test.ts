import { describe, expect, it } from 'vitest';
import { EDUCATION_MODULES, modulesForMode } from '../electron/shared/education';

describe('education library', () => {
  it('has unique module ids', () => {
    const ids = new Set(EDUCATION_MODULES.map((module) => module.id));
    expect(ids.size).toBe(EDUCATION_MODULES.length);
  });

  it('has a valid answer index for every quiz question', () => {
    for (const module of EDUCATION_MODULES) {
      expect(module.quiz.length).toBeGreaterThan(0);
      for (const question of module.quiz) {
        expect(question.answerIndex).toBeGreaterThanOrEqual(0);
        expect(question.answerIndex).toBeLessThan(question.options.length);
        expect(question.explain.length).toBeGreaterThan(10);
      }
    }
  });

  it('gives teen mode only teen-appropriate modules first', () => {
    const teen = modulesForMode('teen');
    expect(teen[0].audience).toBe('teen');
    expect(teen.every((module) => module.audience !== 'adult')).toBe(true);
  });

  it('gives adult mode every module', () => {
    expect(modulesForMode('adult')).toHaveLength(EDUCATION_MODULES.length);
  });
});
