import { Notification } from 'electron';
import { getSettings } from '../db/settings.repo';

let timer: NodeJS.Timeout | null = null;

function parseTime(value: string): { hour: number; minute: number } {
  const [hour, minute] = value.split(':').map((part) => Number(part));
  return {
    hour: Number.isFinite(hour) ? hour : 20,
    minute: Number.isFinite(minute) ? minute : 0,
  };
}

export function showNotification(title: string, body: string): boolean {
  if (!Notification.isSupported()) return false;
  new Notification({ title, body, silent: false }).show();
  return true;
}

export function scheduleDailyReminder(): void {
  if (timer) {
    clearTimeout(timer);
    timer = null;
  }
  const settings = getSettings();
  if (!settings.notificationsEnabled) return;

  const { hour, minute } = parseTime(settings.notificationTime);
  const now = new Date();
  const next = new Date(now);
  next.setHours(hour, minute, 0, 0);
  if (next.getTime() <= now.getTime()) next.setDate(next.getDate() + 1);

  const delay = Math.max(1000, next.getTime() - now.getTime());
  timer = setTimeout(() => {
    showNotification(
      'A quiet check-in',
      'Two minutes for yourself. Log how you are feeling, or just breathe.',
    );
    scheduleDailyReminder();
  }, delay);
}

export function cancelReminder(): void {
  if (timer) {
    clearTimeout(timer);
    timer = null;
  }
}
