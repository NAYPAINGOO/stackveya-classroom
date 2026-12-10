"use client";

import Link from "next/link";
import { useEffect, useState, useTransition } from "react";
import { CheckCircle2, Circle, Loader2, Lock } from "lucide-react";
import { saveStageProgress, saveStageQuiz } from "@/app/learning-path/actions";
import type { QuizQuestion } from "@/content/types";

type ProgressState =
  | { status: "loading" }
  | { status: "guest"; configured: boolean }
  | { status: "ready"; completed: string[]; quiz: { score: number; total: number } | null }
  | { status: "error"; message: string };

const cache = new Map<string, Promise<ProgressState>>();
function loadProgress(stage: string): Promise<ProgressState> {
  if (!cache.has(stage)) {
    cache.set(stage, fetch(`/api/stage-progress?stage=${encodeURIComponent(stage)}`, { cache: "no-store" })
      .then(r => r.json())
      .then((d): ProgressState => {
        if (!d.signedIn) return { status: "guest", configured: d.configured !== false };
        if (d.error) return { status: "error", message: d.error };
        return { status: "ready", completed: d.completed ?? [], quiz: d.quiz ?? null };
      })
      .catch((): ProgressState => ({ status: "error", message: "Could not load your progress." })));
  }
  return cache.get(stage)!;
}

function useProgress(stage: string) {
  const [state, setState] = useState<ProgressState>({ status: "loading" });
  useEffect(() => { let live = true; loadProgress(stage).then(s => { if (live) setState(s); }); return () => { live = false; }; }, [stage]);
  return [state, setState] as const;
}

