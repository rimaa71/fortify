import { describe, expect, it } from 'vitest';
import { dayKeyToTs, isoWeekKey, toDayKey, wholeDaysBetween } from '../electron/services/date.util';

describe('date utilities', () => {
  it('round trips a local day key', () => {
    const ts = new Date(2026, 4, 17, 21, 30).getTime();
    const key = toDayKey(ts);
    expect(key).toBe('2026-05-17');
    expect(toDayKey(dayKeyToTs(key))).toBe(key);
  });

  it('counts whole days between timestamps', () => {
    const start = new Date(2026, 0, 1, 8, 0).getTime();
    expect(wholeDaysBetween(start, start + 2 * 86_400_000)).toBe(2);
    expect(wholeDaysBetween(start, start + 36 * 3_600_000)).toBe(1);
    expect(wholeDaysBetween(start, start - 1000)).toBe(0);
  });

  it('groups timestamps into ISO weeks', () => {
    const monday = new Date(2026, 2, 2).getTime();
    const sunday = new Date(2026, 2, 8).getTime();
    expect(isoWeekKey(monday)).toBe(isoWeekKey(sunday));
  });
});
