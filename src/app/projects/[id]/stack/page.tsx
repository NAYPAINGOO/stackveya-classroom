import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { WorkspaceShell } from "@/components/workspace-shell";
import { defaultChoices, isAlternative, layerOptions, stackLayers } from "@/content/stack";
import { getTool } from "@/content/tools";
import { saveStack } from "@/app/projects/[id]/stack/actions";

const statusText: Record<string, string> = { draft: "Draft (not yet submitted)", submitted: "Submitted — waiting for lecturer review", approved: "Approved by your lecturer", changes_requested: "Changes requested by your lecturer" };
const nameOf = (value: string) => value.split("+").map(s => getTool(s)?.name ?? s).join(" + ");

export default async function StackPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ message?: string; error?: string }> }) {
  const { id } = await params; const qs = await searchParams;
  const { supabase, user } = await requireUser();
  const { data: project } = await supabase.from("projects").select("id,name").eq("id", id).eq("user_id", user.id).maybeSingle();
  if (!project) notFound();
  const { data: stack, error } = await supabase.from("project_stacks").select("choices,reasons,status,lecturer_comment,reviewed_at").eq("project_id", id).maybeSingle();
  const choices: Record<string, string> = { ...defaultChoices(), ...((stack?.choices as Record<string, string>) ?? {}) };
  const reasons = (stack?.reasons as Record<string, string>) ?? {};

  return (
    <WorkspaceShell title={`${project.name}: technology stack`} subtitle="Keep the course's recommended stack, or choose an alternative your lecturer approves. Use the same stack for the whole project.">
      <Link href={`/projects/${id}/workspace`} className="mb-6 inline-block text-sm font-semibold text-indigo-700">← PBL Workspace</Link>
      {qs.message && <p role="status" className="mb-5 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-800">{qs.message}</p>}
      {qs.error && <p role="alert" className="mb-5 rounded-xl bg-rose-50 p-4 text-sm text-rose-800">{qs.error}</p>}
      {error && <p role="alert" className="mb-5 rounded-xl bg-amber-50 p-4 text-sm text-amber-900">Stack decisions need migration 0006.</p>}
      <div className="mb-6 rounded-3xl bg-navy p-6 text-white">
        <p className="text-xs font-bold uppercase tracking-widest text-peach">Status</p>
        <p className="mt-1 text-lg font-bold">{stack ? statusText[stack.status] : "Not saved yet — the recommended default is pre-selected"}</p>
        {stack?.lecturer_comment && <p className="mt-2 text-sm text-white/85">Lecturer: {stack.lecturer_comment}</p>}
        <p className="mt-3 text-sm text-white/75">StackVeya records this decision. You build and run the real application in VS Code with these tools; see the <Link href="/getting-started" className="font-semibold text-peach underline">setup guide</Link>.</p>
      </div>
      <form action={saveStack} className="space-y-4">
        <input type="hidden" name="project_id" value={id} />
        {stackLayers.map(layer => {
          const { row, options } = layerOptions(layer.area);
          return (
            <fieldset key={layer.key} className="sv-card p-5">
              <legend className="sr-only">{layer.label}</legend>
              <div className="flex flex-wrap items-baseline justify-between gap-2"><h2 className="text-lg font-bold">{layer.label}</h2><Link href={`/tools/selection`} className="text-xs font-semibold text-indigo-700">Compare in the Tool Selection Guide</Link></div>
              <div className="mt-3 flex flex-wrap gap-2">
                {options.map((value, i) => (
                  <label key={value} className="flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm has-[:checked]:border-indigo-500 has-[:checked]:bg-indigo-50">
                    <input type="radio" name={`choice_${layer.key}`} value={value} defaultChecked={choices[layer.key] === value} className="accent-[#AE6F58]" />
                    {nameOf(value)} {i === 0 && <span className="rounded-full bg-terracotta-dark px-2 text-[10px] font-bold uppercase text-white">Recommended</span>}
                  </label>
                ))}
              </div>
              <p className="mt-3 text-xs leading-5 text-slate-600"><strong>Why the default:</strong> {row.primaryReason} <strong>Trade-off:</strong> {row.difference}</p>
              <details className="mt-2 text-xs text-slate-600" open={isAlternative(layer.key, choices[layer.key]) || undefined}>
                <summary className="cursor-pointer font-semibold">When to choose an alternative</summary>
                <ul className="mt-1 space-y-1">{row.alternatives.map(a => <li key={a.tool}><strong>{getTool(a.tool)?.name}:</strong> {a.chooseWhen}</li>)}</ul>
              </details>
              <label className="mt-3 block text-sm font-semibold">Reason <span className="font-normal text-slate-500">(required if you choose an alternative)</span>
                <input name={`reason_${layer.key}`} maxLength={500} defaultValue={reasons[layer.key] ?? ""} className="input-field mt-1 w-full text-sm" placeholder="e.g. Our team already knows Python and the lecturer agreed" /></label>
            </fieldset>
          );
        })}
        <div className="flex flex-wrap gap-3">
          <button name="intent" value="draft" className="btn-tertiary">Save draft</button>
          <button name="intent" value="submit" className="primary-btn">Submit for lecturer review</button>
        </div>
        <p className="text-xs text-slate-500">Changing a submitted or approved stack returns it to draft or submitted, so your lecturer sees the change.</p>
      </form>
    </WorkspaceShell>
  );
}
