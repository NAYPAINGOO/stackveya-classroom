"use client";

import { useActionState, useMemo, useState } from "react";
import { createProject, saveBriefRevision } from "@/app/projects/actions";
import { websiteTypes, normalizeWebsiteType, type WebsiteType } from "@/content/website-types";
import { recommendProject } from "@/lib/project-recommendation";

type YesNo = "yes" | "no" | "unsure";
export type ProjectFormDefaults = Partial<{
  name: string; website_type: string; problem: string; audience: string; goals: string; pages: string; features: string;
  needs_accounts: YesNo; needs_data_storage: YesNo; user_roles: string; visual_preference: string;
  experience_level: "beginner" | "some_experience" | "intermediate"; available_minutes_per_week: number;
}>;

export function ProjectForm({ projectId, defaults }: { projectId?: string; defaults?: ProjectFormDefaults }) {
  const [state, action, pending] = useActionState(projectId ? saveBriefRevision : createProject, {});
  const [type, setType] = useState<WebsiteType>(normalizeWebsiteType(defaults?.website_type ?? "portfolio"));
  const [problem, setProblem] = useState(defaults?.problem ?? "");
  const [roles, setRoles] = useState(defaults?.user_roles ?? "");
  const [features, setFeatures] = useState(defaults?.features ?? "");
  const [accounts, setAccounts] = useState<YesNo>(defaults?.needs_accounts ?? "unsure");
  const [storage, setStorage] = useState<YesNo>(defaults?.needs_data_storage ?? "unsure");
  const suggestion = useMemo(() => recommendProject(type, problem, roles, features), [type, problem, roles, features]);
  const legacy = defaults?.website_type && defaults.website_type !== type ? defaults.website_type : null;

  function addSuggestedFeatures() {
    const existing = features.split(/[,\n]/).map(f => f.trim()).filter(Boolean);
    const merged = [...existing, ...suggestion.features.filter(f => !existing.some(e => e.toLowerCase() === f.toLowerCase()))];
    setFeatures(merged.join(", ").slice(0, 1000));
  }

  return <form action={action} className="max-w-5xl rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-9">
    {projectId && <input type="hidden" name="project_id" value={projectId}/>}
    <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
      <div className="grid gap-6 sm:grid-cols-2">
        <Field name="name" label="Project name" placeholder="Campus Clinic Booking" value={defaults?.name} required/>
        <div>
          <label htmlFor="website_type" className="mb-2 block text-sm font-semibold">Website type</label>
          <select id="website_type" name="website_type" value={type} onChange={e => setType(e.target.value as WebsiteType)} className="input-field w-full">
            {websiteTypes.map(t => <option key={t.key} value={t.key}>{t.label}</option>)}
          </select>
          <p className="mt-1 text-xs text-slate-500">{websiteTypes.find(t => t.key === type)?.hint}</p>
          {legacy && <p className="mt-1 text-xs text-amber-800">This project was saved as “{legacy}”. Saving will store it as “{websiteTypes.find(t => t.key === type)?.label}”.</p>}
        </div>
        <div className="sm:col-span-2"><label className="mb-2 block text-sm font-semibold" htmlFor="problem">What problem does the website solve?</label><textarea id="problem" name="problem" required minLength={10} maxLength={600} rows={3} value={problem} onChange={e => setProblem(e.target.value)} placeholder="Students queue at the clinic because there is no way to book a time slot online." className="input-field w-full"/></div>
        <Field name="audience" label="Who will use it?" placeholder="Students and clinic staff" value={defaults?.audience} required/>
        <div><label htmlFor="user_roles" className="mb-2 block text-sm font-semibold">User roles (comma-separated, optional)</label><input id="user_roles" name="user_roles" maxLength={300} value={roles} onChange={e => setRoles(e.target.value)} placeholder="Student, staff, admin" className="input-field w-full"/></div>
        <Area name="goals" label="What should the website achieve?" placeholder="Students can book, cancel and see their appointments; staff can manage slots." value={defaults?.goals} required/>
        <Area name="pages" label="Main pages (comma-separated)" placeholder="Home, Sign in, Book appointment, My bookings, Staff dashboard" value={defaults?.pages} required max={500}/>
        <div className="sm:col-span-2"><label className="mb-2 block text-sm font-semibold" htmlFor="features">Main features (comma-separated, optional)</label><textarea id="features" name="features" rows={3} maxLength={1000} value={features} onChange={e => setFeatures(e.target.value)} placeholder="Book a slot, cancel a booking, staff view of today's appointments" className="input-field w-full"/></div>
        <YesNoField name="needs_accounts" label="Do users need accounts / sign-in?" value={accounts} onChange={setAccounts}/>
        <YesNoField name="needs_data_storage" label="Does the website need to save data?" value={storage} onChange={setStorage}/>
        <div><label htmlFor="experience_level" className="mb-2 block text-sm font-semibold">Your current experience</label><select id="experience_level" name="experience_level" className="input-field w-full" defaultValue={defaults?.experience_level ?? "beginner"}><option value="beginner">New to websites</option><option value="some_experience">Some experience</option><option value="intermediate">Intermediate</option></select></div>
        <div><label htmlFor="available_minutes_per_week" className="mb-2 block text-sm font-semibold">Time budget (minutes/week)</label><input id="available_minutes_per_week" type="number" name="available_minutes_per_week" min="15" max="10080" required defaultValue={defaults?.available_minutes_per_week ?? 120} className="input-field w-full"/></div>
        <Area name="visual_preference" label="Visual direction (optional)" placeholder="Calm, clear, accessible; warm neutrals" value={defaults?.visual_preference} max={300}/>
      </div>

      <aside aria-labelledby="suggestion-heading" className="h-fit rounded-2xl border border-[#E4DCD4] bg-[#F6EEE8] p-5 text-sm">
        <h2 id="suggestion-heading" className="font-bold text-navy">Suggestion (not applied)</h2>
        <p className="mt-2 text-xs leading-5 text-slate-600">Rule-based hints from your answers. Nothing here is saved unless you copy it into the form. You choose your stack later on the Stack page.</p>
        <ul className="mt-3 space-y-1 text-xs">
          <li>Backend: <strong>{suggestion.backend ? "likely needed" : "probably not needed yet"}</strong></li>
          <li>Database: <strong>{suggestion.database ? "likely needed" : "probably not needed yet"}</strong>{storage !== "unsure" && <> · you said <strong>{storage}</strong></>}</li>
          <li>Sign-in: <strong>{suggestion.auth ? "likely needed" : "probably not needed"}</strong>{accounts !== "unsure" && <> · you said <strong>{accounts}</strong></>}</li>
        </ul>
        {suggestion.features.length > 0 && <>
          <p className="mt-3 text-xs font-semibold">Possible features</p>
          <ul className="mt-1 list-disc space-y-0.5 pl-4 text-xs">{suggestion.features.map(f => <li key={f}>{f}</li>)}</ul>
          <button type="button" onClick={addSuggestedFeatures} className="mt-3 rounded-lg border border-terracotta-dark px-3 py-1.5 text-xs font-semibold text-terracotta-dark hover:bg-white">Copy into features (editable)</button>
        </>}
        <p className="mt-3 text-xs leading-5 text-slate-600">{suggestion.explanation}</p>
      </aside>
    </div>

    <div className="mt-7 rounded-2xl bg-indigo-50 p-4 text-sm leading-6 text-indigo-900">
      <strong>What happens next:</strong> {projectId ? "a new brief version is saved; earlier versions, milestones and evidence are kept." : <>StackVeya saves your brief and opens your <strong>PBL Workspace</strong> with all 19 project milestones (the graded work). The 10-stage Learning Path stays your study guide, and a short optional HTML/CSS practice roadmap is also created — it is not counted in milestone progress.</>}
    </div>
    {state.error && <p role="alert" className="mt-5 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{state.error}</p>}
    <button disabled={pending} className="primary-btn mt-6">{pending ? "Saving…" : projectId ? "Save a new brief version" : "Create project and open PBL Workspace"}</button>
  </form>;
}

function Field({ name, label, placeholder, value, required }: { name: string; label: string; placeholder: string; value?: string; required?: boolean }) {
  return <div><label className="mb-2 block text-sm font-semibold" htmlFor={name}>{label}</label><input id={name} name={name} required={required} defaultValue={value ?? ""} maxLength={name === "name" ? 100 : 200} className="input-field w-full" placeholder={placeholder}/></div>;
}
function Area({ name, label, placeholder, value, required, max }: { name: string; label: string; placeholder: string; value?: string; required?: boolean; max?: number }) {
  return <div className="sm:col-span-2"><label className="mb-2 block text-sm font-semibold" htmlFor={name}>{label}</label><textarea id={name} name={name} required={required} rows={3} maxLength={max ?? (name === "goals" ? 1500 : 1000)} defaultValue={value ?? ""} placeholder={placeholder} className="input-field w-full"/></div>;
}
function YesNoField({ name, label, value, onChange }: { name: string; label: string; value: YesNo; onChange: (v: YesNo) => void }) {
  return <fieldset><legend className="mb-2 block text-sm font-semibold">{label}</legend><div className="flex gap-2">
    {(["yes", "no", "unsure"] as const).map(v => <label key={v} className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-sm has-[:checked]:border-indigo-500 has-[:checked]:bg-indigo-50"><input type="radio" name={name} value={v} checked={value === v} onChange={() => onChange(v)} className="accent-[#AE6F58]"/>{v === "unsure" ? "Not sure" : v === "yes" ? "Yes" : "No"}</label>)}
  </div></fieldset>;
}
