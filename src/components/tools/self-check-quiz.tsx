"use client";

import { useState } from "react";
import type { QuizQuestion } from "@/content/types";

/** Local self-check; nothing is saved. */
export function SelfCheckQuiz({ questions }: { questions: QuizQuestion[] }) {
  const [answers, setAnswers] = useState<(number | null)[]>(() => questions.map(() => null));
  const [checked, setChecked] = useState(false);
  const score = questions.reduce((n, q, i) => n + (answers[i] === q.answer ? 1 : 0), 0);
  return (
    <form onSubmit={e => { e.preventDefault(); setChecked(true); }} className="space-y-5">
      {questions.map((q, qi) => (
        <fieldset key={q.question} className="rounded-2xl border border-sand p-4">
          <legend className="px-1 font-semibold text-navy">{qi + 1}. {q.question}</legend>
          <div className="mt-2 space-y-2">{q.options.map((o, oi) => {
            const chosen = answers[qi] === oi; const right = checked && oi === q.answer; const wrong = checked && chosen && oi !== q.answer;
            return <label key={o} className={`flex cursor-pointer gap-3 rounded-xl border p-3 text-sm ${right ? "border-sage bg-teal-50" : wrong ? "border-rose-300 bg-rose-50" : chosen ? "border-terracotta bg-indigo-50" : "border-sand"}`}>
              <input type="radio" name={`tq${qi}`} checked={chosen} disabled={checked} required onChange={() => setAnswers(a => a.map((x, i) => i === qi ? oi : x))} className="mt-1 accent-[#AE6F58]" />{o}</label>;
          })}</div>
          {checked && <p className="mt-2 text-sm text-ink"><strong>Why:</strong> {q.explanation}</p>}
        </fieldset>
      ))}
      {checked ? <p role="status" className="flex items-center justify-between rounded-2xl bg-navy p-4 text-white"><span className="text-lg font-bold">{score} / {questions.length}</span><button type="button" className="text-sm font-semibold text-peach" onClick={() => { setChecked(false); setAnswers(questions.map(() => null)); }}>Try again</button></p>
        : <button className="btn-primary">Check answers</button>}
    </form>
  );
}
