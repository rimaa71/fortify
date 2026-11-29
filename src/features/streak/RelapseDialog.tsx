import { useState } from 'react';
import { motion } from 'framer-motion';
import { HeartHandshake, NotebookPen } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '../../components/ui/overlays';
import { Button } from '../../components/ui/button';
import { Label, Textarea } from '../../components/ui/inputs';import { Checkbox } from '../../components/ui/toggle';
import { TRIGGERS, type TriggerId } from '@shared/types';
import { RELAPSE_TRIGGER_LABELS } from '@shared/copy';
import { useCreateRelapse } from '../../hooks/queries';

export function RelapseDialog({
  open,
  onOpenChange,
  onLogged,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onLogged?: () => void;
}) {
  const [selected, setSelected] = useState<TriggerId[]>([]);
  const [note, setNote] = useState('');
  const createRelapse = useCreateRelapse();

  const toggle = (trigger: TriggerId): void => {
    setSelected((current) =>
      current.includes(trigger) ? current.filter((item) => item !== trigger) : [...current, trigger],
    );
  };

  const submit = async (): Promise<void> => {
    await createRelapse.mutateAsync({ triggers: selected, note: note.trim() || null });
    setSelected([]);
    setNote('');
    onOpenChange(false);
    onLogged?.();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>What was going on?</DialogTitle>
          <DialogDescription>
            This is information, not a verdict. Naming the pattern is what makes the next night easier.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-4">
          <div>
            <Label className="mb-2 block">Pick anything that was part of it</Label>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {TRIGGERS.map((trigger) => {
                const active = selected.includes(trigger);
                return (
                  <button
                    key={trigger}
                    type="button"
                    onClick={() => toggle(trigger)}
                    aria-pressed={active}
                    className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 text-left text-sm transition-colors ${
                      active
                        ? 'border-primary/60 bg-primary/10 text-foreground'
                        : 'border-border/70 bg-background/40 text-muted-foreground hover:border-border hover:text-foreground'
                    }`}
                  >
                    <Checkbox checked={active} tabIndex={-1} className="pointer-events-none" />
                    <span>{RELAPSE_TRIGGER_LABELS[trigger] ?? trigger}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="relapse-note">Anything you want to remember? (optional)</Label>
            <Textarea
              id="relapse-note"
              value={note}
              onChange={(event) => setNote(event.target.value)}
              placeholder="What was the last thing that happened before it?"
              rows={3}
            />
          </div>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex items-start gap-2 rounded-xl bg-secondary/50 p-3 text-xs text-muted-foreground"
          >
            <HeartHandshake className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
            <span>
              A reset is a reset. The counter starts again, and the pattern you just logged is the most
              useful thing you will own today.
            </span>
          </motion.p>
        </div>

        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            Not now
          </Button>
          <Button variant="accent" onClick={() => void submit()} disabled={createRelapse.isPending}>
            <NotebookPen className="h-4 w-4" />
            Log it and move on
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
