import { create } from 'zustand';
import type { AppMode, ThemeSetting } from '@shared/types';

export type Route = 'home' | 'journal' | 'urges' | 'learn' | 'stats' | 'settings' | 'donate';

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  tone: 'info' | 'success' | 'warning';
}

interface AppState {
  route: Route;
  setRoute: (route: Route) => void;
  urgeOpen: boolean;
  urgeTactic: string | null;
  openUrge: (tactic?: string | null) => void;
  closeUrge: () => void;
  mode: AppMode;
  setMode: (mode: AppMode) => void;
  theme: ThemeSetting;
  setTheme: (theme: ThemeSetting) => void;
  reduceMotion: boolean;
  setReduceMotion: (value: boolean) => void;
  locked: boolean | null;
  setLocked: (locked: boolean | null) => void;  onboarded: boolean;
  setOnboarded: (value: boolean) => void;
  toasts: ToastMessage[];
  pushToast: (toast: Omit<ToastMessage, 'id'>) => void;
  dismissToast: (id: string) => void;
}

let toastCounter = 0;

export const useAppStore = create<AppState>((set) => ({
  route: 'home',
  setRoute: (route) => set({ route }),
  urgeOpen: false,
  urgeTactic: null,
  openUrge: (tactic = null) => set({ urgeOpen: true, urgeTactic: tactic }),
  closeUrge: () => set({ urgeOpen: false, urgeTactic: null }),
  mode: 'adult',
  setMode: (mode) => set({ mode }),
  theme: 'noir',
  setTheme: (theme) => set({ theme }),
  reduceMotion: false,
  setReduceMotion: (reduceMotion) => set({ reduceMotion }),
  locked: null,
  setLocked: (locked) => set({ locked }),
  onboarded: false,
  setOnboarded: (onboarded) => set({ onboarded }),
  toasts: [],
  pushToast: (toast) => {
    toastCounter += 1;
    const id = `toast-${toastCounter}`;
    set((state) => ({ toasts: [...state.toasts, { ...toast, id }] }));
    setTimeout(() => {
      set((state) => ({ toasts: state.toasts.filter((item) => item.id !== id) }));
    }, 6000);
  },
  dismissToast: (id) => set((state) => ({ toasts: state.toasts.filter((item) => item.id !== id) })),
}));

export const toast = {
  info: (title: string, description?: string) =>
    useAppStore.getState().pushToast({ title, description, tone: 'info' }),
  success: (title: string, description?: string) =>
    useAppStore.getState().pushToast({ title, description, tone: 'success' }),
  warning: (title: string, description?: string) =>
    useAppStore.getState().pushToast({ title, description, tone: 'warning' }),
};
