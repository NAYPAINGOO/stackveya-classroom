import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { requireLecturer } from "@/lib/auth";
import { WorkspaceShell } from "@/components/workspace-shell";
import { milestoneProgress } from "@/lib/pbl";
import { stagePercent } from "@/lib/stage-progress";
import { stages } from "@/content/stages";
import { removeStudent } from "@/app/lecturer/actions";

type Roster = { user_id: string; display_name: string | null; email: string; joined_at: string };

export default async function ClassPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ message?: string; error?: string }> }) {
  const { id } = await params;
  const qs = await searchParams;
  const { supabase, user } = await requireLecturer();
  const { data: cohort } = await supabase.from("cohorts").select("id,name,join_code,is_open").eq("id", id).eq("lecturer_id", user.id).maybeSingle();
  if (!cohort) notFound();
  const { data: rosterData } = await supabase.rpc("cohort_roster", { p_cohort: id });
  const roster = (rosterData ?? []) as Roster[];
  const ids = roster.map(r => r.user_id);
  const [progress, milestones, projects, journal, deployments] = ids.length ? await Promise.all([
    supabase.from("stage_progress").select("user_id,stage_slug,completed_items").in("user_id", ids).then(r => r.data ?? []),
    supabase.from("pbl_milestones").select("user_id,project_id,status").in("user_id", ids).then(r => r.data ?? []),
    supabase.from("projects").select("id,user_id,name,status").in("user_id", ids).neq("status", "archived").then(r => r.data ?? []),
    supabase.from("ai_journal_entries").select("user_id").in("user_id", ids).then(r => r.data ?? []),
    supabase.from("deployment_records").select("user_id,deployed_url,created_at").in("user_id", ids).order("created_at", { ascending: false }).then(r => r.data ?? []),
  ]) : [[], [], [], [], []];

  return (
    <WorkspaceShell title={cohort.name} subtitle={`Join code ${cohort.join_code} · ${cohort.is_open ? "open for joining" : "closed"} · ${roster.length} student${roster.length === 1 ? "" : "s"}`}>
      <div className="mb-6 flex flex-wrap items-center gap-4"><Link href="/lecturer" className="text-sm font-semibold text-indigo-700">← All classes</Link><Link href={`/lecturer/classes/${id}/assignments`} className="primary-btn !py-2 text-sm">Assignments</Link></div>
      {qs.message && <p role="status" className="mb-5 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-800">{qs.message}</p>}
      {qs.error && <p role="alert" className="mb-5 rounded-xl bg-rose-50 p-4 text-sm text-rose-800">{qs.error}</p>}
      {roster.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-10 text-center"><p className="font-semibold">No students yet</p><p className="mt-1 text-sm text-slate-500">Students join from their dashboard using code <strong className="font-mono">{cohort.join_code}</strong>.</p></div>
      ) : (
        <div className="overflow-x-auto rounded-3xl border border-slate-200 bg-white">
          <table className="w-full min-w-[820px] text-left text-sm">
            <thead className="bg-pale text-xs uppercase tracking-wide text-slate-500"><tr><th className="px-5 py-3">Student</th><th className="px-5 py-3">Learning Path</th><th className="px-5 py-3">PBL milestones (best project)</th><th className="px-5 py-3">AI journal</th><th className="px-5 py-3">Deployment</th><th className="px-5 py-3"><span className="sr-only">Actions</span></th></tr></thead>
            <tbody>
              {roster.map(student => {
                const sp = progress.filter(p => p.user_id === student.user_id);
                const overall = Math.round(stages.reduce((sum, s) => sum + stagePercent(s.slug, (sp.find(p => p.stage_slug === s.slug)?.completed_items as string[] | undefined) ?? []), 0) / stages.length);
                const studentProjects = projects.filter(p => p.user_id === student.user_id);
                const best = studentProjects.map(p => ({ p, m: milestoneProgress(milestones.filter(m => m.project_id === p.id)) })).sort((a, b) => b.m.percent - a.m.percent)[0];
                const deployment = deployments.find(d => d.user_id === student.user_id);
                return (
                  <tr key={student.user_id} className="border-t border-slate-100 align-top">
                    <td className="px-5 py-4"><Link href={`/lecturer/classes/${id}/students/${student.user_id}`} className="font-semibold text-navy hover:text-indigo-700">{student.display_name || student.email}</Link><p className="text-xs text-slate-500">{student.email}</p></td>
                    <td className="px-5 py-4"><span className="font-bold text-navy">{overall}%</span><span className="mt-1.5 block h-1.5 w-28 overflow-hidden rounded-full bg-slate-100"><span className="block h-full bg-terracotta" style={{ width: `${overall}%` }} /></span></td>
                    <td className="px-5 py-4">{best ? <><span className="font-bold text-navy">{best.m.completed}/{best.m.total}</span> <span className="text-slate-500">· {best.p.name}</span></> : <span className="text-slate-400">No project</span>}</td>
                    <td className="px-5 py-4">{journal.filter(j => j.user_id === student.user_id).length} entries</td>
                    <td className="px-5 py-4">{deployment?.deployed_url ? <a href={deployment.deployed_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-indigo-700 underline">Live link<ExternalLink size={12} /></a> : <span className="text-slate-400">—</span>}</td>
                    <td className="px-5 py-4 text-right"><Link href={`/lecturer/classes/${id}/students/${student.user_id}`} className="font-semibold text-indigo-700">Review →</Link>
                      <form action={removeStudent} className="mt-2"><input type="hidden" name="cohort_id" value={id} /><input type="hidden" name="student_id" value={student.user_id} /><button className="text-xs text-rose-700 hover:underline">Remove</button></form></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      <p className="mt-4 text-xs text-slate-500">Knowledge-check scores are self-checks (answers are visible to students after submitting), so use them as engagement signals rather than assessment marks.</p>
    </WorkspaceShell>
  );
}
