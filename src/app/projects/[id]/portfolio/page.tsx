import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { WorkspaceShell } from "@/components/workspace-shell";
import { ReflectionForm } from "@/components/reflection-form";
import { loadPortfolioData } from "@/lib/portfolio-data";

const sections = [
  ["problem", "Problem"], ["audience", "Intended audience"],
  ["solution", "Solution and implementation"], ["challenges", "Challenges and decisions"],
  ["lessons", "What I learned"], ["next_steps", "Next improvements"],
] as const;

export default async function PortfolioPage({ params, searchParams }: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ message?: string }>;
}) {
  const { id } = await params;
  const notice = await searchParams;
  const { supabase, user } = await requireUser();
  const data = await loadPortfolioData(supabase, user.id, id);
  if (!data) notFound();
  const { project, savedReflection, snapshot, latestRecord, tests } = data;
  return <WorkspaceShell title="Your portfolio story" subtitle={`Project: ${project.name}. Turn your real engineering decisions into an honest case study.`}>
    <Link href={`/projects/${id}`} className="mb-6 inline-block text-sm font-semibold text-indigo-700">← Back to project</Link>
    {notice.message && <p role="status" className="mb-5 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-800">{notice.message}</p>}
    <div className="mb-7 grid gap-4 sm:grid-cols-3"><div className="rounded-3xl bg-indigo-50 p-5"><p className="text-xs font-semibold text-indigo-700">Website testing</p><p className="mt-2 text-2xl font-bold">{tests.completed}/{tests.total}</p><p className="text-xs text-slate-600">Self-reported checks</p></div><div className="rounded-3xl bg-teal-50 p-5"><p className="text-xs font-semibold text-teal-700">Website URL</p><p className="mt-2 text-lg font-bold">{latestRecord ? "Recorded" : "Not recorded"}</p><p className="text-xs text-slate-600">No automatic live verification</p></div><div className="rounded-3xl bg-slate-100 p-5"><p className="text-xs font-semibold text-slate-600">Case study</p><p className="mt-2 text-lg font-bold">{savedReflection ? "Draft saved" : "Ready to write"}</p><p className="text-xs text-slate-600">Based on your own reflections</p></div></div>
    <div className="grid gap-7 2xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <ReflectionForm projectId={id} initial={savedReflection ?? {}} editable={project.status !== "archived"}/>
      <section className="h-fit rounded-3xl border border-slate-200 bg-white p-5 sm:p-7"><p className="text-xs font-bold uppercase tracking-widest text-indigo-700">Recruiter-ready narrative</p><h2 className="mt-2 text-2xl font-bold">Portfolio case study preview</h2>
        {snapshot ? <div className="mt-6 space-y-5"><p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-700">Website type: {snapshot.websiteType} · Roadmap: {snapshot.completedRoadmapStages}/{snapshot.totalRoadmapStages} · Tests: {snapshot.testChecks}/{snapshot.totalTestChecks}</p>{sections.map(([key, title]) => <div key={key}><h3 className="font-semibold text-slate-900">{title}</h3><p className="mt-2 whitespace-pre-line text-sm leading-7 text-slate-600">{snapshot.reflection[key]}</p></div>)}<div className="rounded-xl border border-teal-200 bg-teal-50 p-4"><h3 className="text-sm font-semibold">Published website</h3>{snapshot.deploymentUrl ? <a href={snapshot.deploymentUrl} target="_blank" rel="noopener noreferrer" className="mt-2 block break-all text-sm text-teal-800 underline">{snapshot.deploymentUrl}</a> : <p className="mt-2 text-sm text-slate-600">No link yet. Add it in Deployment Studio.</p>}</div><a href={`/api/projects/${id}/portfolio`} className="primary-btn inline-block">↓ Download case study (.md)</a><p className="text-xs leading-5 text-slate-500">Draft only. Add original screenshots and verified results before sharing. No fictitious metrics are generated.</p></div>
          : <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-7"><h3 className="font-semibold">Tell the story behind the project</h3><p className="mt-2 text-sm leading-7 text-slate-600">Complete all six reflection prompts and save to produce a downloadable Markdown case study. This is suitable for editing into a GitHub portfolio README or university reflection.</p><Link href={`/projects/${id}/deploy`} className="mt-4 inline-block text-sm font-bold text-indigo-700 underline">Review the deployment guide →</Link></div>}
      </section>
    </div>
  </WorkspaceShell>;
}
