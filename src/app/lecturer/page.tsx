import type { Metadata } from "next";
import Link from "next/link";
import { Users } from "lucide-react";
import { requireLecturer } from "@/lib/auth";
import { WorkspaceShell } from "@/components/workspace-shell";
import { createClass, deleteClass, setClassOpen } from "@/app/lecturer/actions";

export const metadata: Metadata = { title: "My classes" };

export default async function LecturerPage({ searchParams }: { searchParams: Promise<{ message?: string; error?: string }> }) {
  const qs = await searchParams;
  const { supabase, user } = await requireLecturer();
  const { data: classes, error } = await supabase.from("cohorts").select("id,name,join_code,is_open,created_at,cohort_members(count)").eq("lecturer_id", user.id).order("created_at", { ascending: false });
  return (
    <WorkspaceShell title="My classes" subtitle="Create a class and share its code. Students who join give you read-only access to their projects, milestones, evidence links, Learning Path progress and AI journal, and you can leave feedback on milestones.">
      {qs.message && <p role="status" className="mb-5 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-800">{qs.message}</p>}
      {qs.error && <p role="alert" className="mb-5 rounded-xl bg-rose-50 p-4 text-sm text-rose-800">{qs.error}</p>}
      {error && <p role="alert" className="mb-5 rounded-xl bg-amber-50 p-4 text-sm text-amber-900">Classes are unavailable. Apply <code>supabase/migrations/0005_learning_platform.sql</code>.</p>}
      <form action={createClass} className="sv-card flex flex-col gap-3 p-5 sm:flex-row sm:items-end">
        <label className="block flex-1 text-sm font-semibold">New class name<input name="name" required minLength={2} maxLength={100} placeholder="e.g. Web Development PBL — Semester 1, Group A" className="input-field mt-1 w-full" /></label>
        <button className="primary-btn">Create class</button>
      </form>
      {(classes ?? []).length === 0 ? (
        <div className="mt-6 rounded-3xl border border-dashed border-slate-300 bg-white p-10 text-center"><Users className="mx-auto text-indigo-500" size={32} /><p className="mt-3 font-semibold">No classes yet</p><p className="mt-1 text-sm text-slate-500">Create one above, then give students the join code.</p></div>
      ) : (
        <ul className="mt-6 grid gap-5 lg:grid-cols-2">
          {(classes ?? []).map(c => {
            const members = (c.cohort_members as unknown as { count: number }[])?.[0]?.count ?? 0;
            return (
              <li key={c.id} className="sv-card p-6">
                <div className="flex items-start justify-between gap-3">
                  <div><h2 className="text-lg font-bold"><Link href={`/lecturer/classes/${c.id}`} className="hover:text-indigo-700">{c.name}</Link></h2><p className="mt-1 text-sm text-slate-500">{members} student{members === 1 ? "" : "s"} · {c.is_open ? "Open for joining" : "Closed"}</p></div>
                  <span className="rounded-xl bg-pale px-3 py-2 text-center"><span className="block text-[10px] font-bold uppercase tracking-wider text-slate-500">Join code</span><span className="font-mono text-lg font-bold tracking-widest text-navy">{c.join_code}</span></span>
                </div>
                <div className="mt-5 flex flex-wrap items-center gap-3">
                  <Link href={`/lecturer/classes/${c.id}`} className="primary-btn !py-2 text-sm">View students</Link>
                  <Link href={`/lecturer/classes/${c.id}/assignments`} className="rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold hover:bg-slate-50">Assignments</Link>
                  <form action={setClassOpen}><input type="hidden" name="cohort_id" value={c.id} /><input type="hidden" name="open" value={String(!c.is_open)} /><button className="rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold hover:bg-slate-50">{c.is_open ? "Close joining" : "Reopen joining"}</button></form>
                </div>
                <details className="mt-4 text-sm"><summary className="cursor-pointer font-semibold text-rose-700">Delete class</summary><form action={deleteClass} className="mt-2 flex gap-2"><input type="hidden" name="cohort_id" value={c.id} /><label className="sr-only" htmlFor={`del-${c.id}`}>Type delete to confirm</label><input id={`del-${c.id}`} name="confirm" required placeholder="Type delete" className="input-field min-w-0 flex-1 !py-2 text-sm" /><button className="rounded-xl bg-rose-600 px-4 text-sm font-semibold text-white">Delete</button></form></details>
              </li>
            );
          })}
        </ul>
      )}
    </WorkspaceShell>
  );
}
