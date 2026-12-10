"use client";

import { useActionState } from "react";
import { generateWebsite } from "@/app/projects/[id]/lab/actions";

export type SiteTemplate = { id: string; title: string; description: string };

export function WebsiteGenerator({ projectId, hasFiles, aiEnabled, templates }: {
  projectId: string; hasFiles: boolean; aiEnabled: boolean; templates: SiteTemplate[];
}) {
  const [state, action, pending] = useActionState(generateWebsite, {});
  return <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"><div className="flex flex-wrap items-center justify-between gap-2"><div><p className="text-xs font-bold uppercase tracking-widest text-indigo-700">Step 1 · Generate</p><h2 className="mt-2 text-xl font-bold">Choose a starting point</h2></div><span className="rounded-full bg-teal-50 px-3 py-1 text-xs font-bold text-teal-700">HTML + CSS only</span></div>
    <p className="mt-3 text-sm leading-6 text-slate-600">Create a genuine static website from your latest saved brief. You can edit its files, safely preview the layout and download them afterward.</p>
    <form action={action} className="mt-5 grid gap-4 sm:grid-cols-2"><input type="hidden" name="project_id" value={projectId}/>
      <div><label htmlFor="mode" className="mb-2 block text-sm font-semibold">Generation method</label><select id="mode" name="mode" defaultValue="template" className="input-field w-full"><option value="template">Deterministic starter (no AI)</option>{aiEnabled && <option value="ai">OpenAI-generated website</option>}</select></div>
      <div><label htmlFor="style" className="mb-2 block text-sm font-semibold">Visual direction</label><select id="style" name="style" defaultValue="indigo" className="input-field w-full"><option value="indigo">Indigo · Modern</option><option value="teal">Teal · Calm</option><option value="coral">Coral · Warm</option></select></div>
      <div className="sm:col-span-2"><label htmlFor="template_id" className="mb-2 block text-sm font-semibold">Curated template (optional, deterministic mode)</label><select id="template_id" name="template_id" className="input-field w-full"><option value="">Personalize a new site from my brief</option>{templates.map(item => <option key={item.id} value={item.id}>{item.title} — {item.description}</option>)}</select></div>
      {hasFiles && <label className="sm:col-span-2 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900"><input name="replace" type="checkbox" className="mt-1"/>I understand that regeneration will replace the current files. Previous versions remain available for restoration.</label>}
      {state.error && <p className="sm:col-span-2 rounded-xl bg-rose-50 p-3 text-sm text-rose-700" role="alert">{state.error}</p>}
      <button disabled={pending} className="primary-btn justify-self-start sm:col-span-2">{pending ? "Generating and saving…" : hasFiles ? "Regenerate website" : "Generate my website"}</button>
      {!aiEnabled && <p className="text-xs leading-5 text-slate-500 sm:col-span-2">AI generation is disabled until an OpenAI API key is configured on the server. The starter generator is a real offline algorithm, not simulated AI output.</p>}
    </form>
  </section>;
}