export function StageChecklist({ stage, items }: { stage: string; items: { key: string; label: string; kind: "learn" | "activity" }[] }) {
  const [state, setState] = useProgress(stage);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const completed = state.status === "ready" ? new Set(state.completed) : new Set<string>();
  const percent = items.length ? Math.round((completed.size / items.length) * 100) : 0;

  function toggle(key: string) {
    if (state.status !== "ready") return;
    const next = new Set(state.completed);
    if (next.has(key)) next.delete(key); else next.add(key);
    const previous = state.completed;
    const nextList = items.map(i => i.key).filter(k => next.has(k));
    setState({ ...state, completed: nextList });
    cache.set(stage, Promise.resolve({ ...state, completed: nextList }));
    setError(null);
    startTransition(async () => {
      const result = await saveStageProgress({ stage, completed: nextList });
      if (!result.ok) {
        setError(result.error);
        setState({ ...state, completed: previous });
        cache.set(stage, Promise.resolve({ ...state, completed: previous }));
      }
    });
  }

  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-bold">Your progress</h2>
        {state.status === "ready" && <span className="rounded-full bg-pale px-3 py-1 text-sm font-bold text-terracotta-dark">{percent}%</span>}
      </div>
      {state.status === "ready" && <div className="mt-3 h-2 overflow-hidden rounded-full bg-pale" role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100} aria-label="Stage progress"><div className="h-full rounded-full bg-terracotta transition-all" style={{ width: `${percent}%` }} /></div>}
      {state.status === "loading" && <p className="mt-3 flex items-center gap-2 text-sm text-muted"><Loader2 size={15} className="animate-spin" />Loading your progress…</p>}
      {state.status === "guest" && (
        <div className="mt-3 rounded-2xl bg-pale p-4 text-sm leading-6 text-ink">
          <p className="flex items-center gap-2 font-semibold"><Lock size={15} />Progress is saved to your account.</p>
          <p className="mt-1 text-muted">{state.configured ? "Sign in to tick off topics and activities." : "Progress tracking needs Supabase to be configured for this deployment."}</p>
          {state.configured && <div className="mt-3 flex gap-2"><Link href="/sign-in" className="btn-primary !px-4 !py-2 text-sm">Sign in</Link><Link href="/sign-up" className="btn-tertiary !px-4 !py-2 text-sm">Create account</Link></div>}
        </div>
      )}
      {state.status === "error" && <p role="alert" className="mt-3 rounded-xl bg-rose-50 p-3 text-sm text-rose-800">{state.message}</p>}
      {error && <p role="alert" className="mt-3 rounded-xl bg-rose-50 p-3 text-sm text-rose-800">{error}</p>}
      <ul className="mt-4 space-y-1.5">
        {items.map(item => {
          const done = completed.has(item.key);
          const interactive = state.status === "ready";
          return (
            <li key={item.key}>
              <button type="button" disabled={!interactive || pending} onClick={() => toggle(item.key)} aria-pressed={interactive ? done : undefined}
                className={`flex w-full items-start gap-2.5 rounded-xl px-2.5 py-2 text-left text-sm transition ${interactive ? "hover:bg-pale" : "cursor-default"} ${done ? "text-muted line-through decoration-sand" : "text-ink"}`}>
                {done ? <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-sage" /> : <Circle size={18} className="mt-0.5 shrink-0 text-[#C9BFB5]" />}
                <span><span className="mr-1.5 text-[11px] font-bold uppercase tracking-wide text-muted">{item.kind === "learn" ? "Topic" : "Activity"}</span>{item.label}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function StageQuiz({ stage, questions }: { stage: string; questions: QuizQuestion[] }) {
  const [answers, setAnswers] = useState<(number | null)[]>(() => questions.map(() => null));
  const [result, setResult] = useState<{ score: number; total: number; message?: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const [saved] = useProgress(stage);

  function submit(event: React.FormEvent) {
    event.preventDefault();
    if (answers.some(a => a === null)) { setError("Answer every question first."); return; }
    setError(null);
    startTransition(async () => {
      const response = await saveStageQuiz({ stage, answers: answers as number[] });
      if (!response.ok) setError(response.error);
      else setResult({ score: response.score ?? 0, total: response.total ?? questions.length, message: response.message });
    });
  }

  return (
    <form onSubmit={submit} className="space-y-6">
      {saved.status === "ready" && saved.quiz && !result && <p className="rounded-xl bg-pale p-3 text-sm text-ink">Your last saved result: <strong>{saved.quiz.score} of {saved.quiz.total}</strong>. You can try again.</p>}
      {questions.map((q, qi) => (
        <fieldset key={q.question} className="rounded-2xl border border-sand p-5">
          <legend className="px-1 font-semibold text-navy">{qi + 1}. {q.question}</legend>
          <div className="mt-3 space-y-2">
            {q.options.map((option, oi) => {
              const chosen = answers[qi] === oi;
              const reveal = result !== null;
              const correct = reveal && oi === q.answer;
              const wrong = reveal && chosen && oi !== q.answer;
              return (
                <label key={option} className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 text-sm transition ${correct ? "border-sage bg-teal-50" : wrong ? "border-rose-300 bg-rose-50" : chosen ? "border-terracotta bg-indigo-50" : "border-sand hover:bg-pale"}`}>
                  <input type="radio" name={`q${qi}`} className="mt-1 accent-[#AE6F58]" checked={chosen} disabled={reveal}
                    onChange={() => setAnswers(prev => prev.map((a, i) => (i === qi ? oi : a)))} />
                  <span>{option}{correct && <strong className="ml-2 text-teal-700">Correct answer</strong>}</span>
                </label>
              );
            })}
          </div>
          {result && <p className="mt-3 rounded-xl bg-pale p-3 text-sm leading-6 text-ink"><strong>Why:</strong> {q.explanation}</p>}
        </fieldset>
      ))}
      {error && <p role="alert" className="rounded-xl bg-rose-50 p-3 text-sm text-rose-800">{error}</p>}
      {result ? (
        <div role="status" className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-navy p-5 text-white">
          <p><span className="text-2xl font-extrabold">{result.score} / {result.total}</span><span className="ml-3 text-sm text-white/75">{result.message}</span></p>
          <button type="button" className="btn-tertiary !border-white/30 !text-white hover:!bg-white/10" onClick={() => { setResult(null); setAnswers(questions.map(() => null)); }}>Try again</button>
        </div>
      ) : (
        <button className="btn-primary" disabled={pending}>{pending ? "Checking…" : "Check my answers"}</button>
      )}
    </form>
  );
}
