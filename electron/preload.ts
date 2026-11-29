import { contextBridge, ipcRenderer } from 'electron';
import type {
  AppMode,
  EducationProgress,
  FortifyApi,
  JournalInput,
  RelapseInput,
  UrgeInput,
} from './shared/types';

const invoke = (channel: string, ...args: unknown[]): Promise<unknown> =>
  ipcRenderer.invoke(channel, ...args) as Promise<unknown>;

const api: FortifyApi = {
  app: {
    initialDemo: (() => {
      const arg = process.argv.find((value) => value.startsWith('--demo='));
      return arg ? arg.slice('--demo='.length) : null;
    })(),
    getInfo: () => invoke('app:getInfo') as never,
    getProfile: () => invoke('app:getProfile') as never,
    setMode: (mode: AppMode) => invoke('app:setMode', mode) as never,
    completeOnboarding: (payload) => invoke('app:completeOnboarding', payload) as never,
    setWhyNote: (note) => invoke('app:setWhyNote', note) as never,
    hasPin: () => invoke('app:hasPin') as never,
    setPin: (pin) => invoke('app:setPin', pin) as never,
    unlock: (pin) => invoke('app:unlock', pin) as never,
    lock: () => invoke('app:lock') as never,
    getSettings: () => invoke('app:getSettings') as never,
    updateSettings: (patch) => invoke('app:updateSettings', patch) as never,
    exportData: (format) => invoke('app:exportData', format) as never,
    backup: () => invoke('app:backup') as never,
    restoreBackup: (filePath) => invoke('app:restoreBackup', filePath) as never,
    wipeEverything: () => invoke('app:wipeEverything') as never,
    openExternal: (url) => invoke('app:openExternal', url) as never,
    revealPath: (target) => invoke('app:revealPath', target) as never,
    quit: () => invoke('app:quit') as never,
    setAutoStart: (enabled) => invoke('app:setAutoStart', enabled) as never,
    setGlobalHotkey: (accelerator) => invoke('app:setGlobalHotkey', accelerator) as never,
    notify: (title, body) => invoke('app:notify', title, body) as never,
    onUrgeHotkey: (cb) => {
      const listener = (): void => cb();
      ipcRenderer.on('fortify:urge-hotkey', listener);
      return () => ipcRenderer.removeListener('fortify:urge-hotkey', listener);
    },
    onDeepLink: (cb) => {
      const listener = (_event: unknown, payload: unknown): void => cb(payload as never);
      ipcRenderer.on('fortify:deep-link', listener);
      return () => ipcRenderer.removeListener('fortify:deep-link', listener);
    },
    onDemoRoute: (cb) => {
      const listener = (_event: unknown, payload: unknown): void => cb(payload as never);
      ipcRenderer.on('fortify:demo-route', listener);
      return () => ipcRenderer.removeListener('fortify:demo-route', listener);
    },
    windowState: () => invoke('app:windowState') as never,
  },
  streaks: {
    summary: () => invoke('streaks:summary') as never,
    list: () => invoke('streaks:list') as never,
    start: (ts) => invoke('streaks:start', ts) as never,
    reset: (reason) => invoke('streaks:reset', reason) as never,
    calendar: (from, to) => invoke('streaks:calendar', from, to) as never,
  },
  relapses: {
    list: () => invoke('relapses:list') as never,
    create: (input: RelapseInput) => invoke('relapses:create', input) as never,
  },
  journal: {
    list: (query) => invoke('journal:list', query) as never,
    create: (input: JournalInput) => invoke('journal:create', input) as never,
    update: (id: number, input: JournalInput) => invoke('journal:update', id, input) as never,
    remove: (id: number) => invoke('journal:remove', id) as never,
    tags: () => invoke('journal:tags') as never,
  },
  urges: {
    list: () => invoke('urges:list') as never,
    create: (input: UrgeInput) => invoke('urges:create', input) as never,
  },
  gamification: {
    state: () => invoke('gamification:state') as never,
    completeQuest: (questId) => invoke('gamification:completeQuest', questId) as never,
    syncBadges: () => invoke('gamification:syncBadges') as never,
  },
  education: {
    modules: () => invoke('education:modules') as never,
    progress: () => invoke('education:progress') as never,
    complete: (moduleId: string, score: number) =>
      invoke('education:complete', moduleId, score) as never,
  },
  stats: {
    bundle: () => invoke('stats:bundle') as never,
  },
  partner: {
    generate: (name) => invoke('partner:generate', name) as never,
    import: (code) => invoke('partner:import', code) as never,
    exportReport: () => invoke('partner:exportReport') as never,
  },
};

contextBridge.exposeInMainWorld('fortify', api);

export type { EducationProgress };
