import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type {
  AppSettings,
  DayStatus,
  EducationProgress,
  GamificationState,
  JournalEntry,
  JournalInput,
  Relapse,
  RelapseInput,
  StatsBundle,
  StreakRecord,
  StreakSummary,
  UrgeEvent,
  UrgeInput,
  UserProfile,
} from '@shared/types';

const api = () => {
  if (!window.fortify) {
    throw new Error('The Fortify bridge is not available. Run the app with `npm run dev` or `npm start`.');
  }
  return window.fortify;
};

export const queryKeys = {
  profile: ['profile'] as const,
  settings: ['settings'] as const,
  streak: ['streak'] as const,
  streaks: ['streaks'] as const,
  relapses: ['relapses'] as const,
  journal: (search?: string, tag?: string) => ['journal', search ?? '', tag ?? ''] as const,
  journalTags: ['journal-tags'] as const,
  urges: ['urges'] as const,
  gamification: ['gamification'] as const,
  education: ['education'] as const,
  stats: ['stats'] as const,
};

export function useProfile() {
  return useQuery<UserProfile>({ queryKey: queryKeys.profile, queryFn: () => api().app.getProfile() });
}

export function useSettings() {
  return useQuery<AppSettings>({ queryKey: queryKeys.settings, queryFn: () => api().app.getSettings() });
}

export function useUpdateSettings() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (patch: Partial<AppSettings>) => api().app.updateSettings(patch),
    onSuccess: (settings) => {
      client.setQueryData(queryKeys.settings, settings);
    },
  });
}

export function useStreak() {
  return useQuery<StreakSummary>({ queryKey: queryKeys.streak, queryFn: () => api().streaks.summary() });
}

export function useStreakList() {
  return useQuery<StreakRecord[]>({ queryKey: queryKeys.streaks, queryFn: () => api().streaks.list() });
}

export function useCalendar(from: string, to: string) {
  return useQuery<DayStatus[]>({
    queryKey: ['calendar', from, to],
    queryFn: () => api().streaks.calendar(from, to),
  });
}

export function useStartStreak() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: () => api().streaks.start(),
    onSuccess: () => {
      client.invalidateQueries({ queryKey: queryKeys.streak });
      client.invalidateQueries({ queryKey: queryKeys.gamification });
      client.invalidateQueries({ queryKey: queryKeys.stats });
      client.invalidateQueries({ queryKey: ['calendar'] });
    },
  });
}

export function useResetStreak() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (reason: 'relapse' | 'manual') => api().streaks.reset(reason),
    onSuccess: () => {
      client.invalidateQueries({ queryKey: queryKeys.streak });
      client.invalidateQueries({ queryKey: queryKeys.gamification });
      client.invalidateQueries({ queryKey: queryKeys.stats });
    },
  });
}

export function useRelapses() {
  return useQuery<Relapse[]>({ queryKey: queryKeys.relapses, queryFn: () => api().relapses.list() });
}

export function useCreateRelapse() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: RelapseInput) => api().relapses.create(input),
    onSuccess: () => {
      client.invalidateQueries({ queryKey: queryKeys.relapses });
      client.invalidateQueries({ queryKey: queryKeys.streak });
      client.invalidateQueries({ queryKey: queryKeys.gamification });
      client.invalidateQueries({ queryKey: queryKeys.stats });
    },
  });
}

export function useJournalEntries(search?: string, tag?: string) {
  return useQuery<JournalEntry[]>({
    queryKey: queryKeys.journal(search, tag),
    queryFn: () => api().journal.list({ search, tag }),
  });
}

export function useJournalTags() {
  return useQuery<string[]>({ queryKey: queryKeys.journalTags, queryFn: () => api().journal.tags() });
}

export function useCreateJournal() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: JournalInput) => api().journal.create(input),
    onSuccess: () => {
      client.invalidateQueries({ queryKey: ['journal'] });
      client.invalidateQueries({ queryKey: queryKeys.gamification });
      client.invalidateQueries({ queryKey: queryKeys.stats });
    },
  });
}

export function useUpdateJournal() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: number; input: JournalInput }) => api().journal.update(id, input),
    onSuccess: () => {
      client.invalidateQueries({ queryKey: ['journal'] });
      client.invalidateQueries({ queryKey: queryKeys.gamification });
      client.invalidateQueries({ queryKey: queryKeys.stats });
    },
  });
}

export function useDeleteJournal() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => api().journal.remove(id),
    onSuccess: () => {
      client.invalidateQueries({ queryKey: ['journal'] });
      client.invalidateQueries({ queryKey: queryKeys.stats });
    },
  });
}

export function useUrges() {
  return useQuery<UrgeEvent[]>({ queryKey: queryKeys.urges, queryFn: () => api().urges.list() });
}

export function useCreateUrge() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: UrgeInput) => api().urges.create(input),
    onSuccess: () => {
      client.invalidateQueries({ queryKey: queryKeys.urges });
      client.invalidateQueries({ queryKey: queryKeys.gamification });
      client.invalidateQueries({ queryKey: queryKeys.stats });
    },
  });
}

export function useGamification() {
  return useQuery<GamificationState>({ queryKey: queryKeys.gamification, queryFn: () => api().gamification.state() });
}

export function useCompleteQuest() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (questId: string) => api().gamification.completeQuest(questId),
    onSuccess: (state) => {
      client.setQueryData(queryKeys.gamification, state);
      client.invalidateQueries({ queryKey: queryKeys.stats });
    },
  });
}

export function useEducationProgress() {
  return useQuery<EducationProgress[]>({
    queryKey: queryKeys.education,
    queryFn: () => api().education.progress(),
  });
}

export function useCompleteModule() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ moduleId, score }: { moduleId: string; score: number }) =>
      api().education.complete(moduleId, score),
    onSuccess: () => {
      client.invalidateQueries({ queryKey: queryKeys.education });
      client.invalidateQueries({ queryKey: queryKeys.gamification });
      client.invalidateQueries({ queryKey: queryKeys.stats });
    },
  });
}

export function useStats() {
  return useQuery<StatsBundle>({ queryKey: queryKeys.stats, queryFn: () => api().stats.bundle() });
}

export function usePartnerGenerate() {
  return useMutation({ mutationFn: (name: string) => api().partner.generate(name) });
}

export function usePartnerImport() {
  return useMutation({ mutationFn: (code: string) => api().partner.import(code) });
}
