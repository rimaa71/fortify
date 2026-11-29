import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BookOpen, CheckCircle2, ChevronRight, Circle, Clock, GraduationCap, Sparkles } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge, Progress } from '../components/ui/misc';
import { EmptyState } from '../components/common/states';
import { useCompleteModule, useEducationProgress } from '../hooks/queries';
import { useAppStore } from '../store/app.store';
import { modulesForMode } from '@shared/education';
import { toast } from '../store/app.store';

export function LearnPage() {
  const mode = useAppStore((state) => state.mode);
  const modules = useMemo(() => modulesForMode(mode), [mode]);
  const { data: progress = [] } = useEducationProgress();
  const completeModule = useCompleteModule();
  const [activeId, setActiveId] = useState<string | null>(null);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);

  const active = modules.find((module) => module.id === activeId) ?? null;
  const progressMap = new Map(progress.map((row) => [row.moduleId, row]));
  const completedCount = modules.filter((module) => progressMap.get(module.id)?.completedAt).length;

  const quizScore = useMemo(() => {
    if (!active) return 0;
    const correct = active.quiz.filter((question) => answers[question.id] === question.answerIndex).length;
    return active.quiz.length ? Math.round((correct / active.quiz.length) * 100) : 0;
  }, [active, answers]);

  const submitQuiz = async (): Promise<void> => {
    if (!active) return;
    setSubmitted(true);
    await completeModule.mutateAsync({ moduleId: active.id, score: quizScore });
    toast.success('Lesson complete', `+${active.xp} XP added to your progress.`);
  };

  return (
    <div className="grid gap-5 pb-24 lg:grid-cols-[320px_1fr]">
      <Card className="h-fit">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-primary" />
            Library
          </CardTitle>
          <Progress className="mt-3" value={(completedCount / Math.max(1, modules.length)) * 100} />
          <p className="text-xs text-muted-foreground">
            {completedCount} of {modules.length} finished
          </p>
        </CardHeader>
        <CardContent className="flex flex-col gap-2">
          {modules.map((module) => {
            const row = progressMap.get(module.id);
            const isActive = activeId === module.id;
            return (
              <button
                key={module.id}
                type="button"
                onClick={() => {
                  setActiveId(module.id);
                  setAnswers({});
                  setSubmitted(false);
                }}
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
                  <span className="mt-0.5 flex items-center gap-2 text-xs text-muted-foreground">
                    <Clock className="h-3 w-3" />
                    {module.minutes} min
                    {module.audience === 'teen' ? ' - teen friendly' : ''}
                  </span>
                </span>
                <ChevronRight className="mt-0.5 h-4 w-4 text-muted-foreground/60" />
              </button>
            );
          })}
        </CardContent>
      </Card>

      <div>
        {!active ? (
          <EmptyState
            icon={<GraduationCap className="h-9 w-9" />}
            title="Pick a lesson"
            description="Each one is two to three minutes of plain-language science. Finish it and answer the two-question check to earn XP."
          />
        ) : (
          <AnimatePresence mode="wait">
            <motion.div
              key={active.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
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
                        const show = submitted;
                        return (
                          <button
                            key={option}
                            type="button"
                            disabled={submitted}
                            onClick={() =>
                              setAnswers((current) => ({ ...current, [question.id]: index }))
                            }
                            className={`rounded-xl border px-4 py-3 text-left text-sm transition-colors disabled:cursor-default ${
                              show && correct
                                ? 'border-emerald-500/60 bg-emerald-500/10 text-foreground'
                                : show && selected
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
                        <p className="mt-1 text-xs text-muted-foreground">
                          {question.explain}
                        </p>
                      ) : null}
                    </fieldset>
                  ))}

                  {submitted ? (
                    <div className="flex flex-wrap items-center gap-3 rounded-xl bg-secondary/50 p-4">
                      <p className="text-sm font-medium text-foreground">Score: {quizScore}%</p>
                      <Button variant="ghost" size="sm" onClick={() => setSubmitted(false)}>
                        Try again
                      </Button>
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
                      Finish lesson
                    </Button>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          </AnimatePresence>
        )}
      </div>
    </div>
  );
}
