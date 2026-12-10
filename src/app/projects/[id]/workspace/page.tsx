import Link from "next/link";
import { notFound } from "next/navigation";
import { BookMarked, CheckCircle2, CircleDashed, ExternalLink, GitBranch, Globe, MessageSquare, PlayCircle } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { WorkspaceShell } from "@/components/workspace-shell";
import { pblMilestones } from "@/content/practices";
import { stages } from "@/content/stages";
import { getTool } from "@/content/tools";
import { playgroundLinksForMilestone } from "@/content/tool-integrations";
import { RichText } from "@/components/site/rich-text";
import { EvidenceUploader } from "@/components/evidence-uploader";
import type { EvidenceFile } from "@/app/evidence/actions";
import { evidenceToLines, milestoneProgress } from "@/lib/pbl";
import { saveMilestone, saveRepositoryUrl } from "@/app/projects/[id]/workspace/actions";

type Milestone = { milestone_key: string; status: string; notes: string; evidence_links: { label: string; url: string; provider?: string; added_at?: string }[]; updated_at: string };
const FIGMA_MILESTONES = ["flows", "wireframes"];
const statusLabel: Record<string, string> = { not_started: "Not started", in_progress: "In progress", completed: "Completed" };

export default async function PblWorkspacePage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ message?: string; error?: string; created?: string }> }) {
  const { id } = await params;
  const notice = await searchParams;
  const { supabase, user } = await requireUser();
  const { data: project } = await supabase.from("projects").select("id,name,website_type,status,repository_url").eq("id", id).eq("user_id", user.id).maybeSingle();
  if (!project) notFound();
  const [{ data: rows, error }, { data: deployment }, { data: feedback }, { count: journalCount }, { data: files }, { data: dueRows }, { data: stack }] = await Promise.all([
    supabase.from("pbl_milestones").select("milestone_key,status,notes,evidence_links,updated_at").eq("project_id", id),
    supabase.from("deployment_records").select("deployed_url,provider,created_at").eq("project_id", id).order("created_at", { ascending: false }).limit(1).maybeSingle(),
    supabase.from("milestone_feedback").select("id,milestone_key,body,created_at").eq("project_id", id).order("created_at", { ascending: false }),
    supabase.from("ai_journal_entries").select("id", { count: "exact", head: true }).eq("project_id", id),
    supabase.from("evidence_files").select("id,milestone_key,original_name,mime_type,size_bytes,created_at").eq("project_id", id).order("created_at", { ascending: false }),
    supabase.from("assignments").select("id,title,milestone_key,due_at,status").not("milestone_key", "is", null).in("status", ["published", "closed"]),
    supabase.from("project_stacks").select("status").eq("project_id", id).maybeSingle(),
  ]);
  const migrationMissing = !!error;
  const saved = new Map(((rows ?? []) as Milestone[]).map(r => [r.milestone_key, r]));
  const progress = milestoneProgress((rows ?? []) as Milestone[]);
  const nextMilestone = pblMilestones.find(m => saved.get(m.key)?.status !== "completed");

  return (
    <WorkspaceShell title={`${project.name}: PBL Workspace`} subtitle={`Work through the ${pblMilestones.length} milestones in order the first time, and revisit any of them later. StackVeya guides and records your learning; you build and run the real application in VS Code with your chosen database and hosting services.`}>
      <Link href={`/projects/${id}`} className="mb-6 inline-block text-sm font-semibold text-indigo-700">← Project overview</Link>
      {notice.created === "1" && <section role="status" aria-labelledby="created-heading" className="mb-6 rounded-3xl border border-[#E4DCD4] bg-[#F6EEE8] p-6">
        <h2 id="created-heading" className="text-lg font-bold text-navy">Project created — here is how StackVeya tracks your work</h2>
        <ul className="mt-3 grid gap-3 text-sm leading-6 text-slate-700 md:grid-cols-3">
          <li className="rounded-2xl bg-white p-4"><strong className="text-navy">PBL Workspace — {pblMilestones.length} milestones (this page).</strong> The project deliverables your lecturer reviews. Milestone progress is counted only here.</li>
          <li className="rounded-2xl bg-white p-4"><strong className="text-navy">Learning Path — {stages.length} stages.</strong> What to study and practise. Each milestone links to the stage, tools, video lesson and Playground activity it needs. Stage progress is tracked separately.</li>
          <li className="rounded-2xl bg-white p-4"><strong className="text-navy">Optional HTML/CSS practice — 7 steps.</strong> A beginner static-site roadmap on the project overview. It is extra practice and is <em>not</em> counted in milestone or stage progress.</li>
        </ul>
        <p className="mt-3 text-sm text-slate-600">Start with milestone 1 below, then choose your technology stack at milestone 8.</p>
      </section>}
      {notice.message && <p role="status" className="mb-5 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-800">{notice.message}</p>}
      {notice.error && <p role="alert" className="mb-5 rounded-xl bg-rose-50 p-4 text-sm text-rose-800">{notice.error}</p>}
      {migrationMissing && <p role="alert" className="mb-5 rounded-xl bg-amber-50 p-4 text-sm text-amber-900">The PBL Workspace tables are not available. Apply <code>supabase/migrations/0005_learning_platform.sql</code> to your Supabase project.</p>}

      <div className="grid gap-4 md:grid-cols-[1.3fr_1fr]">
        <section className="sv-card p-6">
          <div className="flex items-center justify-between"><h2 className="text-lg font-bold">Milestone progress</h2><span className="rounded-full bg-indigo-50 px-3 py-1 text-sm font-bold text-indigo-700">{progress.percent}%</span></div>
          <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-slate-100" role="progressbar" aria-valuenow={progress.percent} aria-valuemin={0} aria-valuemax={100} aria-label="Milestone progress"><div className="h-full rounded-full bg-terracotta" style={{ width: `${progress.percent}%` }} /></div>
          <p className="mt-3 text-sm text-slate-500">{progress.completed} of {progress.total} milestones completed.</p>
          {nextMilestone && <a href={`#${nextMilestone.key}`} className="primary-btn mt-5 !py-2.5 text-sm">Continue: {nextMilestone.title}</a>}
          <ol className="mt-6 grid grid-cols-8 gap-1.5" aria-label="Milestone overview">
            {pblMilestones.map((m, i) => { const st = saved.get(m.key)?.status ?? "not_started"; return <li key={m.key}><a href={`#${m.key}`} title={`${i + 1}. ${m.title}: ${statusLabel[st]}`} className={`grid h-8 place-items-center rounded-lg text-xs font-bold ${st === "completed" ? "bg-sage text-ink" : st === "in_progress" ? "bg-peach text-navy" : "bg-slate-100 text-slate-500"}`}>{i + 1}</a></li>; })}
          </ol>
        </section>
        <section id="links" className="sv-card scroll-mt-24 p-6">
          <h2 className="text-lg font-bold">Project links</h2>
          <form action={saveRepositoryUrl} className="mt-4 space-y-2">
            <input type="hidden" name="project_id" value={id} />
            <label htmlFor="repository_url" className="flex items-center gap-2 text-sm font-semibold"><GitBranch size={16} />GitHub repository URL</label>
            <div className="flex gap-2"><input id="repository_url" name="repository_url" type="url" inputMode="url" placeholder="https://github.com/team/project" defaultValue={project.repository_url ?? ""} className="input-field min-w-0 flex-1 text-sm" /><button className="rounded-xl border border-slate-200 px-4 text-sm font-semibold hover:bg-slate-50">Save</button></div>
          </form>
          <p className="mt-5 flex items-center gap-2 text-sm font-semibold"><Globe size={16} />Deployment URL</p>
          {deployment?.deployed_url ? <a href={deployment.deployed_url} target="_blank" rel="noopener noreferrer" className="mt-1 inline-flex items-center gap-1 break-all text-sm text-indigo-700 underline">{deployment.deployed_url}<ExternalLink size={13} /></a> : <p className="mt-1 text-sm text-slate-500">Not recorded yet.</p>}
          <Link href={`/projects/${id}/deploy`} className="mt-1 block text-sm font-semibold text-indigo-700">Record a deployment in Launch Studio →</Link>
          <p className="mt-5 text-sm font-semibold">Technology stack</p>
          <p className="mt-1 text-sm text-slate-600">{stack ? ({ draft: "Draft", submitted: "Submitted for review", approved: "Approved", changes_requested: "Changes requested" } as Record<string, string>)[stack.status] : "Not chosen yet"} · <Link href={`/projects/${id}/stack`} className="font-semibold text-indigo-700">Open</Link></p>
          <p className="mt-5 flex items-center gap-2 text-sm font-semibold"><BookMarked size={16} />AI Usage Journal</p>
          <p className="mt-1 text-sm text-slate-600">{journalCount ?? 0} entr{journalCount === 1 ? "y" : "ies"} for this project · <Link href={`/journal?project=${id}`} className="font-semibold text-indigo-700">Open journal</Link></p>
        </section>
      </div>

      <ol className="mt-8 space-y-4">
        {pblMilestones.map((m, i) => {
          const row = saved.get(m.key);
          const status = row?.status ?? "not_started";
          const stage = stages.find(s => s.number === m.stage)!;
          const comments = (feedback ?? []).filter(f => f.milestone_key === m.key);
          const dues = (dueRows ?? []).filter(d => d.milestone_key === m.key);
          const milestoneFiles = (files ?? []).filter(f => f.milestone_key === m.key) as EvidenceFile[];
          return (
            <li key={m.key} id={m.key} className="scroll-mt-24">
              <details className="sv-card group p-5 sm:p-6" open={m.key === nextMilestone?.key || undefined}>
                <summary className="flex cursor-pointer list-none items-start gap-4">
                  {status === "completed" ? <CheckCircle2 className="mt-0.5 shrink-0 text-sage" size={24} /> : <CircleDashed className={`mt-0.5 shrink-0 ${status === "in_progress" ? "text-terracotta" : "text-slate-400"}`} size={24} />}
                  <span className="min-w-0 flex-1">
                    <span className="block text-xs font-bold uppercase tracking-wide text-slate-500">Milestone {i + 1} · Stage {stage.number}</span>
                    <span className="mt-0.5 block text-lg font-bold text-navy">{m.title}</span>
                  </span>
                  <span className="flex items-center gap-2">
                    {comments.length > 0 && <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-800"><MessageSquare size={12} />{comments.length}</span>}
                    <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${status === "completed" ? "bg-teal-100 text-teal-800" : status === "in_progress" ? "bg-amber-100 text-amber-800" : "bg-slate-100 text-slate-600"}`}>{statusLabel[status]}</span>
                  </span>
                </summary>
                <div className="mt-5 grid gap-6 border-t border-slate-200 pt-5 lg:grid-cols-[1fr_1.2fr]">
                  <div className="space-y-4 text-sm">
                    <div><p className="font-bold text-navy">Purpose</p><p className="mt-1 leading-6 text-slate-700">{m.purpose}</p></div>
                    <div><p className="font-bold text-navy">Instructions</p><p className="mt-1 leading-6 text-slate-700">{m.instructions}</p>
                      {m.checklist && <ul className="mt-2 space-y-1">{m.checklist.map(c => <li key={c} className="flex gap-2 text-slate-700"><span aria-hidden="true">☐</span><RichText text={c} /></li>)}</ul>}
                      {m.key === "stack" && <Link href={`/projects/${id}/stack`} className="mt-2 inline-block font-semibold text-indigo-700">Open the Technology Stack page →</Link>}
                      {m.key === "documentation" && <Link href={`/journal?project=${id}`} className="mt-2 inline-block font-semibold text-indigo-700">Open the AI Usage Journal →</Link>}
                    </div>
                    <div><p className="font-bold text-navy">Expected evidence</p><p className="mt-1 leading-6 text-slate-700">{m.evidence}</p></div>
                    <div><p className="font-bold text-navy">Acceptance criteria</p><ul className="mt-1 space-y-1">{m.acceptance.map(a => <li key={a} className="text-slate-700">• {a}</li>)}</ul></div>
                    {dues.length > 0 && <div className="rounded-2xl bg-indigo-50 p-3"><p className="font-bold text-navy">Due date set by your lecturer</p>{dues.map(d => <p key={d.id} className="mt-1 text-slate-700"><Link href={`/assignments/${d.id}`} className="font-semibold text-indigo-700 underline">{d.title}</Link>{d.due_at ? ` — due ${new Date(d.due_at).toLocaleString()}` : " — no due date"}</p>)}</div>}
                    <div><p className="font-bold text-navy">Related lessons and tools</p>
                      <ul className="mt-1 space-y-1">
                        <li><Link href={`/learning-path/${stage.slug}`} className="font-semibold text-indigo-700 hover:underline">Stage {stage.number}: {stage.title}</Link></li>
                        <li className="text-slate-600">Recommended tools: {m.tools.map((t, j) => <span key={t}>{j > 0 && ", "}<Link href={`/tools/${t}`} className="text-indigo-700 hover:underline">{getTool(t)?.name ?? t}</Link></span>)}</li>
                        {playgroundLinksForMilestone(m.key).map(p => <li key={p.href}><Link href={p.href} className="text-indigo-700 hover:underline">Practise: {p.label} (Tool Playground)</Link></li>)}
                        {stage.videos[0] && <li><Link href={`/videos/${stage.videos[0]}`} className="inline-flex items-center gap-1 text-indigo-700 hover:underline"><PlayCircle size={14} />Video lesson</Link></li>}
                      </ul>
                    </div>
                    {comments.length > 0 && <div className="rounded-2xl bg-amber-50 p-4"><p className="font-bold text-amber-900">Lecturer feedback</p><ul className="mt-2 space-y-2">{comments.map(c => <li key={c.id} className="text-slate-700"><p className="whitespace-pre-line">{c.body}</p><p className="mt-0.5 text-xs text-slate-500">{new Date(c.created_at).toLocaleString()}</p></li>)}</ul></div>}
                  </div>
                  <form action={saveMilestone} className="space-y-3">
                    <input type="hidden" name="project_id" value={id} /><input type="hidden" name="milestone_key" value={m.key} />
                    <fieldset><legend className="text-sm font-semibold">Status</legend>
                      <div className="mt-2 flex flex-wrap gap-2">{Object.entries(statusLabel).map(([value, label]) => <label key={value} className="flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm has-[:checked]:border-indigo-500 has-[:checked]:bg-indigo-50"><input type="radio" name="status" value={value} defaultChecked={status === value} className="accent-[#AE6F58]" />{label}</label>)}</div>
                    </fieldset>
                    <label className="block text-sm font-semibold" htmlFor={`notes-${m.key}`}>Project notes</label>
                    <textarea id={`notes-${m.key}`} name="notes" rows={4} maxLength={4000} defaultValue={row?.notes ?? ""} className="input-field w-full text-sm" placeholder="Decisions, progress, problems you met…" />
                    <label className="block text-sm font-semibold" htmlFor={`evidence-${m.key}`}>Evidence links <span className="font-normal text-slate-500">(one per line: Label | https://…)</span></label>
                    <textarea id={`evidence-${m.key}`} name="evidence" rows={3} defaultValue={evidenceToLines(row?.evidence_links)} className="input-field w-full font-mono text-xs" placeholder={"Requirements doc | https://docs.google.com/…\nWireframes | https://www.figma.com/…"} />
                    <p className="text-xs text-slate-500">Links to Google Drive, OneDrive, Figma or GitHub. Upload files below.</p>
                    {(row?.evidence_links ?? []).some(l => l.provider === "figma") && <ul className="space-y-1 text-xs">{row!.evidence_links.filter(l => l.provider === "figma").map(l => <li key={l.url}><span className="rounded-full bg-teal-100 px-2 py-0.5 font-bold uppercase text-teal-800">Figma</span> <a href={l.url} target="_blank" rel="noopener noreferrer" className="text-indigo-700 underline">{l.label}</a>{l.added_at && <span className="text-slate-500"> · saved from the Playground {new Date(l.added_at).toLocaleString()}</span>}</li>)}</ul>}
                    {FIGMA_MILESTONES.includes(m.key) && <p className="text-xs"><Link href={`/playground?project=${id}&milestone=${m.key}#figma`} className="font-semibold text-indigo-700 underline">Preview a Figma link and save it here in one click</Link></p>}
                    <button className="primary-btn !py-2.5 text-sm">Save milestone</button>
                    {row?.updated_at && <p className="text-xs text-slate-500">Last saved {new Date(row.updated_at).toLocaleString()}</p>}
                  </form>
                  {m.allowFiles && <div className="lg:col-start-2"><EvidenceUploader target={{ kind: "m", projectId: id, milestoneKey: m.key }} initialFiles={milestoneFiles} editable label="Evidence files (private)" /></div>}
                </div>
              </details>
            </li>
          );
        })}
      </ol>
    </WorkspaceShell>
  );
}
