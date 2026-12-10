import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, CircleDashed, ExternalLink, GitBranch } from "lucide-react";
import { requireLecturer } from "@/lib/auth";
import { WorkspaceShell } from "@/components/workspace-shell";
import { milestoneProgress } from "@/lib/pbl";
import { stagePercent } from "@/lib/stage-progress";
import { stages } from "@/content/stages";
import { pblMilestones } from "@/content/practices";
import { deleteFeedback, giveFeedback, reviewStack } from "@/app/lecturer/actions";
import { isAlternative, stackLayers } from "@/content/stack";
import { getTool } from "@/content/tools";
import { websiteTypeLabel } from "@/content/website-types";

type Roster = { user_id: string; display_name: string | null; email: string; joined_at: string };
type Link_ = { label: string; url: string; provider?: string; added_at?: string };

export default async function StudentReviewPage({ params, searchParams }: { params: Promise<{ id: string; studentId: string }>; searchParams: Promise<{ message?: string; error?: string }> }) {
  const { id, studentId } = await params;
  const qs = await searchParams;
  const { supabase, user } = await requireLecturer();
  const { data: cohort } = await supabase.from("cohorts").select("id,name").eq("id", id).eq("lecturer_id", user.id).maybeSingle();
  if (!cohort) notFound();
  const { data: rosterData } = await supabase.rpc("cohort_roster", { p_cohort: id });
  const student = ((rosterData ?? []) as Roster[]).find(r => r.user_id === studentId);
  if (!student) notFound();
  const back = `/lecturer/classes/${id}/students/${studentId}`;

  const [{ data: projects }, { data: milestones }, { data: progress }, { data: journal }, { data: deployments }, { data: feedback }, { data: files }, { data: stacks }] = await Promise.all([
    supabase.from("projects").select("id,name,website_type,status,repository_url,updated_at").eq("user_id", studentId).order("updated_at", { ascending: false }),
    supabase.from("pbl_milestones").select("project_id,milestone_key,status,notes,evidence_links,updated_at").eq("user_id", studentId),
    supabase.from("stage_progress").select("stage_slug,completed_items,quiz_score,quiz_total").eq("user_id", studentId),
    supabase.from("ai_journal_entries").select("*").eq("user_id", studentId).order("created_at", { ascending: false }).limit(50),
    supabase.from("deployment_records").select("project_id,deployed_url,provider,created_at").eq("user_id", studentId).order("created_at", { ascending: false }),
    supabase.from("milestone_feedback").select("id,project_id,milestone_key,body,created_at,lecturer_id").eq("student_id", studentId).order("created_at", { ascending: false }),
    supabase.from("evidence_files").select("id,project_id,milestone_key,original_name,size_bytes").eq("owner_id", studentId).not("project_id", "is", null),
    supabase.from("project_stacks").select("project_id,choices,reasons,status,lecturer_comment").eq("user_id", studentId),
  ]);

  return (
    <WorkspaceShell title={student.display_name || student.email} subtitle={`${cohort.name} · ${student.email} · joined ${new Date(student.joined_at).toLocaleDateString()}. Read-only view.`}>
      <Link href={`/lecturer/classes/${id}`} className="mb-6 inline-block text-sm font-semibold text-indigo-700">← Back to class</Link>
      {qs.message && <p role="status" className="mb-5 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-800">{qs.message}</p>}
      {qs.error && <p role="alert" className="mb-5 rounded-xl bg-rose-50 p-4 text-sm text-rose-800">{qs.error}</p>}

      <section className="sv-card p-6">
        <h2 className="text-xl font-bold">Learning Path</h2>
        <ul className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
          {stages.map(s => { const row = (progress ?? []).find(p => p.stage_slug === s.slug); const pct = stagePercent(s.slug, (row?.completed_items as string[] | undefined) ?? []); return (
            <li key={s.slug} className="rounded-xl border border-slate-200 p-3 text-sm"><p className="font-semibold text-navy">{s.number}. {s.shortTitle}</p><p className="mt-1 text-xs text-slate-500">{pct}% · {row?.quiz_total ? `self-check ${row.quiz_score}/${row.quiz_total}` : "no self-check"}</p></li>
          ); })}
        </ul>
      </section>

      {(projects ?? []).length === 0 && <p className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white p-6 text-sm text-slate-500">This student has not created a project yet.</p>}
      {(projects ?? []).map(project => {
        const ms = (milestones ?? []).filter(m => m.project_id === project.id);
        const prog = milestoneProgress(ms);
        const deployment = (deployments ?? []).find(d => d.project_id === project.id);
        return (
          <section key={project.id} className="sv-card mt-6 p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div><p className="text-xs font-semibold uppercase tracking-widest text-indigo-700">{websiteTypeLabel(project.website_type)} · {project.status}</p><h2 className="mt-1 text-xl font-bold">{project.name}</h2></div>
              <span className="rounded-xl bg-indigo-50 px-3 py-2 text-sm font-bold text-indigo-700">{prog.completed}/{prog.total} milestones</span>
            </div>
            <div className="mt-3 flex flex-wrap gap-4 text-sm">
              <span className="flex items-center gap-1.5"><GitBranch size={15} />{project.repository_url ? <a href={project.repository_url} target="_blank" rel="noopener noreferrer" className="text-indigo-700 underline">Repository</a> : "No repository"}</span>
              <span className="flex items-center gap-1.5"><ExternalLink size={15} />{deployment?.deployed_url ? <a href={deployment.deployed_url} target="_blank" rel="noopener noreferrer" className="text-indigo-700 underline">Deployed site (self-reported)</a> : "Not deployed"}</span>
            </div>
            {(() => {
              const stack = (stacks ?? []).find(st => st.project_id === project.id);
              if (!stack) return <p className="mt-4 text-sm text-slate-500">No technology stack decision yet.</p>;
              const choices = stack.choices as Record<string, string>; const reasons = stack.reasons as Record<string, string>;
              return (
                <div className="mt-4 rounded-2xl border border-slate-200 p-4 text-sm">
                  <p className="font-bold text-navy">Technology stack · <span className="font-normal">{stack.status.replace("_", " ")}</span></p>
                  <ul className="mt-2 grid gap-1 sm:grid-cols-2">{stackLayers.map(l => <li key={l.key} className={isAlternative(l.key, choices[l.key] ?? "") ? "font-semibold text-terracotta-dark" : "text-slate-700"}>{l.label}: {(choices[l.key] ?? "—").split("+").map(x => getTool(x)?.name ?? x).join(" + ")}{reasons[l.key] ? ` — “${reasons[l.key]}”` : ""}</li>)}</ul>
                  {stack.status === "submitted" && <form action={reviewStack} className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-end"><input type="hidden" name="cohort_id" value={id} /><input type="hidden" name="student_id" value={studentId} /><input type="hidden" name="project_id" value={project.id} /><label className="flex-1 text-sm font-semibold">Comment<input name="comment" maxLength={2000} className="input-field mt-1 w-full" /></label><button name="approve" value="true" className="primary-btn !py-2 text-sm">Approve</button><button name="approve" value="false" className="btn-tertiary !py-2 text-sm">Request changes</button></form>}
                </div>
              );
            })()}
            <ol className="mt-5 space-y-3">
              {pblMilestones.map((m, i) => {
                const row = ms.find(x => x.milestone_key === m.key);
                const comments = (feedback ?? []).filter(f => f.project_id === project.id && f.milestone_key === m.key);
                const links = (Array.isArray(row?.evidence_links) ? row!.evidence_links : []) as Link_[];
                return (
                  <li key={m.key}>
                    <details className="rounded-2xl border border-slate-200 p-4">
                      <summary className="flex cursor-pointer list-none items-center gap-3">
                        {row?.status === "completed" ? <CheckCircle2 size={19} className="shrink-0 text-sage" /> : <CircleDashed size={19} className={`shrink-0 ${row?.status === "in_progress" ? "text-terracotta" : "text-slate-400"}`} />}
                        <span className="flex-1 font-semibold text-navy">{i + 1}. {m.title}</span>
                        <span className="text-xs text-slate-500">{row ? row.status.replace("_", " ") : "not started"}{links.length ? ` · ${links.length} link${links.length > 1 ? "s" : ""}` : ""}{comments.length ? ` · ${comments.length} feedback` : ""}</span>
                      </summary>
                      <div className="mt-4 grid gap-5 border-t border-slate-100 pt-4 lg:grid-cols-2">
                        <div className="text-sm">
                          <p className="font-bold text-navy">Student notes</p>
                          <p className="mt-1 whitespace-pre-line text-slate-700">{row?.notes || <span className="text-slate-400">No notes.</span>}</p>
                          {(files ?? []).filter(f => f.project_id === project.id && f.milestone_key === m.key).map(f => <p key={f.id} className="mt-1"><a href={`/api/evidence/${f.id}`} className="text-indigo-700 underline">📎 {f.original_name}</a></p>)}
                          <p className="mt-3 font-bold text-navy">Evidence links</p>
                          {links.length ? <ul className="mt-1 space-y-1">{links.map(l => <li key={l.url}><a href={l.url} target="_blank" rel="noopener noreferrer nofollow" className="break-all text-indigo-700 underline">{l.label}</a>{l.provider === "figma" && <span className="ml-2 rounded-full bg-teal-100 px-2 py-0.5 text-[10px] font-bold uppercase text-teal-800">Figma{l.added_at ? ` · saved ${new Date(l.added_at).toLocaleDateString()}` : ""}</span>}</li>)}</ul> : <p className="mt-1 text-slate-400">No evidence links.</p>}
                        </div>
                        <div className="text-sm">
                          {comments.length > 0 && <ul className="mb-3 space-y-2">{comments.map(c => <li key={c.id} className="rounded-xl bg-amber-50 p-3"><p className="whitespace-pre-line text-slate-700">{c.body}</p><div className="mt-1 flex items-center justify-between text-xs text-slate-500"><span>{new Date(c.created_at).toLocaleString()}</span>{c.lecturer_id === user.id && <form action={deleteFeedback}><input type="hidden" name="id" value={c.id} /><input type="hidden" name="back" value={back} /><button className="text-rose-700 hover:underline">Remove</button></form>}</div></li>)}</ul>}
                          <form action={giveFeedback} className="space-y-2">
                            <input type="hidden" name="cohort_id" value={id} /><input type="hidden" name="student_id" value={studentId} /><input type="hidden" name="project_id" value={project.id} /><input type="hidden" name="milestone_key" value={m.key} />
                            <label htmlFor={`fb-${project.id}-${m.key}`} className="font-bold text-navy">Feedback</label>
                            <textarea id={`fb-${project.id}-${m.key}`} name="body" rows={3} required minLength={2} maxLength={2000} className="input-field w-full" placeholder="What is good, and one specific improvement…" />
                            <button className="primary-btn !py-2 text-sm">Send feedback</button>
                          </form>
                        </div>
                      </div>
                    </details>
                  </li>
                );
              })}
            </ol>
          </section>
        );
      })}

      <section className="sv-card mt-6 p-6">
        <h2 className="text-xl font-bold">AI Usage Journal <span className="text-slate-500">({journal?.length ?? 0})</span></h2>
        {(journal ?? []).length === 0 ? <p className="mt-2 text-sm text-slate-500">No entries.</p> : (
          <ul className="mt-4 space-y-3">{(journal ?? []).map(e => (
            <li key={e.id}><details className="rounded-2xl border border-slate-200 p-4 text-sm"><summary className="cursor-pointer"><span className="font-semibold text-navy">{e.problem}</span> <span className="text-xs text-slate-500">· {e.tool} · {new Date(e.created_at).toLocaleDateString()}</span></summary>
              <dl className="mt-3 grid gap-3 md:grid-cols-2">{([["Prompt", e.prompt], ["AI output", e.output_summary], ["Understood", e.understanding], ["Modified", e.modifications], ["Tested", e.testing], ["Learned", e.learning]] as const).map(([k, v]) => <div key={k}><dt className="font-bold text-navy">{k}</dt><dd className="whitespace-pre-line break-words text-slate-700">{v}</dd></div>)}</dl>
            </details></li>
          ))}</ul>
        )}
      </section>
    </WorkspaceShell>
  );
}
