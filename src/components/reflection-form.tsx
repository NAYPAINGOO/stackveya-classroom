"use client";

import { useActionState } from "react";
import { savePortfolioReflection } from "@/app/projects/[id]/launch/actions";
import type { Reflection } from "@/lib/portfolio";

const fields: { name: keyof Reflection; label: string; help: string; maxLength: number }[] = [
  { name: "problem", label: "What problem did you identify?", help: "Describe the real situation or need, without inventing user research.", maxLength: 1800 },
  { name: "audience", label: "Who is this for?", help: "Identify the intended users and what they need.", maxLength: 1000 },
  { name: "solution", label: "What did you build?", help: "Explain the actual features, pages and technical choices you made.", maxLength: 1800 },
  { name: "challenges", label: "What challenges did you resolve?", help: "Describe a genuine challenge, your decision and its trade-off.", maxLength: 1800 },
  { name: "lessons", label: "What did you learn?", help: "Connect what you learned to a concrete part of the project.", maxLength: 1800 },
  { name: "next_steps", label: "What will you improve next?", help: "Name a realistic next change, test or iteration.", maxLength: 1200 },
];

export function ReflectionForm({ projectId, initial, editable }: { projectId: string; initial: Partial<Reflection>; editable: boolean }) {
  const [state, action, pending] = useActionState(savePortfolioReflection, {});
  return <form action={action} className="space-y-5 rounded-3xl border border-slate-200 bg-white p-5 sm:p-7">
    <input type="hidden" name="project_id" value={projectId}/>
    <h2 className="text-xl font-bold">Document your engineering story</h2><p className="text-sm leading-6 text-slate-600">Use your own words. The exported case study will reflect these entries exactly; StackVeya never invents results or metrics.</p>
    {fields.map(field => <div key={field.name}><label className="block text-sm font-semibold" htmlFor={field.name}>{field.label}</label><p className="mt-1 text-xs text-slate-500">{field.help}</p><textarea required disabled={!editable} id={field.name} name={field.name} rows={4} minLength={field.name === "audience" || field.name === "next_steps" ? 10 : 20} maxLength={field.maxLength} defaultValue={initial[field.name] ?? ""} className="input-field mt-2 w-full"/></div>)}
    {state.error && <p role="alert" className="rounded-xl bg-rose-50 p-4 text-sm text-rose-700">{state.error}</p>}
    <button className="primary-btn disabled:opacity-50" disabled={pending || !editable}>{pending ? "Saving reflection…" : "Save and update case study"}</button>
  </form>;
}
