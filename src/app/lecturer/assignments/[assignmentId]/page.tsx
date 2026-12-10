import Link from "next/link";
import { notFound } from "next/navigation";
import { requireLecturer } from "@/lib/auth";
import { WorkspaceShell } from "@/components/workspace-shell";
import { AssignmentForm } from "@/components/assignment-form";
import { isLate, statusTransitions, submissionStatusLabel, type AssignmentStatus } from "@/lib/assignments";
import { setAssignmentStatus } from "@/app/lecturer/assignments/actions";

type Roster = { user_id: string; display_name: string | null; email: string };
const verb: Record<string, string> = { published: "Publish", closed: "Close submissions", archived: "Archive", draft: "Restore to draft" };

export default async function LecturerAssignmentPage({ params, searchParams }: { params: Promise<{ assignmentId: string }>; searchParams: Promise<{ message?: string; error?: string }> }) {
  const { assignmentId } = await params; const qs = await searchParams;
  const { supabase, user } = await requireLecturer();
  const { data: a } = await supabase.from("assignments").select("*").eq("id", assignmentId).eq("lecturer_id", user.id).maybeSingle();
  if (!a) notFound();
  const [{ data: roster }, { data: subs }, { data: targetRows }] = await Promise.all([
    supabase.rpc("cohort_roster", { p_cohort: a.cohort_id }),
    supabase.from("assignment_submissions").select("id,student_id,status,submitted_at,attempt,reviewed_at").eq("assignment_id", assignmentId),
    supabase.from("assignment_targets").select("user_id").eq("assignment_id", assignmentId),
  ]);
  const people = (roster ?? []) as Roster[];
  const targets = (targetRows ?? []).map(t => t.user_id);
  const assigned = a.audience === "class" ? people : people.filter(p => targets.includes(p.user_id));
  const next = statusTransitions[a.status as AssignmentStatus] ?? [];

  return (
    <WorkspaceShell title={a.title} subtitle={`Status: ${a.status}${a.due_at ? ` · Due ${new Date(a.due_at).toLocaleString()}` : ""} · ${assigned.length} student(s) assigned`}>
      <Link href={`/lecturer/classes/${a.cohort_id}/assignments`} className="mb-6 inline-block text-sm font-semibold text-indigo-700">← All assignments</Link>
      {qs.message && <p role="status" className="mb-5 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-800">{qs.message}</p>}
      {qs.error && <p role="alert" className="mb-5 rounded-xl bg-rose-50 p-4 text-sm text-rose-800">{qs.error}</p>}
      <div className="mb-6 flex flex-wrap gap-3">{next.map(s => <form key={s} action={setAssignmentStatus}><input type="hidden" name="assignment_id" value={a.id} /><input type="hidden" name="status" value={s} /><button className={s === "published" ? "primary-btn !py-2 text-sm" : "btn-tertiary !py-2 text-sm"}>{verb[s]}</button></form>)}</div>

      <section className="sv-card p-6">
        <h2 className="text-xl font-bold">Submissions</h2>
        <p className="mt-1 text-sm text-slate-500">Drafts are private to students and are not shown until submitted.</p>
        <div className="mt-4 overflow-x-auto"><table className="w-full min-w-[640px] text-left text-sm">
          <thead className="text-xs uppercase tracking-wide text-slate-500"><tr><th className="py-2">Student</th><th>Status</th><th>Submitted</th><th>Attempt</th><th><span className="sr-only">Action</span></th></tr></thead>
          <tbody>{assigned.map(p => {
            const sub = (subs ?? []).find(s => s.student_id === p.user_id);
            return <tr key={p.user_id} className="border-t border-slate-100">
              <td className="py-3 font-semibold text-navy">{p.display_name || p.email}</td>
              <td>{submissionStatusLabel[sub?.status ?? "none"] ?? sub?.status}{sub && isLate(a.due_at, sub.submitted_at) && <span className="ml-2 rounded bg-amber-100 px-1.5 text-xs font-bold text-amber-900">Late</span>}</td>
              <td>{sub?.submitted_at ? new Date(sub.submitted_at).toLocaleString() : "—"}</td>
              <td>{sub?.attempt ?? "—"}</td>
              <td className="text-right">{sub ? <Link href={`/lecturer/assignments/${a.id}/submissions/${sub.id}`} className="font-semibold text-indigo-700">{sub.status === "submitted" ? "Review →" : "Open →"}</Link> : null}</td>
            </tr>;
          })}</tbody>
        </table></div>
        {assigned.length === 0 && <p className="mt-3 text-sm text-slate-500">No students are assigned yet.</p>}
      </section>

      <details className="sv-card mt-6 p-6">
        <summary className="cursor-pointer text-xl font-bold">Edit assignment</summary>
        <div className="mt-5"><AssignmentForm cohortId={a.cohort_id} students={people.map(p => ({ user_id: p.user_id, label: p.display_name || p.email }))} values={a} targets={targets} /></div>
      </details>
    </WorkspaceShell>
  );
}
