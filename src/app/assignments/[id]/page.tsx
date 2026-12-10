import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { WorkspaceShell } from "@/components/workspace-shell";
import { EvidenceUploader } from "@/components/evidence-uploader";
import type { EvidenceFile } from "@/app/evidence/actions";
import { isLate, submissionStatusLabel } from "@/lib/assignments";
import { evidenceToLines } from "@/lib/pbl";
import { stages } from "@/content/stages";
import { pblMilestones } from "@/content/practices";
import { saveSubmission } from "@/app/assignments/actions";

export default async function AssignmentPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ message?: string; error?: string }> }) {
  const { id } = await params; const qs = await searchParams;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const { supabase, user } = await requireUser();
  const { data: a } = await supabase.from("assignments").select("*, cohorts(name)").eq("id", id).maybeSingle();
  if (!a) notFound(); // RLS hides assignments the student is not assigned to
  const { data: sub } = await supabase.from("assignment_submissions").select("*").eq("assignment_id", id).eq("student_id", user.id).maybeSingle();
  const { data: files } = sub ? await supabase.from("evidence_files").select("id,original_name,mime_type,size_bytes,created_at").eq("submission_id", sub.id) : { data: [] };
  const stage = a.stage_number ? stages.find(s => s.number === a.stage_number) : undefined;
  const milestone = a.milestone_key ? pblMilestones.find(m => m.key === a.milestone_key) : undefined;
  const editable = a.status === "published" && (!sub || ["draft", "returned"].includes(sub.status));
  const status = sub?.status ?? "none";

  return (
    <WorkspaceShell title={a.title} subtitle={`${(a.cohorts as { name: string } | null)?.name ?? "Class"} · ${a.due_at ? `Due ${new Date(a.due_at).toLocaleString()}` : "No due date"}${a.status === "closed" ? " · Closed" : ""}`}>
      <Link href="/assignments" className="mb-6 inline-block text-sm font-semibold text-indigo-700">← My assignments</Link>
      {qs.message && <p role="status" className="mb-5 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-800">{qs.message}</p>}
      {qs.error && <p role="alert" className="mb-5 rounded-xl bg-rose-50 p-4 text-sm text-rose-800">{qs.error}</p>}
      <div className="grid gap-6 xl:grid-cols-[1fr_1.1fr]">
        <section className="sv-card h-fit space-y-4 p-6 text-sm">
          <div><h2 className="text-lg font-bold">Instructions</h2><p className="mt-2 whitespace-pre-line leading-7 text-slate-700">{a.instructions}</p></div>
          {a.learning_outcome && <div><h3 className="font-bold text-navy">Learning outcome</h3><p className="mt-1 whitespace-pre-line text-slate-700">{a.learning_outcome}</p></div>}
          {a.required_evidence && <div><h3 className="font-bold text-navy">Required evidence</h3><p className="mt-1 whitespace-pre-line text-slate-700">{a.required_evidence}</p></div>}
          {a.rubric && <details><summary className="cursor-pointer font-bold text-navy">Rubric</summary><p className="mt-1 whitespace-pre-line text-slate-700">{a.rubric}</p></details>}
          {(stage || milestone) && <div className="rounded-xl bg-pale p-3"><p className="font-bold text-navy">Linked learning resources</p>
            {stage && <p className="mt-1"><Link href={`/learning-path/${stage.slug}`} className="text-indigo-700 underline">Stage {stage.number}: {stage.title}</Link></p>}
            {milestone && <p className="mt-1 text-slate-700">PBL milestone: {milestone.title} ({milestone.evidence})</p>}
          </div>}
        </section>
        <section className="space-y-5">
          <div className="sv-card p-6">
            <p className="text-xs font-bold uppercase tracking-wide text-slate-500">Your submission</p>
            <p className="mt-1 text-lg font-bold text-navy">{submissionStatusLabel[status]}{sub && sub.attempt > 1 ? ` · attempt ${sub.attempt}` : ""}{sub && isLate(a.due_at, sub.submitted_at) ? " · submitted late" : ""}</p>
            {sub?.feedback && <div className="mt-3 rounded-xl bg-amber-50 p-3 text-sm"><p className="font-bold text-amber-900">Lecturer feedback</p><p className="mt-1 whitespace-pre-line text-slate-700">{sub.feedback}</p>{sub.grade && <p className="mt-2 font-semibold">Grade: {sub.grade}</p>}</div>}
            {editable ? (
              <form action={saveSubmission} className="mt-4 space-y-3">
                <input type="hidden" name="assignment_id" value={a.id} />
                <label className="block text-sm font-semibold">Written response<textarea name="response_text" rows={6} maxLength={8000} defaultValue={sub?.response_text ?? ""} className="input-field mt-1 w-full font-normal" /></label>
                <label className="block text-sm font-semibold">Links <span className="font-normal text-slate-500">(one per line: Label | https://…)</span><textarea name="links" rows={3} defaultValue={evidenceToLines(sub?.links)} className="input-field mt-1 w-full font-mono text-xs" placeholder={"GitHub repo | https://github.com/team/app\nFigma | https://www.figma.com/…"} /></label>
                <div className="flex flex-wrap gap-2"><button name="intent" value="draft" className="btn-tertiary !py-2 text-sm">Save draft</button><button name="intent" value="submit" className="primary-btn !py-2 text-sm">{status === "returned" ? "Resubmit" : "Submit"}</button></div>
              </form>
            ) : (
              <div className="mt-4 space-y-2 text-sm">
                {sub?.response_text && <p className="whitespace-pre-line text-slate-700">{sub.response_text}</p>}
                {a.status !== "published" && !sub && <p className="text-slate-500">This assignment is closed.</p>}
                {sub?.status === "submitted" && <p className="text-slate-500">Submitted. You can edit again only if your lecturer returns it for revision.</p>}
              </div>
            )}
          </div>
          {a.allow_files && (
            <div className="sv-card p-6">
              {sub ? <EvidenceUploader target={{ kind: "a", assignmentId: a.id }} initialFiles={(files ?? []) as EvidenceFile[]} editable={editable} label="Files" />
                : <p className="text-sm text-slate-500">Save a draft first, then you can attach files.</p>}
            </div>
          )}
        </section>
      </div>
    </WorkspaceShell>
  );
}
