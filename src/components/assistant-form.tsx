"use client";

import Link from "next/link";
import { useActionState } from "react";
import { AlertTriangle, CheckCircle2, HelpCircle, Lightbulb, Sparkles } from "lucide-react";
import { askAssistant, type AssistantState } from "@/app/assistant/actions";
import { assistantModes } from "@/lib/assistant-modes";

export function AssistantForm({ projects, aiAvailable }: { projects: { id: string; name: string }[]; aiAvailable: boolean }) {
  const [state, action, pending] = useActionState<AssistantState, FormData>(askAssistant, {});
  const v = state.values ?? {};
  const a = state.answer;
  return (
    <div className="grid gap-8 xl:grid-cols-[1fr_1.1fr]">
      <form action={action} className="sv-card h-fit space-y-4 p-6 sm:p-7">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm font-semibold">Project<select name="project_id" required defaultValue={v.project_id ?? projects[0]?.id} className="input-field mt-1 w-full">{projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</select></label>
          <label className="block text-sm font-semibold">I need help to…<select name="mode" defaultValue={v.mode ?? "term"} className="input-field mt-1 w-full">{assistantModes.map(m => <option key={m.key} value={m.key}>{m.label}</option>)}</select></label>
        </div>
        <label className="block text-sm font-semibold">Your question<textarea name="question" required rows={3} maxLength={4000} defaultValue={v.question ?? ""} className="input-field mt-1 w-full font-normal" placeholder="e.g. What is a foreign key and why does my bookings table need one?" /></label>
        <label className="block text-sm font-semibold">What have you already tried? <span className="font-normal text-slate-500">(required)</span><textarea name="attempted" required rows={3} maxLength={2000} defaultValue={v.attempted ?? ""} className="input-field mt-1 w-full font-normal" placeholder="e.g. I read the Stage 5 page and added student_id, but I am not sure how it links to students." /></label>
        <label className="block text-sm font-semibold">Code or error message <span className="font-normal text-slate-500">(optional, remove any secrets)</span><textarea name="code" rows={5} maxLength={6000} defaultValue={v.code ?? ""} className="input-field mt-1 w-full font-mono text-xs" spellCheck={false} /></label>
        <fieldset><legend className="text-sm font-semibold">How much help?</legend>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            <label className="flex cursor-pointer gap-2 rounded-xl border border-slate-200 p-3 text-sm has-[:checked]:border-indigo-500 has-[:checked]:bg-indigo-50"><input type="radio" name="depth" value="hints" defaultChecked={(v.depth ?? "hints") === "hints"} className="mt-1 accent-[#AE6F58]" /><span><strong>Hints first</strong><br /><span className="text-slate-600">Guiding hints and questions</span></span></label>
            <label className="flex cursor-pointer gap-2 rounded-xl border border-slate-200 p-3 text-sm has-[:checked]:border-indigo-500 has-[:checked]:bg-indigo-50"><input type="radio" name="depth" value="explain" defaultChecked={v.depth === "explain"} className="mt-1 accent-[#AE6F58]" /><span><strong>Explain it</strong><br /><span className="text-slate-600">After you have tried the hints</span></span></label>
          </div>
        </fieldset>
        <fieldset><legend className="text-sm font-semibold">Answer source</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm has-[:checked]:border-indigo-500 has-[:checked]:bg-indigo-50"><input type="radio" name="source" value="guide" defaultChecked={(v.source ?? "guide") === "guide"} className="accent-[#AE6F58]" />Built-in study guide (free, instant)</label>
            <label className={`flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm has-[:checked]:border-indigo-500 has-[:checked]:bg-indigo-50 ${aiAvailable ? "cursor-pointer" : "cursor-not-allowed opacity-50"}`}><input type="radio" name="source" value="ai" disabled={!aiAvailable} defaultChecked={v.source === "ai"} className="accent-[#AE6F58]" />AI tutor {aiAvailable ? "(uses your daily allowance)" : "(not configured)"}</label>
          </div>
        </fieldset>
        {state.error && <p role="alert" className="rounded-xl bg-rose-50 p-3 text-sm text-rose-800">{state.error}</p>}
        <button className="primary-btn" disabled={pending}><Sparkles size={17} />{pending ? "Thinking…" : "Ask the assistant"}</button>
      </form>

      <section aria-live="polite" className="min-w-0">
        {!a ? (
          <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-8">
            <h2 className="text-lg font-bold">How the assistant helps you learn</h2>
            <ul className="mt-4 space-y-3 text-sm leading-6 text-slate-700">
              {["It asks what you tried, and starts from there.", "It gives hints and guiding questions before full explanations.", "It explains reasoning and suggests how to test the idea yourself.", "It warns you that answers can be wrong and never claims code is tested.", "Record useful help in your AI Usage Journal."].map(t => <li key={t} className="flex gap-2"><CheckCircle2 size={17} className="mt-0.5 shrink-0 text-sage" />{t}</li>)}
            </ul>
          </div>
        ) : (
          <div className="space-y-4">
            {state.notice && <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-900">{state.notice}</p>}
            <div className="sv-card p-6">
              <p className="text-xs font-bold uppercase tracking-wide text-slate-500">{state.source === "ai" ? "AI tutor" : "Built-in study guide"}</p>
              <h2 className="mt-1 text-lg font-bold">{a.summary}</h2>
            </div>
            <div className="sv-card p-6"><h3 className="flex items-center gap-2 font-bold"><Lightbulb size={18} className="text-terracotta" />Hints</h3><ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-6 text-slate-700">{a.hints.map(h => <li key={h}>{h}</li>)}</ol></div>
            {a.guiding_questions.length > 0 && <div className="sv-card p-6"><h3 className="flex items-center gap-2 font-bold"><HelpCircle size={18} className="text-sage" />Questions to think about</h3><ul className="mt-3 space-y-2 text-sm leading-6 text-slate-700">{a.guiding_questions.map(q => <li key={q}>• {q}</li>)}</ul></div>}
            {a.explanation && <div className="sv-card p-6"><h3 className="font-bold">Explanation</h3><p className="mt-3 whitespace-pre-line text-sm leading-7 text-slate-700">{a.explanation}</p></div>}
            {a.example && <div className="sv-card p-6"><h3 className="font-bold">Example</h3><pre className="mt-3 max-h-96 overflow-auto whitespace-pre-wrap rounded-xl bg-navy p-4 text-xs leading-6 text-white">{a.example}</pre></div>}
            <div className="sv-card p-6"><h3 className="flex items-center gap-2 font-bold"><CheckCircle2 size={18} className="text-sage" />Check it yourself</h3><ul className="mt-3 space-y-2 text-sm leading-6 text-slate-700">{a.verify_steps.map(s => <li key={s}>• {s}</li>)}</ul></div>
            <p className="flex gap-2 rounded-2xl bg-indigo-50 p-4 text-sm leading-6 text-indigo-900"><AlertTriangle size={18} className="mt-0.5 shrink-0" />{a.caution}</p>
            <Link href={`/journal?project=${v.project_id ?? ""}`} className="inline-block text-sm font-semibold text-indigo-700">Record this in your AI Usage Journal →</Link>
          </div>
        )}
      </section>
    </div>
  );
}
