import Link from "next/link";
import { notFound } from "next/navigation";
import { FileText } from "lucide-react";
import { requireLecturer } from "@/lib/auth";
import { WorkspaceShell } from "@/components/workspace-shell";
import { isLate, submissionStatusLabel } from "@/lib/assignments";
import { formatBytes } from "@/lib/evidence";
import { reviewSubmissionAction } from "@/app/lecturer/assignments/actions";

type Roster = { user_id: string; display_name: string | null; email: string };

export default async function ReviewSubmissionPage({ params, searchParams }: { params: Promise<{ assignmentId: string; submissionId: string }>; searchParams: Promise<{ error?: string }> }) {
  const { assignmentId, submissionId } = await params; const qs = await searchParams;
  const { supabase, user } = await requireLecturer();
  const { data: a } = await supabase.from("assignments").select("id,title,cohort_id,due_at,grading_enabled,rubric,required_evidence").eq("id", assignmentId).eq("lecturer_id", user.id).maybeSingle();
  if (!a) notFound();
  const { data: sub } = await supabase.from("assignment_submissions").select("*").eq("id", submissionId).eq("assignment_id", assignmentId).maybeSingle();
  if (!sub) notFound();
  const [{ data: roster }, { data: files }] = await Promise.all([
    supabase.rpc("cohort_roster", { p_cohort: a.cohort_id }),
    supabase.from("evidence_files").select("id,original_name,size_bytes,created_at").eq("submission_id", submissionId),
  ]);
  const student = ((roster ?? []) as Roster[]).find(r => r.user_id === sub.student_id);
  const links = (Array.isArray(sub.links) ? sub.links : []) as { label: string; url: string }[];

  return (
    <WorkspaceShell title={`Review: ${student?.display_name || student?.email || "Former class member"}`} subtitle={`${a.title} · ${submissionStatusLabel[sub.status]} · attempt ${sub.attempt}${sub.submitted_at ? ` · submitted ${new Date(sub.submitted_at).toLocaleString()}` : ""}${isLate(a.due_at, sub.submitted_at) ? " (late)" : ""}`}>
      <Link href={`/lecturer/assignments/${assignmentId}`} className="mb-6 inline-block text-sm font-semibold text-indigo-700">← Submissions</Link>
      {qs.error && <p role="alert" className="mb-5 rounded-xl bg-rose-50 p-4 text-sm text-rose-800">{qs.error}</p>}
      <div className="grid gap-6 xl:grid-cols-[1.2fr_1fr]">
        <section className="sv-card space-y-5 p-6">
          <div><h2 className="font-bold text-navy">Response</h2><p className="mt-2 whitespace-pre-line break-words text-sm leading-7 text-slate-700">{sub.response_text || <span className="text-slate-400">No written response.</span>}</p></div>
          <div><h2 className="font-bold text-navy">Links</h2>{links.length ? <ul className="mt-2 space-y-1">{links.map(l => <li key={l.url}><a href={l.url} target="_blank" rel="noopener noreferrer nofollow" className="break-all text-sm text-indigo-700 underline">{l.label}</a></li>)}</ul> : <p className="mt-2 text-sm text-slate-400">None.</p>}</div>
          <div><h2 className="font-bold text-navy">Files</h2>{(files ?? []).length ? <ul className="mt-2 space-y-1">{(files ?? []).map(f => <li key={f.id}><a href={`/api/evidence/${f.id}`} className="inline-flex items-center gap-2 text-sm text-indigo-700 underline"><FileText size={15} />{f.original_name}</a> <span className="text-xs text-slate-500">{formatBytes(f.size_bytes)}</span></li>)}</ul> : <p className="mt-2 text-sm text-slate-400">None.</p>}
            <p className="mt-1 text-xs text-slate-500">Downloads use a link that expires after 60 seconds.</p></div>
          {a.required_evidence && <div className="rounded-xl bg-pale p-3 text-sm"><strong>Required evidence:</strong> {a.required_evidence}</div>}
        </section>
        <section className="sv-card h-fit p-6">
          <h2 className="text-lg font-bold">Your review</h2>
          {a.rubric && <details className="mt-3 text-sm"><summary className="cursor-pointer font-semibold">Rubric</summary><p className="mt-2 whitespace-pre-line text-slate-700">{a.rubric}</p></details>}
          <form action={reviewSubmissionAction} className="mt-4 space-y-3">
            <input type="hidden" name="submission_id" value={sub.id} /><input type="hidden" name="assignment_id" value={a.id} />
            <label className="block text-sm font-semibold">Feedback<textarea name="feedback" rows={6} maxLength={4000} defaultValue={sub.feedback} className="input-field mt-1 w-full font-normal" /></label>
            {a.grading_enabled && <label className="block text-sm font-semibold">Grade<input name="grade" maxLength={40} defaultValue={sub.grade ?? ""} className="input-field mt-1 w-full" placeholder="e.g. 18/20 or B+" /></label>}
            <div className="flex flex-wrap gap-2">
              <button name="decision" value="accepted" className="primary-btn !py-2 text-sm">Accept</button>
              <button name="decision" value="returned" className="btn-tertiary !py-2 text-sm">Return for revision</button>
              {sub.status === "submitted" && <button name="decision" value="submitted" className="btn-tertiary !py-2 text-sm">Save feedback only</button>}
            </div>
          </form>
          {sub.status === "draft" && <p className="mt-3 text-sm text-amber-900">This work is still a draft.</p>}
        </section>
      </div>
    </WorkspaceShell>
  );
}
