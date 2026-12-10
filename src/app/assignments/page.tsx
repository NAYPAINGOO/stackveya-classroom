import type { Metadata } from "next";
import Link from "next/link";
import { ClipboardList } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { WorkspaceShell } from "@/components/workspace-shell";
import { submissionStatusLabel } from "@/lib/assignments";

export const metadata: Metadata = { title: "My assignments" };

export default async function AssignmentsPage() {
  const { supabase, user } = await requireUser();
  const [{ data: assignments, error }, { data: subs }] = await Promise.all([
    supabase.from("assignments").select("id,title,status,due_at,stage_number,cohorts(name)").in("status", ["published", "closed"]).order("due_at", { ascending: true, nullsFirst: false }),
    supabase.from("assignment_submissions").select("assignment_id,status,feedback").eq("student_id", user.id),
  ]);
  const rows = (assignments ?? []).map(a => ({ ...a, sub: (subs ?? []).find(s => s.assignment_id === a.id) }));
  const open = rows.filter(r => r.status === "published" && (!r.sub || ["draft", "returned"].includes(r.sub.status)));
  const rest = rows.filter(r => !open.includes(r));
  const Item = ({ r }: { r: (typeof rows)[number] }) => {
    const overdue = r.due_at && new Date(r.due_at) < new Date() && (!r.sub || ["draft", "returned"].includes(r.sub.status));
    return <li><Link href={`/assignments/${r.id}`} className="sv-card sv-card-hover block p-5">
      <div className="flex items-start justify-between gap-3"><h3 className="font-bold text-navy">{r.title}</h3><span className="rounded-full bg-pale px-2.5 py-0.5 text-xs font-bold text-navy">{r.status === "closed" && !r.sub ? "Closed" : submissionStatusLabel[r.sub?.status ?? "none"]}</span></div>
      <p className="mt-1 text-sm text-slate-600">{(r.cohorts as unknown as { name: string } | null)?.name}{r.stage_number ? ` · Stage ${r.stage_number}` : ""} · {r.due_at ? <span className={overdue ? "font-semibold text-rose-700" : ""}>Due {new Date(r.due_at).toLocaleString()}{overdue ? " (overdue)" : ""}</span> : "No due date"}</p>
      {r.sub?.status === "returned" && <p className="mt-2 text-sm font-semibold text-amber-900">Your lecturer asked for revisions.</p>}
    </Link></li>;
  };
  return (
    <WorkspaceShell title="My assignments" subtitle="Activities your lecturers have assigned. Drafts are private to you until you submit.">
      {error && <p role="alert" className="mb-5 rounded-xl bg-amber-50 p-4 text-sm text-amber-900">Assignments need migration 0006.</p>}
      {rows.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-10 text-center"><ClipboardList className="mx-auto text-indigo-500" size={32} /><p className="mt-3 font-semibold">No assignments yet</p><p className="mt-1 text-sm text-slate-500">Join your lecturer&apos;s class from the <Link href="/dashboard#classes" className="font-semibold text-indigo-700">dashboard</Link> to receive activities.</p></div>
      ) : (
        <div className="grid gap-8 lg:grid-cols-2">
          <section><h2 className="text-xl font-bold">To do ({open.length})</h2>{open.length ? <ul className="mt-4 space-y-3">{open.map(r => <Item key={r.id} r={r} />)}</ul> : <p className="mt-4 text-sm text-slate-500">Nothing to do right now.</p>}</section>
          <section><h2 className="text-xl font-bold">Submitted and closed ({rest.length})</h2>{rest.length ? <ul className="mt-4 space-y-3">{rest.map(r => <Item key={r.id} r={r} />)}</ul> : <p className="mt-4 text-sm text-slate-500">None yet.</p>}</section>
        </div>
      )}
    </WorkspaceShell>
  );
}
