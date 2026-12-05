import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Circle,
  Clock,
  GraduationCap,
  Search,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge, Progress } from '../components/ui/misc';
import { Input } from '../components/ui/inputs';
import { EmptyState } from '../components/common/states';
import { useCompleteModule, useEducationProgress } from '../hooks/queries';
import { useAppStore } from '../store/app.store';
import { modulesForMode } from '@shared/education';
import type { EducationModule } from '@shared/types';
import { toast } from '../store/app.store';

const CATEGORIES = [
  { id: 'all', label: 'All' },
  { id: 'core', label: 'Core' },
  { id: 'science', label: 'Science' },
  { id: 'practice', label: 'Practice' },
  { id: 'mindset', label: 'Mindset' },
  { id: 'safety', label: 'Safety' },
  { id: 'teen', label: 'Teen' },
] as const;

function categoryOf(module: EducationModule): string {
  return module.category ?? (module.audience === 'teen' ? 'teen' : 'core');
}

function audienceLabel(module: EducationModule): string | null {
  if (module.audience === 'both') return 'All ages';
  if (module.audience === 'teen') return 'Teen friendly';
  return null;
}

export function LearnPage() {
  const mode = useAppStore((state) => state.mode);
  const modules = useMemo(() => modulesForMode(mode), [mode]);
  const { data: progress = [] } = useEducationProgress();
  const completeModule = useCompleteModule();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<string>('all');
  const [activeId, setActiveId] = useState<string | null>(null);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);

  const progressMap = new Map(progress.map((row) => [row.moduleId, row]));
  const completedCount = modules.filter((module) => progressMap.get(module.id)?.completedAt).length;
  const totalXp = modules.reduce((sum, module) => sum + module.xp, 0);
  const earnedXp = modules
    .filter((module) => progressMap.get(module.id)?.completedAt)
    .reduce((sum, module) => sum + module.xp, 0);
  const next = modules.find((module) => !progressMap.get(module.id)?.completedAt) ?? null;

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return modules.filter((module) => {
      if (category !== 'all' && categoryOf(module) !== category) return false;
      if (!needle) return true;
      return (
        module.title.toLowerCase().includes(needle) ||
        module.summary.toLowerCase().includes(needle) ||
        module.sections.some((section) => section.heading.toLowerCase().includes(needle))
      );
    });
  }, [modules, query, category]);

  const active = modules.find((module) => module.id === activeId) ?? null;

  const quizScore = useMemo(() => {
    if (!active) return 0;
    const correct = active.quiz.filter((question) => answers[question.id] === question.answerIndex).length;
    return active.quiz.length ? Math.round((correct / active.quiz.length) * 100) : 0;
  }, [active, answers]);

  const openLesson = (module: EducationModule): void => {
    setActiveId(module.id);
    setAnswers({});
    setSubmitted(false);
  };

  const submitQuiz = async (): Promise<void> => {
    if (!active) return;
    try {
      await completeModule.mutateAsync({ moduleId: active.id, score: quizScore });
      setSubmitted(true);
      toast.success('Lesson complete', `+${active.xp} XP added to your progress.`);
    } catch {
      toast.warning('Could not save progress', 'Please try finishing the lesson again.');
    }
  };

  return (
    <div className="flex flex-col gap-5 pb-24">
      <Card className="gradient-surface">
        <CardContent className="flex flex-wrap items-center justify-between gap-5 py-5">
          <div className="min-w-[240px] flex-1">
            <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
              <Trophy className="h-4 w-4" />
              Your learning path
            </p>
            <p className="mt-2 text-2xl font-semibold tracking-tight text-foreground">
              {completedCount} of {modules.length} lessons
            </p>
            <p className="mt-0.5 text-sm text-muted-foreground">
              {earnedXp} of {totalXp} XP earned · about {modules.reduce((sum, m) => sum + m.minutes, 0)} minutes total
            </p>
            <Progress className="mt-3" value={(completedCount / Math.max(1, modules.length)) * 100} />
          </div>
          {next ? (
            <Button variant="secondary" onClick={() => openLesson(next)} className="max-w-full">
              <BookOpen className="h-4 w-4" />
              <span className="truncate">Continue: {next.title}</span>
            </Button>
          ) : (
            <Badge variant="success">Every lesson finished</Badge>
          )}
        </CardContent>
      </Card>

      <div className="grid gap-5 lg:grid-cols-[330px_1fr]">
        <Card className="h-fit">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-primary" />
              Library
            </CardTitle>
            <div className="relative mt-1">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search lessons"
                className="pl-9"
                aria-label="Search lessons"
              />
            </div>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {CATEGORIES.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setCategory(item.id)}
                  aria-pressed={category === item.id}
                  className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                    category === item.id
                      ? 'border-foreground/40 bg-secondary text-foreground'
                      : 'border-border/70 bg-background/40 text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
            <p className="text-xs text-muted-foreground">
              {visible.length} of {modules.length} shown · {completedCount} finished
            </p>
          </CardHeader>
          <CardContent className="flex max-h-[620px] flex-col gap-2 overflow-y-auto">
            {visible.length === 0 ? (
              <p className="py-6 text-center text-sm text-muted-foreground">
                No lessons match that search.
              </p>
            ) : (
              visible.map((module) => {
                const row = progressMap.get(module.id);
                const isActive = activeId === module.id;
                return (
                  <button
                    key={module.id}
                    type="button"
                    onClick={() => openLesson(module)}
                    className={`flex items-start gap-3 rounded-xl border p-3 text-left transition-colors ${
                      isActive
                        ? 'border-primary/60 bg-primary/10'
                        : 'border-border/60 bg-background/30 hover:border-border'
                    }`}
                  >
                    <span className="mt-0.5">
                      {row?.completedAt ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                      ) : (
                        <Circle className="h-4 w-4 text-muted-foreground/60" />
                      )}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-medium text-foreground">{module.title}</span>
                      <span className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                        <Clock className="h-3 w-3" />
                        {module.minutes} min
                        <span className="capitalize">{categoryOf(module)}</span>
                        {audienceLabel(module) ? <span>· {audienceLabel(module)}</span> : null}
                      </span>
                    </span>
                    <ChevronRight className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground/60" />
                  </button>
                );
              })
            )}
          </CardContent>
        </Card>

        <div>
          {!active ? (
            <EmptyState
              icon={<GraduationCap className="h-9 w-9" />}
              title="Pick a lesson"
              description="Short, plain-language science and practical tools. Read it, answer two questions, and earn XP for your progress."
            />
          ) : (
            <AnimatePresence mode="wait">
              <motion.div
                key={active.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.19 }}
                className="flex flex-col gap-5"
              >
                <Card>
                  <CardHeader>
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="accent">
                        <Sparkles className="h-3 w-3" />
                        {active.xp} XP
                      </Badge>
                      <Badge variant="muted">
                        <Clock className="h-3 w-3" />
                        {active.minutes} min read
                      </Badge>
                      <Badge variant="outline" className="border-foreground/15 capitalize">
                        {categoryOf(active)}
                      </Badge>
                      {audienceLabel(active) ? <Badge variant="muted">{audienceLabel(active)}</Badge> : null}
                      {progressMap.get(active.id)?.completedAt ? (
                        <Badge variant="success">Completed</Badge>
                      ) : null}
                    </div>
                    <CardTitle className="mt-2 text-2xl">{active.title}</CardTitle>
                    <p className="text-sm text-muted-foreground">{active.summary}</p>
                  </CardHeader>
                  <CardContent className="flex flex-col gap-6">
                    {active.sections.map((section) => (
                      <section key={section.heading} className="flex flex-col gap-3">
                        <h3 className="text-base font-semibold text-foreground">{section.heading}</h3>
                        {section.body.map((paragraph) => (
                          <p key={paragraph.slice(0, 32)} className="text-sm leading-relaxed text-foreground/85">
                            {paragraph}
                          </p>
                        ))}
                        {section.callout ? (
                          <p className="rounded-xl border border-primary/25 bg-primary/10 p-4 text-sm leading-relaxed text-foreground/90">
                            {section.callout}
                          </p>
                        ) : null}
                      </section>
                    ))}
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Quick check</CardTitle>
                    <p className="text-sm text-muted-foreground">
                      Two questions. Getting them right adds the XP; reading counts too.
                    </p>
                  </CardHeader>
                  <CardContent className="flex flex-col gap-5">
                    {active.quiz.map((question) => (
                      <fieldset key={question.id} className="flex flex-col gap-2">
                        <legend className="text-sm font-medium text-foreground">{question.question}</legend>
                        {question.options.map((option, index) => {
                          const selected = answers[question.id] === index;
                          const correct = index === question.answerIndex;
                          return (
                            <button
                              key={option}
                              type="button"
                              disabled={submitted}
                              onClick={() =>
                                setAnswers((current) => ({ ...current, [question.id]: index }))
                              }
                              className={`rounded-xl border px-4 py-3 text-left text-sm transition-colors disabled:cursor-default ${
                                submitted && correct
                                  ? 'border-emerald-500/60 bg-emerald-500/10 text-foreground'
                                  : submitted && selected
                                    ? 'border-destructive/60 bg-destructive/10 text-foreground'
                                    : selected
                                      ? 'border-primary/60 bg-primary/10 text-foreground'
                                      : 'border-border/70 bg-background/40 text-muted-foreground hover:border-border hover:text-foreground'
                              }`}
                            >
                              {option}
                            </button>
                          );
                        })}
                        {submitted ? (
                          <p className="mt-1 text-xs text-muted-foreground">{question.explain}</p>
                        ) : null}
                      </fieldset>
                    ))}

                    {submitted ? (
                      <div className="flex flex-wrap items-center gap-3 rounded-xl bg-secondary/50 p-4">
                        <p className="text-sm font-medium text-foreground">Score: {quizScore}%</p>
                        <Button variant="ghost" size="sm" onClick={() => openLesson(active)}>
                          Read again
                        </Button>
                        {next && next.id !== active.id ? (
                          <Button variant="secondary" size="sm" onClick={() => openLesson(next)}>
                            Next lesson
                          </Button>
                        ) : null}
                      </div>
                    ) : (
                      <Button
                        variant="accent"
                        onClick={() => void submitQuiz()}
                        disabled={
                          completeModule.isPending ||
                          active.quiz.some((question) => answers[question.id] === undefined)
                        }
                      >
                        <GraduationCap className="h-4 w-4" />
                        {completeModule.isPending ? 'Saving…' : 'Finish lesson'}
                      </Button>
                    )}
                  </CardContent>
                </Card>
              </motion.div>
            </AnimatePresence>
          )}
        </div>
      </div>
    </div>
  );
}
