import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { WorkspaceShell } from "@/components/workspace-shell";
import { LaunchChecklist } from "@/components/launch-checklist";
import { TEST_CHECKLIST } from "@/lib/deployment";

export default async function TestPage({ params, searchParams }: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ message?: string; error?: string }>;
}) {
  const { id } = await params;
  const notice = await searchParams;
  const { supabase, user } = await requireUser();
  const [{ data: project }, { data: checks, error }] = await Promise.all([
    supabase.from("projects").select("id,name,status").eq("id", id).eq("user_id", user.id).maybeSingle(),
    supabase.from("deployment_checklists").select("item_key,completed,notes")
      .eq("project_id", id).eq("user_id", user.id).like("item_key", "test.%"),
  ]);
  if (!project) notFound();
  if (error) throw new Error("Could not load testing checklist. Check your Supabase setup.");
  return <WorkspaceShell title="Website Test Studio" subtitle={`Project: ${project.name}. Test the real HTML/CSS website before publishing.`}>
    <Link href={`/projects/${id}`} className="mb-6 inline-block text-sm font-semibold text-indigo-700">← Back to project</Link>
    {notice.message && <p role="status" className="mb-5 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-800">{notice.message}</p>}
    {notice.error && <p role="alert" className="mb-5 rounded-xl bg-rose-50 p-4 text-sm text-rose-800">{notice.error}</p>}
    <section className="mb-7 grid gap-4 md:grid-cols-3">
      <div className="rounded-3xl bg-[#213147] p-6 text-white md:col-span-2"><p className="text-xs font-bold uppercase tracking-widest text-teal-300">Step 1 · Verify</p><h2 className="mt-2 text-2xl font-bold">Make the website work for real people</h2><p className="mt-3 text-sm leading-7 text-slate-200">Check small screens, keyboard navigation, content, exports and privacy. Write down actual observations in the checklist below.</p><Link href={`/projects/${id}/lab`} className="mt-5 inline-block rounded-xl bg-white px-5 py-3 text-sm font-bold text-indigo-800">Open Code Lab & preview →</Link></div>
      <div className="rounded-3xl border border-indigo-200 bg-indigo-50 p-6"><p className="text-xs font-bold uppercase tracking-widest text-indigo-700">Step 2 · Publish</p><h2 className="mt-2 text-xl font-bold">When tests pass</h2><p className="mt-3 text-sm leading-6 text-slate-600">Download your website ZIP, then follow the guided hosting workflow.</p><Link href={`/projects/${id}/deploy`} className="mt-5 inline-block text-sm font-bold text-indigo-700 underline">Go to deployment guide →</Link></div>
    </section>
    <LaunchChecklist projectId={id} items={TEST_CHECKLIST} rows={checks ?? []} editable={project.status !== "archived"}/>
  </WorkspaceShell>;
}
