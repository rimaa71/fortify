/**
 * Shared contract between the Electron main process and the renderer.
 * The renderer never talks to SQLite directly; everything goes through IPC.
 */

export type AppMode = 'teen' | 'adult';
export type ThemeSetting = 'noir' | 'ember' | 'paper' | 'auto';

export const TRIGGERS = [
  'stress',
  'boredom',
  'loneliness',
  'late_night',
  'social_media',
  'lonely_workspace',
  'sleep_deprivation',
  'low_mood',
  'other',
] as const;

export type TriggerId = (typeof TRIGGERS)[number];

export interface UserProfile {
  id: number;
  mode: AppMode;
  createdAt: number;
  onboarded: boolean;
  hasPin: boolean;
  whyNote: string | null;
  whyUpdatedAt: number | null;
}

export interface StreakSummary {
  activeStreakId: number | null;
  startedAt: number | null;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  bestDays: number;
  bestStreakId: number | null;
  bestStartedAt: number | null;
  totalCleanDays: number;
  relapseCount: number;
  lastRelapseAt: number | null;
}

export interface StreakRecord {
  id: number;
  startTs: number;
  endTs: number | null;
  status: 'active' | 'ended';
  endReason: string | null;
}

export interface Relapse {
  id: number;
  ts: number;
  triggers: TriggerId[];
  note: string | null;
}

export interface RelapseInput {
  ts?: number;
  triggers: TriggerId[];
  note?: string | null;
}

export interface JournalEntry {
  id: number;
  ts: number;
  mood: number | null;
  tags: string[];
  body: string;
  createdAt: number;
}

export interface JournalInput {
  ts?: number;
  mood?: number | null;
  tags: string[];
  body: string;
}

export interface UrgeEvent {
  id: number;
  ts: number;
  survived: boolean;
  tactic: string | null;
  durationSec: number | null;
}

export interface UrgeInput {
  ts?: number;
  survived: boolean;
  tactic: string | null;
  durationSec?: number | null;
}

export interface BadgeInfo {
  id: string;
  name: string;
  description: string;
  icon: string;
  tier: 'bronze' | 'silver' | 'gold';
  unlocked: boolean;
  unlockedAt: number | null;
  progress: number;
  target: number;
}

export interface QuestInfo {
  id: string;
  title: string;
  description: string;
  xp: number;
  icon: string;
  completed: boolean;
}

export interface GamificationState {
  xp: number;
  level: number;
  levelName: string;
  levelTitle: string;
  currentLevelXp: number;
  nextLevelXp: number;
  xpToNext: number;
  progressToNext: number;
  badges: BadgeInfo[];
  quests: QuestInfo[];
  streakDays: number;
}

export interface EducationSection {
  heading: string;
  body: string[];
  callout?: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  answerIndex: number;
  explain: string;
}

export interface EducationModule {
  id: string;
  title: string;
  summary: string;
  minutes: number;
  audience: 'teen' | 'adult' | 'both';
  /** Used by the Learn page filters. Defaults to 'core' for original lessons. */
  category?: 'core' | 'science' | 'practice' | 'mindset' | 'safety' | 'teen';
  xp: number;
  sections: EducationSection[];
  quiz: QuizQuestion[];
}

export interface EducationProgress {
  moduleId: string;
  completedAt: number | null;
  quizScore: number | null;
}

export interface DayStatus {
  date: string; // YYYY-MM-DD
  clean: boolean;
  relapse: boolean;
}

export interface StatsBundle {
  daily: { date: string; clean: boolean; relapse: boolean }[];
  triggerBreakdown: { trigger: string; count: number }[];
  moodOverTime: { date: string; mood: number; ts: number }[];
  urgesPerWeek: { week: string; survived: number; total: number }[];
  bestHour: { hour: number; count: number } | null;
  safestHour: { hour: number; count: number } | null;
  riskiestTriggers: { trigger: string; count: number }[];
  totals: {
    cleanDays: number;
    relapses: number;
    urges: number;
    urgesSurvived: number;
    journals: number;
    xp: number;
    bestStreak: number;
  };
}

