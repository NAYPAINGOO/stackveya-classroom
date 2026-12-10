"use client";

import { useActionState } from "react";
import { createJournalEntry, type JournalState } from "@/app/journal/actions";

const fields: { name: string; label: string; hint: string; rows: number; max: number }[] = [
  { name: "problem", label: "What problem were you solving?", hint: "e.g. My navigation bar overlaps the logo on phones.", rows: 2, max: 1500 },
  { name: "prompt", label: "What prompt did you provide?", hint: "Paste the prompt, removing any passwords or personal data.", rows: 3, max: 4000 },
  { name: "output_summary", label: "What output did the AI generate?", hint: "Summarise or paste the key part of the answer.", rows: 3, max: 2500 },
  { name: "understanding", label: "What did you understand?", hint: "Explain the answer in your own words.", rows: 2, max: 2000 },
  { name: "modifications", label: "What did you modify?", hint: "What you changed, rejected or rewrote, and why.", rows: 2, max: 2000 },
  { name: "testing", label: "How did you test the result?", hint: "Browser check, unit test, Postman request…", rows: 2, max: 2000 },
  { name: "learning", label: "What did you learn?", hint: "One thing you can now do without AI.", rows: 2, max: 2000 },
];

export function JournalForm({ projects, stages, defaultProject }: { projects: { id: string; name: string }[]; stages: { number: number; shortTitle: string }[]; defaultProject?: string }) {
  const [state, action, pending] = useActionState<JournalState, FormData>(createJournalEntry, {});
  const v = state.values ?? {};
  return (
    <form action={action} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-3">
        <label className="block text-sm font-semibold">Project<select name="project_id" defaultValue={v.project_id ?? defaultProject ?? ""} className="input-field mt-1 w-full"><option value="">Not linked to a project</option>{projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</select></label>
        <label className="block text-sm font-semibold">Stage<select name="stage_number" defaultValue={v.stage_number ?? ""} className="input-field mt-1 w-full"><option value="">Any stage</option>{stages.map(s => <option key={s.number} value={s.number}>{s.number}. {s.shortTitle}</option>)}</select></label>
        <label className="block text-sm font-semibold">Which AI tool did you use?<input name="tool" required maxLength={80} defaultValue={v.tool ?? ""} className="input-field mt-1 w-full" placeholder="ChatGPT, Copilot…" /></label>
      </div>
      {fields.map(f => (
        <label key={f.name} className="block text-sm font-semibold">{f.label}
          <textarea name={f.name} rows={f.rows} required maxLength={f.max} defaultValue={v[f.name] ?? ""} className="input-field mt-1 w-full font-normal" placeholder={f.hint} />
        </label>
      ))}
      {state.error && <p role="alert" className="rounded-xl bg-rose-50 p-3 text-sm text-rose-800">{state.error}</p>}
      <button className="primary-btn" disabled={pending}>{pending ? "Saving…" : "Save journal entry"}</button>
    </form>
  );
}
