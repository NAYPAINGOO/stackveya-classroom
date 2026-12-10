"use client";

import { useActionState, useState } from "react";
import { reviewPrompt } from "@/app/projects/[id]/prompt/actions";
import { promptExamples, type PromptRubric } from "@/lib/prompt-coach";

export type ReviewRecord = { version: number; prompt_text: string; feedback: string; improved_prompt: string; source: string; rubric: PromptRubric; created_at: string };

export function PromptWorkbench({ projectId, aiEnabled, history, notice }: {
  projectId: string; aiEnabled: boolean; history: ReviewRecord[]; notice?: string;
}) {
  const [draft, setDraft] = useState(history[0]?.prompt_text ?? "");
  const [state, action, pending] = useActionState(reviewPrompt, {});
  const latest = history[0];
  return <div className="grid gap-6 2xl:grid-cols-[minmax(0,1fr)_400px]">
    <div className="space-y-6">
      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-2"><h2 className="text-xl font-bold">Write a better AI prompt</h2><span className={`rounded-full px-3 py-1 text-xs font-bold ${aiEnabled ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-800"}`}>{aiEnabled ? "AI available" : "Rule-based coach available"}</span></div>
        <p className="mt-3 text-sm leading-6 text-slate-600">Describe what the AI should build. The five-category score comes from transparent rules, not an AI-generated or scientifically calibrated rating.</p>
        {notice && <p role="status" className="mt-4 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800">{notice}</p>}
        <form action={action} className="mt-6 space-y-4"><input type="hidden" name="project_id" value={projectId}/><label htmlFor="prompt" className="block text-sm font-semibold">Your prompt</label><textarea id="prompt" name="prompt" required minLength={15} maxLength={5000} rows={13} value={draft} onChange={event => setDraft(event.target.value)} placeholder="Act as a front-end mentor. Create a responsive..." className="input-field w-full font-mono text-sm leading-6"/><p className="text-right text-xs text-slate-500">{draft.length}/5000 characters</p>
          {state.error && <p role="alert" className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{state.error}</p>}
          <div className="flex flex-wrap gap-3"><button name="mode" value="rules" disabled={pending} className="primary-btn">{pending ? "Reviewing…" : "Evaluate with transparent rules"}</button><button name="mode" value="ai" disabled={pending || !aiEnabled} className="rounded-xl border border-indigo-200 bg-indigo-50 px-5 py-3 font-semibold text-indigo-700 enabled:hover:bg-indigo-100 disabled:cursor-not-allowed disabled:opacity-50">Ask AI to improve it</button></div>
          {!aiEnabled && <p className="text-xs text-slate-500">AI improvement becomes available when a server-side API key is configured. Rule-based feedback and saving work without that key.</p>}
        </form>
      </section>
      <section className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8"><h2 className="text-xl font-bold">Prompt examples</h2><p className="mt-2 text-sm text-slate-600">Select an example, then adapt it to your project.</p><div className="mt-5 flex flex-wrap gap-2">{promptExamples.map(ex => <button key={ex.title} onClick={() => setDraft(ex.text)} className="rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-indigo-700 hover:bg-indigo-50">{ex.title}</button>)}</div></section>
      {latest && <section className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8"><div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-xl font-bold">Before and after</h2><span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700">Saved v{latest.version} · {latest.source === "ai" ? "AI guidance" : "Deterministic guidance"}</span></div><p className="mt-4 whitespace-pre-line text-sm leading-6 text-slate-700">{latest.feedback}</p><div className="mt-5 grid gap-4 lg:grid-cols-2"><div><h3 className="mb-2 text-sm font-semibold">Before</h3><div className="h-72 overflow-auto whitespace-pre-wrap break-words rounded-xl bg-slate-50 p-4 font-mono text-xs leading-6">{latest.prompt_text}</div></div><div><h3 className="mb-2 text-sm font-semibold">Improved draft (editable)</h3><textarea className="input-field h-72 w-full font-mono text-xs leading-6" value={draft === latest.prompt_text ? latest.improved_prompt : draft} onChange={e => setDraft(e.target.value)} aria-label="Improved prompt editable draft"/></div></div><button className="mt-4 text-sm font-semibold text-indigo-700 hover:underline" onClick={() => setDraft(latest.improved_prompt)}>Use improved version as next draft ↗</button></section>}
    </div>
    <aside className="space-y-6">
      {latest ? <section className="rounded-3xl border border-slate-200 bg-white p-6"><h2 className="text-lg font-bold">Prompt quality rubric</h2><div className="mt-3 flex items-baseline gap-2"><span className="text-4xl font-bold text-indigo-700">{latest.rubric.total}</span><span className="text-slate-500">/ {latest.rubric.max} teaching signals</span></div><p className="mt-2 text-xs text-slate-500">Simple keyword and structure checks; not a validated quality score.</p><div className="mt-6 space-y-4">{latest.rubric.dimensions.map(d => <div key={d.name}><div className="flex justify-between text-sm"><span className="font-semibold">{d.name}</span><span>{d.score}/4</span></div><div className="mt-2 h-2 rounded-full bg-slate-100"><div className="h-full rounded-full bg-indigo-500" style={{ width: `${d.score * 25}%` }}/></div>{d.score < 4 && <p className="mt-2 text-xs leading-5 text-slate-500">{d.nextStep}</p>}</div>)}</div></section> : <section className="rounded-3xl border border-slate-200 bg-white p-6"><h2 className="font-semibold">Your first review</h2><p className="mt-3 text-sm leading-6 text-slate-600">Evaluate a draft to see the score breakdown, an improved version and saved review history.</p></section>}
      <section className="rounded-3xl border border-slate-200 bg-white p-6"><h2 className="font-bold">Review history</h2>{history.length ? <ul className="mt-4 space-y-3">{history.map(row => <li key={row.version}><details className="rounded-xl border border-slate-100 p-3"><summary className="cursor-pointer text-sm font-semibold">Version {row.version} · {row.rubric.total}/20 · {row.source}</summary><p className="mt-3 whitespace-pre-line text-xs leading-5 text-slate-600">{row.feedback}</p><button className="mt-2 text-xs font-semibold text-indigo-700" onClick={() => setDraft(row.improved_prompt)}>Edit this version ↗</button></details></li>)}</ul> : <p className="mt-3 text-sm text-slate-500">No reviews yet.</p>}</section>
    </aside>
  </div>;
}
