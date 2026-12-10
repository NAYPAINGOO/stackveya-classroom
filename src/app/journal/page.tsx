import type { Metadata } from "next";
import Link from "next/link";
import { BookMarked } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { WorkspaceShell } from "@/components/workspace-shell";
import { JournalForm } from "@/components/journal-form";
import { stages } from "@/content/stages";
import { deleteJournalEntry } from "@/app/journal/actions";

export const metadata: Metadata = { title: "AI Usage Journal" };

type Entry = { id: string; project_id: string | null; stage_number: number | null; problem: string; tool: string; prompt: string; output_summary: string; understanding: string; modifications: string; testing: string; learning: string; created_at: string };

export default async function JournalPage({ searchParams }: { searchParams: Promise<{ project?: string; message?: string; error?: string }> }) {
  const qs = await searchParams;
  const { supabase, user } = await requireUser();
  const [{ data: projects }, entriesResult] = await Promise.all([
    supabase.from("projects").select("id,name").eq("user_id", user.id).neq("status", "archived").order("updated_at", { ascending: false }),
    (() => {
      let q = supabase.from("ai_journal_entries").select("*").eq("user_id", user.id).order("created_at", { ascending: false }).limit(100);
      if (qs.project && /^[a-f\d-]{36}$/i.test(qs.project)) q = q.eq("project_id", qs.project);
      return q;
    })(),
  ]);
  const entries = (entriesResult.data ?? []) as Entry[];
  const projectName = (id: string | null) => projects?.find(p => p.id === id)?.name;
  const filtered = qs.project ? projectName(qs.project) : undefined;

  return (
    <WorkspaceShell title="AI Usage Journal" subtitle="Record every significant AI-assisted task: what you asked, what you got, what you changed and how you tested it. Your lecturer can read entries if you join their class.">
      {qs.message && <p role="status" className="mb-5 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-800">{qs.message}</p>}
      {qs.error && <p role="alert" className="mb-5 rounded-xl bg-rose-50 p-4 text-sm text-rose-800">{qs.error}</p>}
      {entriesResult.error && <p role="alert" className="mb-5 rounded-xl bg-amber-50 p-4 text-sm text-amber-900">The journal table is not available. Apply <code>supabase/migrations/0005_learning_platform.sql</code>.</p>}
      <div className="grid gap-8 xl:grid-cols-[1fr_1.1fr]">
        <section className="sv-card h-fit p-6 sm:p-7">
          <h2 className="text-xl font-bold">New entry</h2>
          <p className="mt-1 text-sm text-slate-500">Never paste passwords, API keys or personal data.</p>
          <div className="mt-5"><JournalForm projects={projects ?? []} stages={stages.map(s => ({ number: s.number, shortTitle: s.shortTitle }))} defaultProject={qs.project} /></div>
        </section>
        <section>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <h2 className="text-xl font-bold">{filtered ? `Entries for ${filtered}` : "Your entries"} <span className="text-slate-500">({entries.length})</span></h2>
            {qs.project && <Link href="/journal" className="text-sm font-semibold text-indigo-700">Show all projects</Link>}
          </div>
          {entries.length === 0 ? (
            <div className="mt-5 rounded-3xl border border-dashed border-slate-300 bg-white p-10 text-center"><BookMarked className="mx-auto text-indigo-500" size={32} /><p className="mt-3 font-semibold">No entries yet</p><p className="mt-1 text-sm text-slate-500">Your first entry could be the prompt you used to plan your project.</p></div>
          ) : (
            <ol className="mt-5 space-y-4">
              {entries.map(e => (
                <li key={e.id}>
                  <details className="sv-card p-5">
                    <summary className="cursor-pointer list-none">
                      <span className="flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-500"><span className="rounded-full bg-indigo-50 px-2 py-0.5 text-indigo-700">{e.tool}</span>{e.stage_number && <span>Stage {e.stage_number}</span>}{projectName(e.project_id) && <span>· {projectName(e.project_id)}</span>}<span>· {new Date(e.created_at).toLocaleDateString()}</span></span>
                      <span className="mt-2 block font-semibold text-navy">{e.problem}</span>
                    </summary>
                    <dl className="mt-4 space-y-3 border-t border-slate-200 pt-4 text-sm">
                      {([["Prompt", e.prompt], ["AI output", e.output_summary], ["What I understood", e.understanding], ["What I modified", e.modifications], ["How I tested it", e.testing], ["What I learned", e.learning]] as const).map(([label, value]) => <div key={label}><dt className="font-bold text-navy">{label}</dt><dd className="mt-0.5 whitespace-pre-line break-words text-slate-700">{value}</dd></div>)}
                    </dl>
                    <form action={deleteJournalEntry} className="mt-4"><input type="hidden" name="id" value={e.id} /><button className="text-xs font-semibold text-rose-700 hover:underline">Delete entry</button></form>
                  </details>
                </li>
              ))}
            </ol>
          )}
        </section>
      </div>
    </WorkspaceShell>
  );
}
