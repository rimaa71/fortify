export const DAY_MS = 86_400_000;

export function toDayKey(ts: number): string {
  const d = new Date(ts);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function dayKeyToTs(key: string): number {
  const [y, m, d] = key.split('-').map((part) => Number(part));
  return new Date(y, m - 1, d, 0, 0, 0, 0).getTime();
}

export function startOfDay(ts: number): number {
  const d = new Date(ts);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

export function endOfDay(ts: number): number {
  const d = new Date(ts);
  d.setHours(23, 59, 59, 999);
  return d.getTime();
}

export function wholeDaysBetween(startTs: number, endTs: number): number {
  return Math.max(0, Math.floor((endTs - startTs) / DAY_MS));
}

export function daysInclusive(startTs: number, endTs: number): number {
  return Math.max(0, Math.floor((endOfDay(endTs) - startOfDay(startTs)) / DAY_MS) + 1);
}

export function isoWeekKey(ts: number): string {
  const d = new Date(ts);
  const target = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const dayNumber = (target.getDay() + 6) % 7;
  target.setDate(target.getDate() - dayNumber + 3);
  const firstThursday = new Date(target.getFullYear(), 0, 4);
  const diff = target.getTime() - firstThursday.getTime();
  const week = 1 + Math.round(diff / (7 * DAY_MS));
  return `${target.getFullYear()}-W${String(week).padStart(2, '0')}`;
}
