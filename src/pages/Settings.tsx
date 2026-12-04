import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { AlertTriangle, BadgeCheck, Bell, Download, HardDrive, Heart, KeyRound, Palette, Rocket, Save, Share2, Shield, Trash2, UserRound } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Field, Input, Label, Textarea } from '../components/ui/inputs';
import { RadioGroup, RadioGroupCard, Switch } from '../components/ui/toggle';
import { Badge, Separator } from '../components/ui/misc';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '../components/ui/overlays';
import { Disclaimer, ErrorState, LoadingState } from '../components/common/states';
import { ThemePicker } from '../components/layout/ThemePicker';
import { queryKeys, useProfile, useSettings, useUpdateSettings } from '../hooks/queries';
import { useAppStore } from '../store/app.store';
import { toast } from '../store/app.store';
import type { AppMode } from '@shared/types';

export function SettingsPage() {
  const { data: settings, isError, refetch } = useSettings();
  const { data: profile } = useProfile();
  const client = useQueryClient();
  const updateSettings = useUpdateSettings();
  const mode = useAppStore((state) => state.mode);
  const setMode = useAppStore((state) => state.setMode);
  const setRoute = useAppStore((state) => state.setRoute);

  const [whyNote, setWhyNote] = useState(profile?.whyNote ?? '');
  const [pin, setPin] = useState('');
  const [pinError, setPinError] = useState<string | null>(null);
  const [wipeOpen, setWipeOpen] = useState(false);
  const [wipeConfirm, setWipeConfirm] = useState('');
  const [partnerName, setPartnerName] = useState('');
  const [partnerCode, setPartnerCode] = useState('');
  const [importCodeText, setImportCodeText] = useState('');
  const [importedShare, setImportedShare] = useState<{
    displayName: string;
    currentStreakDays: number;
    bestStreakDays: number;
    totalRelapses: number;
  } | null>(null);

  useEffect(() => {
    if (profile?.whyNote !== undefined) setWhyNote(profile.whyNote ?? '');
  }, [profile?.whyNote]);

  if (isError) {
    return (
      <ErrorState
        title="Settings unavailable"
        description="Fortify could not read your settings. You can try again."
        onRetry={() => void refetch()}
      />
    );
  }
  if (!settings) return <LoadingState />;

  const saveWhy = async (): Promise<void> => {
    await window.fortify.app.setWhyNote(whyNote);
    await client.invalidateQueries({ queryKey: queryKeys.profile });
    toast.success('Saved', 'Your why note is encrypted on this device.');
  };

  const changeMode = async (next: AppMode): Promise<void> => {
    await window.fortify.app.setMode(next);
    setMode(next);
    await client.invalidateQueries({ queryKey: queryKeys.profile });
    toast.success('Mode updated', next === 'teen' ? 'Teen mode is on.' : 'Adult mode is on.');
  };

  const savePin = async (): Promise<void> => {
    setPinError(null);
    const result = await window.fortify.app.setPin(pin);
    if (!result.ok) {
      setPinError(result.error ?? 'Could not set that PIN.');
      return;
    }
    setPin('');
    await client.invalidateQueries({ queryKey: queryKeys.profile });
    toast.success('PIN updated', 'Fortify will ask for it the next time it opens.');
  };

  const removePin = async (): Promise<void> => {
    const result = await window.fortify.app.setPin(null);
    if (!result.ok) {
      toast.warning('Could not remove the PIN', result.error);
      return;
    }
    toast.success('PIN removed', 'The vault is now protected by your Windows account instead.');
    await client.invalidateQueries({ queryKey: queryKeys.profile });
  };

  const wipe = async (): Promise<void> => {
    await window.fortify.app.wipeEverything();
    setWipeOpen(false);
    setWipeConfirm('');
    toast.success('Everything wiped', 'The database, the key and the backups are gone.');
  };

  const generateCode = async (): Promise<void> => {
    const share = await window.fortify.partner.generate(partnerName);
    setPartnerCode(share.code);
    toast.success('Progress code ready', 'Share it with someone you trust. It contains numbers only.');
  };

  const importCode = async (): Promise<void> => {
    const result = await window.fortify.partner.import(importCodeText);
    if (!result.ok || !result.data) {
      toast.warning('That code could not be read', result.error);
      return;
    }
    setImportedShare({
      displayName: result.data.displayName,
      currentStreakDays: result.data.currentStreakDays,
      bestStreakDays: result.data.bestStreakDays,
      totalRelapses: result.data.totalRelapses,
    });
  };

  return (
    <div className="flex flex-col gap-5 pb-24">
      <div className="grid gap-5 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <UserRound className="h-5 w-5 text-primary" />
              Mode
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <p className="text-sm text-muted-foreground">
              Both modes share the same engine. The difference is the language, the learning material and
              the defaults - switch whenever you like.
            </p>
            <RadioGroup value={mode} onValueChange={(value) => void changeMode(value as AppMode)}>
              <RadioGroupCard
                value="adult"
                label="Adult mode"
                description="Full feature set, deeper science content, optional accountability partner."
              />
              <RadioGroupCard
                value="teen"
                label="Teen mode"
                description="Simpler language, age-appropriate lessons, and a prompt to involve a parent or counsellor."
              />
            </RadioGroup>
            {mode === 'teen' ? (
              <div className="rounded-xl border border-border/60 bg-background/40 p-4">
                <ToggleRow
                  title="Parental accountability"
                  description="Fortify will gently remind you to talk to a parent, teacher or counsellor you trust. Nobody is notified - the prompt is only for you."
                  checked={settings.parentalAccountability}
                  onChange={(value) => void updateSettings.mutateAsync({ parentalAccountability: value })}
                />
              </div>
            ) : null}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Palette className="h-5 w-5 text-accent" />
              Appearance
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <Field label="Theme" hint="Noir is the default. Switching animates, and it is saved instantly.">
              <ThemePicker />
            </Field>
            <Separator />
            <ToggleRow
              title="Reduce motion"
              description="Calms the animations down if they feel too busy."
              checked={settings.reduceMotion}
              onChange={(value) => void updateSettings.mutateAsync({ reduceMotion: value })}
            />
            <ToggleRow
              title="Sound in urge mode"
              description="The calming soundscape is generated locally by your device."
              checked={settings.soundEnabled}
              onChange={(value) => void updateSettings.mutateAsync({ soundEnabled: value })}
            />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-primary" />
            Privacy and lock
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-5">
          <div className="rounded-xl border border-border/60 bg-background/40 p-4 text-sm text-muted-foreground">
            Fortify has no accounts, no analytics and no network calls. Your journal and your notes are
            encrypted with AES-256-GCM before they touch the disk. The key is protected by your PIN, or by
            your Windows account when you do not set one.
          </div>

          <Separator />

          <div className="grid gap-4 lg:grid-cols-2">
            <Field
              label={profile?.hasPin ? 'Change your PIN' : 'Set a PIN'}
              hint="Four to eight digits. The PIN protects the encryption key - Fortify cannot read your journal without it."
            >
              <div className="flex gap-2">
                <Input
                  type="password"
                  inputMode="numeric"
                  value={pin}
                  onChange={(event) => setPin(event.target.value.replace(/\D/g, '').slice(0, 8))}
                  placeholder="4-8 digits"
                  aria-label="PIN"
                />
                <Button variant="secondary" onClick={() => void savePin()}>
                  <KeyRound className="h-4 w-4" />
                  Save
                </Button>
              </div>
              {pinError ? <p className="text-xs text-destructive">{pinError}</p> : null}
              {profile?.hasPin ? (
                <Button variant="ghost" size="sm" className="w-fit" onClick={() => void removePin()}>
                  Remove PIN
                </Button>
              ) : null}
            </Field>

            <Field
              label="Window disguise"
              hint="Rename the window so it looks like something else on a shared computer."
            >
              <div className="flex gap-2">
                <Input
                  value={settings.disguiseTitle}
                  onChange={(event) =>
                    void updateSettings.mutateAsync({ disguiseTitle: event.target.value })
                  }
                  placeholder="Notes"
                  aria-label="Disguised window title"
                />
              </div>
              <ToggleRow
                title="Use a different window title"
                description="The taskbar and window bar will show this instead of Fortify."
                checked={settings.disguiseEnabled}
                onChange={(value) => void updateSettings.mutateAsync({ disguiseEnabled: value })}
              />
            </Field>
          </div>

          <Separator />

          <Field
            label="Why you are doing this"
            hint="Written by you, encrypted, and shown in Urge Mode when you need the reason."
          >
            <Textarea
              value={whyNote}
              onChange={(event) => setWhyNote(event.target.value)}
              placeholder="I want to be present with the people I love..."
              rows={3}
            />
            <Button variant="secondary" className="w-fit" onClick={() => void saveWhy()}>
              <Save className="h-4 w-4" />
              Save why note
            </Button>
          </Field>
        </CardContent>
      </Card>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bell className="h-5 w-5 text-accent" />
              Reminders and shortcuts
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-5">
            <ToggleRow
              title="Daily check-in reminder"
              description="A quiet notification at the time you choose."
              checked={settings.notificationsEnabled}
              onChange={(value) => void updateSettings.mutateAsync({ notificationsEnabled: value })}
            />
            {settings.notificationsEnabled ? (
              <Field label="Reminder time">
                <Input
                  type="time"
                  value={settings.notificationTime}
                  onChange={(event) =>
                    void updateSettings.mutateAsync({ notificationTime: event.target.value })
                  }
                  className="w-40"
                />
              </Field>
            ) : null}
            <Separator />
            <ToggleRow
              title="Global panic shortcut"
              description="Opens Urge Mode from anywhere, even when Fortify is in the background."
              checked={settings.globalHotkeyEnabled}
              onChange={(value) => void updateSettings.mutateAsync({ globalHotkeyEnabled: value })}
            />
            {settings.globalHotkeyEnabled ? (
              <Field label="Shortcut" hint="For example: Ctrl+Shift+U">
                <div className="flex gap-2">
                  <Input
                    value={settings.globalHotkey}
                    onChange={(event) =>
                      void updateSettings.mutateAsync({ globalHotkey: event.target.value })
                    }
                  />
                  <Button
                    variant="secondary"
                    onClick={async () => {
                      const result = await window.fortify.app.setGlobalHotkey(settings.globalHotkey);
                      if (result.ok) toast.success('Shortcut saved', settings.globalHotkey);
                      else toast.warning('Could not register that shortcut', result.error);
                    }}
                  >
                    Apply
                  </Button>
                </div>
              </Field>
            ) : null}
            <Separator />
            <ToggleRow
              title="Start with Windows"
              description="Launches Fortify quietly in the background when you log in."
              checked={settings.autoStartEnabled}
              onChange={async (value) => {
                await window.fortify.app.setAutoStart(value);
                await updateSettings.mutateAsync({ autoStartEnabled: value });
              }}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Share2 className="h-5 w-5 text-primary" />
              Accountability partner
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <p className="text-sm text-muted-foreground">
              Share your streak and reset count - nothing else. No journal text, no history, no account
              required. Codes expire after 30 days.
            </p>
            <Field label="Display name (optional)">
              <Input
                value={partnerName}
                onChange={(event) => setPartnerName(event.target.value)}
                placeholder="Your name"
              />
            </Field>
            <Button variant="secondary" className="w-fit" onClick={() => void generateCode()}>
              <BadgeCheck className="h-4 w-4" />
              Generate my progress code
            </Button>
            {partnerCode ? (
              <div className="rounded-xl border border-primary/30 bg-primary/10 p-4">
                <p className="text-xs uppercase tracking-wider text-muted-foreground">Your code</p>
                <p className="stat-number mt-1 break-all text-sm text-foreground">{partnerCode}</p>
                <div className="mt-3 flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      void navigator.clipboard.writeText(partnerCode);
                      toast.success('Copied to clipboard');
                    }}
                  >
                    Copy
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={async () => {
                      const result = await window.fortify.partner.exportReport();
                      if (result.ok) toast.success('Summary exported', result.path);
                    }}
                  >
                    <Download className="h-4 w-4" />
                    Export summary
                  </Button>
                </div>
              </div>
            ) : null}

            <Separator />

            <Field label="Open a code someone sent you">
              <div className="flex gap-2">
                <Input
                  value={importCodeText}
                  onChange={(event) => setImportCodeText(event.target.value)}
                  placeholder="FORTIFY-XXXXXX-XXXXXX"
                />
                <Button variant="secondary" onClick={() => void importCode()}>
                  Open
                </Button>
              </div>
            </Field>
            {importedShare ? (
              <div className="rounded-xl border border-border/60 bg-background/40 p-4 text-sm">
                <p className="font-medium text-foreground">{importedShare.displayName}</p>
                <p className="mt-1 text-muted-foreground">
                  {importedShare.currentStreakDays} day streak now - best {importedShare.bestStreakDays}{' '}
                  days - {importedShare.totalRelapses} resets logged.
                </p>
              </div>
            ) : null}
          </CardContent>
        </Card>
      </div>

      <Card className="gradient-surface">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Heart className="h-5 w-5 text-primary" />
            Support Fortify
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap items-center justify-between gap-4">
          <p className="max-w-xl text-sm text-muted-foreground">
            Free, no ads, no accounts, no tracking. If it helped you, there is a dedicated page with
            addresses and QR codes for USDT (BSC, Ethereum, TRC20), BNB, BTC, ETH on Arbitrum and
            Optimism, and TRX.
          </p>
          <Button variant="secondary" onClick={() => setRoute('donate')}>
            <Heart className="h-4 w-4" />
            Open donation page
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <HardDrive className="h-5 w-5 text-primary" />
            Your data
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              onClick={async () => {
                const result = await window.fortify.app.exportData('json');
                if (result.ok) toast.success('Export ready', result.path);
              }}
            >
              <Download className="h-4 w-4" />
              Export JSON
            </Button>
            <Button
              variant="outline"
              onClick={async () => {
                const result = await window.fortify.app.exportData('csv');
                if (result.ok) toast.success('Export ready', result.path);
              }}
            >
              <Download className="h-4 w-4" />
              Export CSV
            </Button>
            <Button
              variant="outline"
              onClick={async () => {
                const result = await window.fortify.app.backup();
                if (result.ok) toast.success('Backup saved', result.path);
                else toast.warning('Backup failed', result.error);
              }}
            >
              <Save className="h-4 w-4" />
              Back up database
            </Button>
            <Button
              variant="outline"
              onClick={async () => {
                const result = await window.fortify.app.restoreBackup('');
                if (result.ok) toast.success('Backup restored', 'Everything is back.');
                else if (result.error !== 'cancelled') toast.warning('Restore failed', result.error);
              }}
            >
              <Rocket className="h-4 w-4" />
              Restore a backup
            </Button>
          </div>

          <Separator />

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-destructive/40 bg-destructive/5 p-4">
            <div>
              <p className="flex items-center gap-2 text-sm font-medium text-foreground">
                <AlertTriangle className="h-4 w-4 text-destructive" />
                Panic wipe
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Deletes the database, the encryption key and every backup on this device. There is no undo
                and no recovery.
              </p>
            </div>
            <Button variant="destructive" onClick={() => setWipeOpen(true)}>
              <Trash2 className="h-4 w-4" />
              Wipe everything
            </Button>
          </div>

          <Separator />

          <div className="flex items-center justify-between gap-3">
            <Badge variant="muted">Fortify - local-first recovery companion</Badge>
            <Disclaimer />
          </div>
        </CardContent>
      </Card>

      <Dialog open={wipeOpen} onOpenChange={setWipeOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Wipe everything?</DialogTitle>
            <DialogDescription>
              This removes every streak, journal entry, badge and backup from this device. Type DELETE to
              confirm.
            </DialogDescription>
          </DialogHeader>
          <Input
            value={wipeConfirm}
            onChange={(event) => setWipeConfirm(event.target.value.toUpperCase())}
            placeholder="DELETE"
            aria-label="Confirmation"
          />
          <DialogFooter>
            <Button variant="ghost" onClick={() => setWipeOpen(false)}>
              Cancel
            </Button>
            <Button variant="destructive" disabled={wipeConfirm !== 'DELETE'} onClick={() => void wipe()}>
              <Trash2 className="h-4 w-4" />
              Wipe everything
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function ToggleRow({
  title,
  description,
  checked,
  onChange,
}: {
  title: string;
  description: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div>
        <Label>{title}</Label>
        <p className="mt-0.5 text-xs text-muted-foreground">{description}</p>
      </div>
      <Switch checked={checked} onCheckedChange={onChange} aria-label={title} />
    </div>
  );
}
