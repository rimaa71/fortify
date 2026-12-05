import { useState } from 'react';
import { NotebookPen, Send } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Textarea } from '../../components/ui/inputs';
import { useCreateJournal } from '../../hooks/queries';
import { toast } from '../../store/app.store';

/** A one-line check-in: a thought and a mood, written straight to the encrypted journal. */
export function QuickJournal() {
  const [body, setBody] = useState('');
  const [mood, setMood] = useState<number | null>(null);
  const create = useCreateJournal();
  const canSave = body.trim().length > 0 && !create.isPending;

  const save = async (): Promise<void> => {
    if (!canSave) return;
    try {
      await create.mutateAsync({
        ts: Date.now(),
        mood,
        tags: ['quick-check-in'],
        body: body.trim(),
      });
      setBody('');
      setMood(null);
      toast.success('Saved to your journal', 'One line is enough. Only you can read it.');
    } catch {
      toast.warning('Could not save the entry', 'Please try again in a moment.');
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <NotebookPen className="h-5 w-5 text-foreground/80" />
          Quick check-in
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <Textarea
          value={body}
          onChange={(event) => setBody(event.target.value)}
          placeholder="What is going through your head right now?"
          rows={2}
          className="min-h-[88px] resize-y"
          aria-label="Quick journal entry"
        />
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1.5">
            <span className="mr-1 text-xs text-muted-foreground">Mood</span>
            {[1, 2, 3, 4, 5].map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => setMood((current) => (current === value ? null : value))}
                aria-pressed={mood === value}
                className={`h-8 w-8 rounded-full border text-xs transition-colors ${
                  mood === value
                    ? 'border-foreground/40 bg-secondary text-foreground'
                    : 'border-border/70 bg-background/40 text-muted-foreground hover:text-foreground'
                }`}
              >
                {value}
              </button>
            ))}
          </div>
          <Button variant="secondary" size="sm" disabled={!canSave} onClick={() => void save()}>
            <Send className="h-4 w-4" />
            Save entry
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
