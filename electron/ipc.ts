import { BrowserWindow, app, dialog, ipcMain, shell } from 'electron';
import { getSettings, updateSettings } from './db/settings.repo';
import {
  completeOnboarding,
  getCalendar,
  getProfile,
  getStreakSummary,
  listRelapses,
  listStreaks,
  setMode,
  setWhyNote,
  startStreak,
  endActiveStreak,
} from './db/streaks.repo';
import {
  deleteJournalEntry,
  journalTags,
  listJournalEntries,
  updateJournalEntry,
} from './db/journal.repo';
import { listUrgeEvents } from './db/urges.repo';
import { listEducationProgress } from './db/education.repo';
import { activity } from './services/activity.service';
import {
  getGamificationState,
  markQuestComplete,
  syncBadges,
} from './services/gamification.service';
import { buildStats } from './services/stats.service';
import { backupDatabase, exportData, restoreDatabase, wipeEverything, databasePath } from './services/export.service';
import { exportReport, generateShare, importShare } from './services/partner.service';
import { session } from './services/session.service';
import { scheduleDailyReminder, showNotification } from './services/notifications.service';
import { registerHotkey, unregisterHotkey } from './services/hotkey.service';
import { modulesForMode } from './shared/education';
import type { AppMode, JournalInput, RelapseInput, UrgeInput } from './shared/types';

let mainWindow: BrowserWindow | null = null;

export function setMainWindow(window: BrowserWindow | null): void {
  mainWindow = window;
}

function handle(channel: string, handler: (...args: never[]) => unknown): void {
  ipcMain.handle(channel, async (_event, ...args) => handler(...(args as never[])));
}

export function registerIpcHandlers(): void {
  // ---------- app ----------
  handle('app:getInfo', () => ({
    version: app.getVersion(),
    platform: process.platform,
    isPackaged: app.isPackaged,
    userDataPath: app.getPath('userData'),
    dbPath: databasePath(),
  }));

  handle('app:getProfile', () => getProfile());
  handle('app:setMode', (mode: AppMode) => setMode(mode));
  handle('app:completeOnboarding', (payload: { mode: AppMode; whyNote: string }) =>
    completeOnboarding(payload.mode, payload.whyNote ?? ''),
  );
  handle('app:setWhyNote', (note: string) => setWhyNote(note));
  handle('app:hasPin', () => Boolean(session.userRow().pin_hash));
  handle('app:setPin', (pin: string | null) => session.setPin(pin));  handle('app:unlock', (pin: string) => session.unlock(pin));
  handle('app:lock', () => session.lock());
  handle('app:getSettings', () => getSettings());
  handle('app:updateSettings', (patch: Record<string, unknown>) => {
    const settings = updateSettings(patch as never);
    if (patch.notificationsEnabled !== undefined || patch.notificationTime !== undefined) {
      scheduleDailyReminder();
    }
    if (patch.globalHotkeyEnabled !== undefined || patch.globalHotkey !== undefined) {
      if (settings.globalHotkeyEnabled) {
        registerHotkey(settings.globalHotkey, () => {
          mainWindow?.webContents.send('fortify:urge-hotkey');
          mainWindow?.show();
        });
      } else {
        unregisterHotkey();
      }
    }
    if (patch.disguiseEnabled !== undefined || patch.disguiseTitle !== undefined) {
      applyDisguise(settings.disguiseEnabled, settings.disguiseTitle);
    }
    return settings;
  });

  handle('app:exportData', (format: 'json' | 'csv') => exportData(format));
  handle('app:backup', () => backupDatabase());
  handle('app:restoreBackup', async (filePath?: string) => {
    let target = filePath;
    if (!target) {
      const picked = await dialog.showOpenDialog({
        title: 'Choose a Fortify backup',
        properties: ['openFile'],
        filters: [{ name: 'Fortify backup', extensions: ['db', 'json'] }],
      });
      if (picked.canceled || picked.filePaths.length === 0) {
        return { ok: false, error: 'cancelled' };
      }
      target = picked.filePaths[0];
    }
    return restoreDatabase(target);
  });
  handle('app:wipeEverything', async () => {
    await wipeEverything();
    return true;
  });
  handle('app:openExternal', (url: string) => {
    if (/^https?:\/\//i.test(url)) shell.openExternal(url);
    return true;
  });
  handle('app:revealPath', (target: string) => {
    shell.showItemInFolder(target);
    return true;
  });
  handle('app:quit', () => {
    app.quit();
    return true;
  });
  handle('app:setAutoStart', (enabled: boolean) => {
    app.setLoginItemSettings({
      openAtLogin: enabled,
      path: process.execPath,
      args: ['--hidden'],
    });
    return enabled;
  });
  handle('app:setGlobalHotkey', (accelerator: string) => {
    if (!accelerator) {
      unregisterHotkey();
      return { ok: true };
    }
    return registerHotkey(accelerator, () => {
      mainWindow?.webContents.send('fortify:urge-hotkey');
      mainWindow?.show();
    });
  });
  handle('app:notify', (title: string, body: string) => showNotification(title, body));
  handle('app:windowState', () => ({
    disguised: getSettings().disguiseEnabled,
    title: mainWindow?.getTitle() ?? 'Fortify',
  }));

  // ---------- streaks ----------
  handle('streaks:summary', () => getStreakSummary());
  handle('streaks:list', () => listStreaks());
  handle('streaks:start', (ts?: number) => {
    startStreak(ts);
    return getStreakSummary();
  });
  handle('streaks:reset', (reason: 'relapse' | 'manual') => {
    endActiveStreak(Date.now(), reason === 'relapse' ? 'relapse' : 'manual_reset');
    return getStreakSummary();
  });
  handle('streaks:calendar', (from: string, to: string) => getCalendar(from, to));

  // ---------- relapses ----------
  handle('relapses:list', () => listRelapses());
  handle('relapses:create', (input: RelapseInput) => activity.logRelapse(input));

  // ---------- journal ----------
  handle('journal:list', (query?: { search?: string; tag?: string; limit?: number }) =>
    listJournalEntries(query ?? {}),
  );
  handle('journal:create', (input: JournalInput) => activity.logJournalEntry(input));
  handle('journal:update', (id: number, input: JournalInput) => updateJournalEntry(id, input));
  handle('journal:remove', (id: number) => {
    deleteJournalEntry(id);
    return true;
  });
  handle('journal:tags', () => journalTags());

  // ---------- urges ----------
  handle('urges:list', () => listUrgeEvents());
  handle('urges:create', (input: UrgeInput) => activity.logUrgeEvent(input));

  // ---------- gamification ----------
  handle('gamification:state', () => getGamificationState());
  handle('gamification:completeQuest', (questId: string) => markQuestComplete(questId));
  handle('gamification:syncBadges', () => {
    syncBadges();
    return getGamificationState();
  });

  // ---------- education ----------
  handle('education:modules', () => modulesForMode(getProfile().mode));
  handle('education:progress', () => listEducationProgress());
  handle('education:complete', (moduleId: string, score: number) => {
    const progress = activity.completeEducationModule(moduleId, score);
    return { ok: true, data: progress };
  });

  // ---------- stats / partner ----------
  handle('stats:bundle', () => buildStats());
  handle('partner:generate', (name: string) => generateShare(name));
  handle('partner:import', (code: string) => importShare(code));
  handle('partner:exportReport', () => exportReport());
}

export function applyDisguise(disguiseEnabled: boolean, title: string): void {
  if (!mainWindow) return;
  mainWindow.setTitle(disguiseEnabled ? title || 'Notes' : 'Fortify');
}
