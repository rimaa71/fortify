import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BookOpen, NotebookPen, Search, Trash2, X } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input, Label, Textarea } from '../components/ui/inputs';
import { Badge } from '../components/ui/misc';
import { EmptyState } from '../components/common/states';
import {
  useCreateJournal,
  useDeleteJournal,
  useJournalEntries,
  useJournalTags,
} from '../hooks/queries';
import { MOOD_LABELS } from '@shared/copy';
import { formatDateTime } from '../lib/utils';
import { toast } from '../store/app.store';

const MOODS = [1, 2, 3, 4, 5];
const SUGGESTED_TAGS = ['gratitude', 'relapse', 'trigger', 'win', 'mood', 'urge', 'sleep', 'plan'];

export function JournalPage() {
  const [search, setSearch] = useState('');
  const [tag, setTag] = useState<string | null>(null);
  const [body, setBody] = useState('');
  const [mood, setMood] = useState<number | null>(null);
  const [tags, setTags] = useState<string[]>([]);
  const [tagDraft, setTagDraft] = useState('');

  const { data: entries, isLoading } = useJournalEntries(search, tag ?? undefined);
  const { data: allTags = [] } = useJournalTags();
  const createJournal = useCreateJournal();
  const deleteJournal = useDeleteJournal();

  const filtered = useMemo(() => entries ?? [], [entries]);

  const addTag = (value: string): void => {
    const clean = value.trim().toLowerCase();
    if (!clean || tags.includes(clean)) return;
    setTags((current) => [...current, clean]);
    setTagDraft('');
  };

  const save = async (): Promise<void> => {
    if (!body.trim()) {
      toast.warning('Nothing to save', 'Write at least a line first.');
      return;
    }
    await createJournal.mutateAsync({ body: body.trim(), mood, tags });
    setBody('');
    setMood(null);
    setTags([]);
    toast.success('Entry saved', 'Encrypted on this device. Only you can read it.');
  };

  return (
    <div className="grid gap-5 pb-24 lg:grid-cols-[1.1fr_1fr]">
      <Card className="order-2 lg:order-1">
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <CardTitle className="flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-primary" />
              Past entries
            </CardTitle>
            <Badge variant="muted">{filtered.length} entries</Badge>
          </div>
          <div className="mt-3 flex flex-col gap-2 sm:flex-row">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search your writing"
                className="pl-9"
                aria-label="Search journal entries"
              />
            </div>
          </div>
          {allTags.length > 0 ? (
            <div className="mt-2 flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setTag(null)}
                className={`rounded-full border px-3 py-1 text-xs transition-colors ${
                  tag === null
                    ? 'border-primary/60 bg-primary/15 text-foreground'
                    : 'border-border/70 text-muted-foreground hover:text-foreground'
                }`}
              >
                All
              </button>
              {allTags.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setTag(tag === item ? null : item)}
                  className={`rounded-full border px-3 py-1 text-xs transition-colors ${
                    tag === item
                      ? 'border-primary/60 bg-primary/15 text-foreground'
                      : 'border-border/70 text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
          ) : null}
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          {isLoading ? (
            <p className="text-sm text-muted-foreground">Loading your entries...</p>
          ) : filtered.length === 0 ? (
            <EmptyState
              icon={<NotebookPen className="h-8 w-8" />}
              title={search || tag ? 'Nothing matches that' : 'Your journal is empty'}
              description={
                search || tag
                  ? 'Try a different word, or clear the filter.'
                  : 'Write one honest line about today. It stays on this device, encrypted.'
              }
              action={
                search || tag ? (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setSearch('');
                      setTag(null);
                    }}
                  >
                    Clear filters
                  </Button>
                ) : undefined
              }
            />
          ) : (
            <AnimatePresence initial={false}>
              {filtered.map((entry) => (
                <motion.article
                  key={entry.id}
                  layout
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, height: 0 }}
                  className="group rounded-2xl border border-border/60 bg-background/40 p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs text-muted-foreground">{formatDateTime(entry.ts)}</span>
                      {entry.mood ? (
                        <Badge variant="accent">
                          mood {entry.mood} - {MOOD_LABELS[entry.mood]}
                        </Badge>
                      ) : null}
                      {entry.tags.map((item) => (
                        <Badge key={item} variant="muted">
                          {item}
                        </Badge>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() => void deleteJournal.mutateAsync(entry.id)}
                      className="rounded-full p-1.5 text-muted-foreground opacity-0 transition-opacity hover:bg-destructive/15 hover:text-destructive focus-visible:opacity-100 group-hover:opacity-100"
                      aria-label="Delete entry"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-foreground/90">
                    {entry.body}
                  </p>
                </motion.article>
              ))}
            </AnimatePresence>
          )}
        </CardContent>
      </Card>

      <Card className="order-1 lg:order-2 h-fit">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <NotebookPen className="h-5 w-5 text-accent" />
            New entry
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-5">
          <div>
            <Label className="mb-2 block">How are you doing?</Label>
            <div className="flex gap-2">
              {MOODS.map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setMood(mood === value ? null : value)}
                  aria-pressed={mood === value}
                  className={`flex h-11 flex-1 items-center justify-center rounded-xl border text-sm transition-all ${
                    mood === value
                      ? 'border-primary/70 bg-primary/15 text-foreground'
                      : 'border-border/70 bg-background/40 text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {value}
                </button>
              ))}
            </div>
            <p className="mt-1.5 text-xs text-muted-foreground">
              {mood ? MOOD_LABELS[mood] : 'Optional - 1 is heavy, 5 is great.'}
            </p>
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="journal-body">What is on your mind?</Label>
            <Textarea
              id="journal-body"
              value={body}
              onChange={(event) => setBody(event.target.value)}
              placeholder="Anything. It is encrypted before it touches the disk."
              rows={9}
            />
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="journal-tag">Tags</Label>
            <div className="flex gap-2">
              <Input
                id="journal-tag"
                value={tagDraft}
                onChange={(event) => setTagDraft(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') {
                    event.preventDefault();
                    addTag(tagDraft);
                  }
                }}
                placeholder="Add a tag and press Enter"
              />
              <Button variant="secondary" onClick={() => addTag(tagDraft)}>
                Add
              </Button>
            </div>
            {tags.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {tags.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setTags((current) => current.filter((tagItem) => tagItem !== item))}
                    className="flex items-center gap-1 rounded-full border border-border/70 px-2.5 py-1 text-xs text-muted-foreground hover:text-foreground"
                  >
                    {item}
                    <X className="h-3 w-3" />
                  </button>
                ))}
              </div>
            ) : null}
            <div className="mt-1 flex flex-wrap gap-1.5">
              {SUGGESTED_TAGS.filter((item) => !tags.includes(item)).map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => addTag(item)}
                  className="rounded-full border border-dashed border-border/70 px-2.5 py-1 text-xs text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground"
                >
                  + {item}
                </button>
              ))}
            </div>
          </div>

          <Button variant="accent" onClick={() => void save()} disabled={createJournal.isPending}>
            <NotebookPen className="h-4 w-4" />
            Save entry
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
