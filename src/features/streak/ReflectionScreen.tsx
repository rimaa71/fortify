import { motion } from 'framer-motion';
import { ArrowRight, Compass, RefreshCw } from 'lucide-react';
import { Button } from '../../components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '../../components/ui/overlays';

const REFLECTIONS = [
  'A reset is data, not a verdict. You noticed the pattern, and now you know where to aim next time.',
  'You are still in the fight. That is not a slogan - you are literally still here, still choosing.',
  'Most people who change long-term are not the ones with perfect records. They are the ones who restart quickly.',
  'The goal was never never slipping. The goal is a shorter gap between slipping and starting again.',
  'What you just logged is the most useful thing you will own today. Patterns beat willpower.',
];

export function ReflectionScreen({
  open,
  onOpenChange,
  onRestart,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onRestart?: () => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="gradient-text">You are still in the fight</DialogTitle>
          <DialogDescription>
            The counter has restarted. Nothing else about you has to change.
          </DialogDescription>
        </DialogHeader>

        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col gap-4"
        >
          <div className="flex items-start gap-3 rounded-2xl bg-[linear-gradient(120deg,rgba(45,212,191,0.12),rgba(139,92,246,0.12))] p-4">
            <Compass className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
            <p className="text-sm leading-relaxed text-foreground/90">{REFLECTIONS[0]}</p>
          </div>

          <ul className="flex flex-col gap-2 text-sm text-muted-foreground">
            {[
              'Write one line in the journal about what triggered it.',
              'Choose one small change for the next risky moment.',
              'Start the counter again when you are ready.',
            ].map((line) => (
              <li key={line} className="flex items-start gap-2">
                <ArrowRight className="mt-1 h-3.5 w-3.5 shrink-0 text-primary" />
                <span>{line}</span>
              </li>
            ))}
          </ul>
        </motion.div>

        <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            Sit with it for a while
          </Button>
          <Button
            variant="accent"
            onClick={() => {
              onOpenChange(false);
              onRestart?.();
            }}
          >
            <RefreshCw className="h-4 w-4" />
            Start day one
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
