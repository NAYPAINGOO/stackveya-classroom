"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { saveOnboarding } from "@/app/onboarding/actions";
import { recommendProject, websiteTypes, type WebsiteType } from "@/lib/project-recommendation";

type Defaults = Partial<Record<"display_name" | "experience_level" | "website_type" | "website_problem" | "target_audience" | "website_features" | "learning_preference" | "available_minutes_per_week", string | number | null>>;

const steps = ["Type", "Problem", "Users", "Features", "You"] as const;

export function OnboardingForm({ defaults }: { defaults: Defaults }) {
  const [state, action, pending] = useActionState(saveOnboarding, {});
  const [step, setStep] = useState(0);
  const [type, setType] = useState<WebsiteType | "">((defaults.website_type as WebsiteType) ?? "");
  const [problem, setProblem] = useState(String(defaults.website_problem ?? ""));
  const [users, setUsers] = useState(String(defaults.target_audience ?? ""));
  const [wants, setWants] = useState(String(defaults.website_features ?? ""));
  const [localError, setLocalError] = useState<string | null>(null);
  const rec = recommendProject(type, problem, users, wants);

  function next() {
    const issue = step === 0 && !type ? "Choose a website type."
      : step === 1 && problem.trim().length < 10 ? "Describe the problem in at least 10 characters."
      : step === 2 && users.trim().length < 2 ? "Say who will use the website."
      : step === 3 && wants.trim().length < 5 ? "Describe what users should be able to do."
      : null;
    if (issue) { setLocalError(issue); return; }
    setLocalError(null); setStep(s => Math.min(s + 1, steps.length - 1));
  }

  return (
    <form action={action} className="grid max-w-5xl gap-6 lg:grid-cols-[1.2fr_1fr]">
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <ol className="mb-6 flex flex-wrap gap-2 text-xs font-bold" aria-label="Onboarding steps">{steps.map((label, i) => <li key={label}><button type="button" onClick={() => i < step && setStep(i)} aria-current={i === step ? "step" : undefined} className={`rounded-full px-3 py-1 ${i === step ? "bg-navy text-white" : i < step ? "bg-teal-100 text-teal-800" : "bg-slate-100 text-slate-500"}`}>{i + 1}. {label}</button></li>)}</ol>
        <input type="hidden" name="website_type" value={type} /><input type="hidden" name="website_problem" value={problem} /><input type="hidden" name="target_audience" value={users} /><input type="hidden" name="website_features" value={wants} />
        {step === 0 && <fieldset><legend className="text-lg font-bold text-navy">What type of website would you like to build?</legend>
          <div className="mt-4 grid gap-2 sm:grid-cols-2">{websiteTypes.map(t => <label key={t.key} className="flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 p-3 text-sm has-[:checked]:border-indigo-500 has-[:checked]:bg-indigo-50"><input type="radio" name="type_choice" value={t.key} checked={type === t.key} onChange={() => setType(t.key)} className="accent-[#AE6F58]" />{t.label}</label>)}</div></fieldset>}
        {step === 1 && <label className="block text-lg font-bold text-navy">What problem should the website solve?<textarea value={problem} onChange={e => setProblem(e.target.value)} rows={4} maxLength={600} className="input-field mt-3 w-full text-sm font-normal" placeholder="e.g. Students waste time emailing lecturers to book consultation slots, and bookings clash." /></label>}
        {step === 2 && <label className="block text-lg font-bold text-navy">Who will use it?<input value={users} onChange={e => setUsers(e.target.value)} maxLength={200} className="input-field mt-3 w-full text-sm font-normal" placeholder="e.g. students, lecturers and a department admin" /></label>}
        {step === 3 && <label className="block text-lg font-bold text-navy">What should users be able to do?<textarea value={wants} onChange={e => setWants(e.target.value)} rows={4} maxLength={1000} className="input-field mt-3 w-full text-sm font-normal" placeholder="e.g. sign in, see free slots, book and cancel, lecturers approve bookings" /></label>}
        {step === 4 && <div className="space-y-4">
          <Field label="What should we call you?" name="display_name" value={defaults.display_name} />
          <Select label="Your experience with websites" name="experience_level" value={defaults.experience_level} options={[["beginner", "I am brand new"], ["some_experience", "I have tried a few things"], ["intermediate", "I have built simple sites"]]} />
          <Select label="How do you like learning?" name="learning_preference" value={defaults.learning_preference} options={[["hands_on", "Hands-on exercises"], ["reading", "Short explanations"], ["mixed", "A mix of both"]]} />
          <div><label htmlFor="minutes" className="mb-2 block text-sm font-semibold">Time available per week (minutes)</label><input id="minutes" type="number" name="available_minutes_per_week" min="15" max="10080" required defaultValue={defaults.available_minutes_per_week ?? 120} className="input-field w-full" /></div>
        </div>}
        {(localError || state.error) && <p role="alert" className="mt-4 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{localError ?? state.error}</p>}
        <div className="mt-6 flex flex-wrap gap-3">
          {step > 0 && <button type="button" onClick={() => setStep(s => s - 1)} className="btn-tertiary">Back</button>}
          {step < steps.length - 1 ? <button type="button" onClick={next} className="primary-btn">Continue</button> : <button disabled={pending} className="primary-btn">{pending ? "Saving…" : "Save my answers"}</button>}
        </div>
        <p className="mt-3 text-xs text-slate-500">You can change these answers at any time from Preferences.</p>
      </div>
      <aside aria-live="polite" className="h-fit rounded-3xl bg-navy p-6 text-white">
        <p className="text-xs font-bold uppercase tracking-widest text-peach">Suggested starting point</p>
        {type ? <>
          <p className="mt-2 text-sm text-white/80">Based on your answers so far. This is a starting point to discuss with your team and lecturer, not an automatic architecture decision.</p>
          <ul className="mt-4 grid grid-cols-2 gap-2 text-sm">{([["Frontend", rec.frontend], ["Backend", rec.backend], ["Database", rec.database], ["Sign-in / roles", rec.auth]] as const).map(([k, v]) => <li key={k} className={`rounded-xl px-3 py-2 ${v ? "bg-white/15 font-semibold" : "bg-white/5 text-white/60"}`}>{v ? "✓" : "–"} {k}</li>)}</ul>
          <p className="mt-4 text-sm text-white/85">{rec.explanation}</p>
          {rec.features.length > 0 && <><p className="mt-4 text-sm font-bold">Likely features</p><ul className="mt-1 space-y-1 text-sm text-white/85">{rec.features.map(f => <li key={f}>• {f}</li>)}</ul></>}
          {rec.project && <Link href={`/pbl-projects/${rec.project}`} target="_blank" rel="noopener noreferrer" className="mt-4 inline-block text-sm font-semibold text-peach underline">See a similar PBL project brief<span className="sr-only"> (opens in a new tab)</span></Link>}
        </> : <p className="mt-2 text-sm text-white/80">Choose a website type to see a suggestion.</p>}
      </aside>
    </form>
  );
}

function Field({ name, label, value }: { name: string; label: string; value?: string | number | null }) {
  return <div><label htmlFor={name} className="mb-2 block text-sm font-semibold">{label}</label><input className="input-field w-full" name={name} id={name} required maxLength={80} defaultValue={value ?? ""} /></div>;
}
function Select({ name, label, value, options }: { name: string; label: string; value?: string | number | null; options: [string, string][] }) {
  return <div><label htmlFor={name} className="mb-2 block text-sm font-semibold">{label}</label><select className="input-field w-full" id={name} name={name} defaultValue={value ?? options[0][0]}>{options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></div>;
}