export interface AppSettings {
  theme: ThemeSetting;
  disguiseEnabled: boolean;
  disguiseTitle: string;
  notificationsEnabled: boolean;
  notificationTime: string; // HH:mm
  dailyQuestsEnabled: boolean;
  globalHotkeyEnabled: boolean;
  globalHotkey: string;
  autoStartEnabled: boolean;
  reduceMotion: boolean;
  soundEnabled: boolean;
  accountabilityPartnerEnabled: boolean;
  parentalAccountability: boolean;
  /** Highest streak day already celebrated, so a milestone fires once. */
  celebratedMilestone: number;
}

export interface PartnerShare {
  code: string;
  displayName: string;
  currentStreakDays: number;
  bestStreakDays: number;
  totalRelapses: number;
  totalCleanDays: number;
  generatedAt: number;
  expiresAt: number;
  signatureValid: boolean;
}

export interface AppInfo {
  version: string;
  platform: string;
  isPackaged: boolean;
  userDataPath: string;
  dbPath: string;
}

export interface ExportResult {
  ok: boolean;
  path?: string;
  error?: string;
}

export interface ApiResult<T = undefined> {
  ok: boolean;
  data?: T;
  error?: string;
}

export interface FortifyApi {
  app: {
    readonly initialDemo: string | null;
    getInfo(): Promise<AppInfo>;
    getProfile(): Promise<UserProfile>;
    setMode(mode: AppMode): Promise<UserProfile>;
    completeOnboarding(payload: { mode: AppMode; whyNote: string }): Promise<UserProfile>;
    setWhyNote(note: string): Promise<void>;
    hasPin(): Promise<boolean>;
    setPin(pin: string | null): Promise<ApiResult>;
    unlock(pin: string): Promise<ApiResult>;
    lock(): Promise<void>;
    getSettings(): Promise<AppSettings>;
    updateSettings(patch: Partial<AppSettings>): Promise<AppSettings>;
    exportData(format: 'json' | 'csv'): Promise<ExportResult>;
    backup(): Promise<ExportResult>;
    restoreBackup(path: string): Promise<ApiResult>;
    wipeEverything(): Promise<void>;
    openExternal(url: string): Promise<void>;
    revealPath(path: string): Promise<void>;
    quit(): Promise<void>;
    setAutoStart(enabled: boolean): Promise<boolean>;
    setGlobalHotkey(accelerator: string): Promise<ApiResult>;
    notify(title: string, body: string): Promise<boolean>;
    onUrgeHotkey(cb: () => void): () => void;
    onDeepLink(cb: (payload: PartnerShare) => void): () => void;
    onDemoRoute(cb: (route: string) => void): () => void;
    windowState(): Promise<{ disguised: boolean; title: string }>;
  };
  streaks: {
    summary(): Promise<StreakSummary>;
    list(): Promise<StreakRecord[]>;
    start(ts?: number): Promise<StreakSummary>;
    reset(reason: 'relapse' | 'manual'): Promise<StreakSummary>;
    calendar(from: string, to: string): Promise<DayStatus[]>;
  };
  relapses: {
    list(): Promise<Relapse[]>;
    create(input: RelapseInput): Promise<Relapse>;
  };
  journal: {
    list(query?: { search?: string; tag?: string; limit?: number }): Promise<JournalEntry[]>;
    create(input: JournalInput): Promise<JournalEntry>;
    update(id: number, input: JournalInput): Promise<JournalEntry>;
    remove(id: number): Promise<void>;
    tags(): Promise<string[]>;
  };
  urges: {
    list(): Promise<UrgeEvent[]>;
    create(input: UrgeInput): Promise<UrgeEvent>;
  };
  gamification: {
    state(): Promise<GamificationState>;
    completeQuest(questId: string): Promise<GamificationState>;
    syncBadges(): Promise<GamificationState>;
  };
  education: {
    modules(): Promise<EducationModule[]>;
    progress(): Promise<EducationProgress[]>;
    complete(moduleId: string, score: number): Promise<ApiResult<EducationProgress>>;
  };
  stats: {
    bundle(): Promise<StatsBundle>;
  };
  partner: {
    generate(name: string): Promise<PartnerShare>;
    import(code: string): Promise<ApiResult<PartnerShare>>;
    exportReport(): Promise<ExportResult>;
  };
}

declare global {
  interface Window {
    fortify: FortifyApi;
  }
}
