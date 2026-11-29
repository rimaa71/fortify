import { globalShortcut } from 'electron';

let registered: string | null = null;

export function registerHotkey(accelerator: string, onTrigger: () => void): { ok: boolean; error?: string } {
  unregisterHotkey();
  if (!accelerator) return { ok: false, error: 'No shortcut was given.' };
  try {
    const ok = globalShortcut.register(accelerator, onTrigger);
    if (!ok) return { ok: false, error: 'That shortcut is already taken by another app.' };
    registered = accelerator;
    return { ok: true };
  } catch (error) {
    return { ok: false, error: (error as Error).message };
  }
}

export function unregisterHotkey(): void {
  if (registered) {
    globalShortcut.unregister(registered);
    registered = null;
  }
}

export function currentHotkey(): string | null {
  return registered;
}
