import Link from "next/link";
import { notFound } from "next/navigation";
import { requireLecturer } from "@/lib/auth";
import { WorkspaceShell } from "@/components/workspace-shell";
import { AssignmentForm } from "@/components/assignment-form";

type Roster = { user_id: string; display_name: string | null; email: string };
const badge: Record<string, string> = { draft: "bg-slate-100 text-slate-700", published: "bg-teal-100 text-teal-800", closed: "bg-amber-100 text-amber-900", archived: "bg-slate-200 text-slate-600" };

export default async function ClassAssignmentsPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ message?: string; error?: string; show?: string }> }) {
  const { id } = await params; const qs = await searchParams;
  const { supabase, user } = await requireLecturer();
  const { data: cohort } = await supabase.from("cohorts").select("id,name").eq("id", id).eq("lecturer_id", user.id).maybeSingle();
  if (!cohort) notFound();
  const [{ data: assignments, error }, { data: roster }] = await Promise.all([
    supabase.from("assignments").select("id,title,status,due_at,audience,stage_number,milestone_key,assignment_submissions(status)").eq("cohort_id", id).order("created_at", { ascending: false }),
    supabase.rpc("cohort_roster", { p_cohort: id }),
  ]);
  const showArchived = qs.show === "archived";
  const list = (assignments ?? []).filter(a => showArchived ? a.status === "archived" : a.status !== "archived");
  const students = ((roster ?? []) as Roster[]).map(r => ({ user_id: r.user_id, label: r.display_name || r.email }));

  return (
    <WorkspaceShell title={`${cohort.name}: assignments`} subtitle="Create activities linked to a learning stage or PBL milestone, assign them to the class or selected students, then review submissions.">
      <div className="mb-6 flex flex-wrap gap-4 text-sm font-semibold"><Link href={`/lecturer/classes/${id}`} className="text-indigo-700">← Class progress</Link><Link href={`/lecturer/classes/${id}/assignments${showArchived ? "" : "?show=archived"}`} className="text-indigo-700">{showArchived ? "Show current" : "Show archived"}</Link></div>
      {qs.message && <p role="status" className="mb-5 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-800">{qs.message}</p>}
      {qs.error && <p role="alert" className="mb-5 rounded-xl bg-rose-50 p-4 text-sm text-rose-800">{qs.error}</p>}
      {error && <p role="alert" className="mb-5 rounded-xl bg-amber-50 p-4 text-sm text-amber-900">Assignments need migration 0006.</p>}
      <div className="grid gap-8 xl:grid-cols-[1fr_1.1fr]">
        <section>
          <h2 className="text-xl font-bold">{showArchived ? "Archived" : "Current"} assignments</h2>
          {list.length === 0 ? <p className="mt-4 rounded-2xl border border-dashed border-slate-300 bg-white p-6 text-sm text-slate-500">No assignments yet.</p> : (
            <ul className="mt-4 space-y-3">{list.map(a => {
              const subs = (a.assignment_submissions as unknown as { status: string }[]) ?? [];
              const toReview = subs.filter(s => s.status === "submitted").length;
              return (
                <li key={a.id}><Link href={`/lecturer/assignments/${a.id}`} className="sv-card sv-card-hover block p-5">
                  <div className="flex items-start justify-between gap-3"><h3 className="font-bold text-navy">{a.title}</h3><span className={`rounded-full px-2.5 py-0.5 text-xs font-bold capitalize ${badge[a.status]}`}>{a.status}</span></div>
                  <p className="mt-1 text-sm text-slate-600">{a.due_at ? `Due ${new Date(a.due_at).toLocaleString()}` : "No due date"} · {a.audience === "class" ? "Whole class" : "Selected students"}{a.stage_number ? ` · Stage ${a.stage_number}` : ""}</p>
                  <p className="mt-2 text-sm font-semibold text-indigo-700">{subs.length} submission{subs.length === 1 ? "" : "s"}{toReview ? ` · ${toReview} to review` : ""}</p>
                </Link></li>
              );
            })}</ul>
          )}
        </section>
        <section className="sv-card h-fit p-6"><h2 className="text-xl font-bold">New assignment</h2><div className="mt-5"><AssignmentForm cohortId={id} students={students} /></div></section>
      </div>
    </WorkspaceShell>
  );
}
