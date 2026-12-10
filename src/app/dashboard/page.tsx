import Link from "next/link";
import { ArrowRight, Award, BookMarked, BookOpen, CheckCircle2, ExternalLink, FolderPlus, GitBranch, Globe, Layers3, Map, Target, Users } from "lucide-react";
import { redirect } from "next/navigation";
import { hasCompletedOnboarding, requireUser } from "@/lib/auth";
import { WorkspaceShell } from "@/components/workspace-shell";
import { progressPercentage } from "@/lib/learning";
import { milestoneProgress } from "@/lib/pbl";
import { stagePercent, type StageProgressRow } from "@/lib/stage-progress";
import { stages } from "@/content/stages";
import { joinClass, leaveClass } from "@/app/dashboard/actions";
import { websiteTypeLabel } from "@/content/website-types";

type Search = { q?: string; status?: string; message?: string; error?: string };

export default async function DashboardPage({ searchParams }: { searchParams: Promise<Search> }) {
  const { supabase, user } = await requireUser();
  const { complete, profile } = await hasCompletedOnboarding(user.id, supabase);
  if (!complete) redirect("/onboarding");
  const params = await searchParams;
  const [{ data: projects, error }, stageResult, milestoneResult, journalResult, lessonsResult, quizResult, classResult] = await Promise.all([
    supabase.from("projects").select("id,name,website_type,status,updated_at,last_visited_step,repository_url").eq("user_id", user.id).order("updated_at", { ascending: false }),
    supabase.from("stage_progress").select("stage_slug,completed_items,quiz_score,quiz_total,completed_at").eq("user_id", user.id),
    supabase.from("pbl_milestones").select("project_id,status").eq("user_id", user.id),
    supabase.from("ai_journal_entries").select("id", { count: "exact", head: true }).eq("user_id", user.id),
    supabase.from("lesson_progress").select("id", { count: "exact", head: true }).eq("user_id", user.id).eq("status", "completed"),
    supabase.from("quiz_attempts").select("score,total").eq("user_id", user.id),
    supabase.from("cohort_members").select("cohort_id,joined_at,cohorts(name)").eq("user_id", user.id),
  ]);
  const [{ data: dueAssignments }, { data: mySubs }] = await Promise.all([
    supabase.from("assignments").select("id,title,due_at,milestone_key").eq("status", "published").order("due_at", { ascending: true, nullsFirst: false }).limit(20),
    supabase.from("assignment_submissions").select("assignment_id,status").eq("student_id", user.id),
  ]);
  const todo = (dueAssignments ?? []).filter(a => { const st = (mySubs ?? []).find(x => x.assignment_id === a.id)?.status; return !st || st === "draft" || st === "returned"; }).slice(0, 3);
  if (error) throw new Error("Could not load your projects. Please try again.");
  const migration5 = !stageResult.error && !milestoneResult.error;
  const projectIds = (projects ?? []).map(p => p.id);
  const [steps, deployments] = projectIds.length ? await Promise.all([
    supabase.from("roadmap_steps").select("project_id,status").in("project_id", projectIds).then(r => r.data ?? []),
    supabase.from("deployment_records").select("project_id,deployed_url,created_at").in("project_id", projectIds).order("created_at", { ascending: false }).then(r => r.data ?? []),
  ]) : [[], []];

  const stageRows = new globalThis.Map(((stageResult.data ?? []) as StageProgressRow[]).map(r => [r.stage_slug, r]));
  const stagePercents = stages.map(s => ({ stage: s, percent: stagePercent(s.slug, stageRows.get(s.slug)?.completed_items ?? []), row: stageRows.get(s.slug) }));
  const overall = Math.round(stagePercents.reduce((sum, s) => sum + s.percent, 0) / stages.length);
  const completedStages = stagePercents.filter(s => s.percent === 100).length;
  const nextStage = stagePercents.find(s => s.percent < 100);
  const upcoming = nextStage ? nextStage.stage.learn.map((label, i) => ({ label, key: `learn-${i}` })).filter(item => !(nextStage.row?.completed_items ?? []).includes(item.key)).slice(0, 3) : [];
  const quizzes = stagePercents.filter(s => s.row?.quiz_total);
  const milestones = milestoneResult.data ?? [];
  const journalCount = journalResult.count ?? 0;
  const deployed = deployments.length > 0;

  const achievements = [
    { label: "First stage completed", earned: completedStages >= 1 },
    { label: "Halfway through the Learning Path", earned: completedStages >= 5 },
    { label: "All ten stages completed", earned: completedStages === 10 },
    { label: "First PBL milestone", earned: milestones.some(m => m.status === "completed") },
    { label: "Reflective AI user (5 journal entries)", earned: journalCount >= 5 },
    { label: "Website deployed", earned: deployed },
  ];

  const search = params.q?.trim().toLowerCase() ?? "";
  const selected = params.status === "archived" ? "archived" : params.status === "completed" ? "completed" : "active";
  const filtered = (projects ?? []).filter(p => p.status === selected && p.name.toLowerCase().includes(search));
  const name = profile.display_name || user.email?.split("@")[0] || "learner";
  const classes = (classResult.data ?? []) as unknown as { cohort_id: string; joined_at: string; cohorts: { name: string } | null }[];

  return <WorkspaceShell title={`Welcome back, ${name}`} subtitle="Your learning progress, PBL projects and evidence, saved in your private workspace.">
    {params.message && <p role="status" className="mb-6 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-800">{params.message}</p>}
    {params.error && <p role="alert" className="mb-6 rounded-xl bg-rose-50 p-4 text-sm text-rose-800">{params.error}</p>}
    {!migration5 && <p role="alert" className="mb-6 rounded-xl bg-amber-50 p-4 text-sm text-amber-900">Learning Path progress, PBL milestones and the AI journal need <code>supabase/migrations/0005_learning_platform.sql</code>. Ask your administrator to apply it.</p>}

    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <Stat icon={<Map size={19}/>} value={`${overall}%`} label="Learning Path progress"/>
      <Stat icon={<CheckCircle2 size={19}/>} value={`${completedStages}/10`} label="Stages completed"/>
      <Stat icon={<BookOpen size={19}/>} value={String(lessonsResult.count ?? 0)} label="Lessons completed"/>
      <Stat icon={<BookMarked size={19}/>} value={String(journalCount)} label="AI journal entries" href="/journal"/>
    </div>

    <div className="mt-8 grid gap-6 xl:grid-cols-[1.5fr_1fr]">
      <section className="sv-card p-6">
        <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-xl font-bold">Ten development stages</h2><Link href="/learning-path" className="text-sm font-semibold text-indigo-700">Open Learning Path →</Link></div>
        <ol className="mt-5 grid gap-2.5 sm:grid-cols-2">
          {stagePercents.map(({ stage, percent }) => (
            <li key={stage.slug}><Link href={`/learning-path/${stage.slug}`} className="block rounded-xl border border-slate-200 p-3 hover:border-indigo-300">
              <span className="flex items-center justify-between gap-2 text-sm"><span className="font-semibold text-navy">{stage.number}. {stage.shortTitle}</span><span className="text-xs font-bold text-slate-500">{percent}%</span></span>
              <span className="mt-2 block h-1.5 overflow-hidden rounded-full bg-slate-100"><span className={`block h-full rounded-full ${percent === 100 ? "bg-sage" : "bg-terracotta"}`} style={{ width: `${percent}%` }}/></span>
            </Link></li>
          ))}
        </ol>
      </section>
      <div className="space-y-6">
        <section className="rounded-3xl bg-navy p-6 text-white">
          <p className="text-xs font-bold uppercase tracking-widest text-peach">Study next (Learning Path)</p>
          {nextStage ? <>
            <h2 className="mt-2 text-xl font-bold !text-white">Stage {nextStage.stage.number}: {nextStage.stage.title}</h2>
            {upcoming.length > 0 && <ul className="mt-3 space-y-1.5 text-sm text-white/80">{upcoming.map(u => <li key={u.key}>• {u.label}</li>)}</ul>}
            <Link href={`/learning-path/${nextStage.stage.slug}`} className="primary-btn mt-5 !py-2.5 text-sm">Continue learning <ArrowRight size={16}/></Link>
          </> : <p className="mt-2 text-lg font-bold">You have completed all ten stages. Well done.</p>}
        </section>
        <section className="sv-card p-6">
          <h2 className="text-lg font-bold">PBL work due next</h2>
          {todo.length ? <ul className="mt-3 space-y-2 text-sm">{todo.map(a => <li key={a.id}><Link href={`/assignments/${a.id}`} className="font-semibold text-indigo-700 hover:underline">{a.title}</Link><span className="block text-xs text-slate-500">{a.due_at ? `Due ${new Date(a.due_at).toLocaleString()}` : "No due date"}</span></li>)}</ul> : <p className="mt-2 text-sm text-slate-500">No assigned work due. Continue your next PBL milestone in the workspace.</p>}
          <Link href="/assignments" className="mt-3 inline-block text-sm font-semibold text-indigo-700">All assignments →</Link>
        </section>
        <section className="sv-card p-6">
          <h2 className="flex items-center gap-2 text-lg font-bold"><Target size={18} className="text-terracotta"/>Knowledge checks</h2>
          {quizzes.length ? <ul className="mt-3 space-y-1.5 text-sm">{quizzes.map(q => <li key={q.stage.slug} className="flex justify-between gap-2"><span className="text-slate-700">Stage {q.stage.number}: {q.stage.shortTitle}</span><span className="font-bold text-navy">{q.row?.quiz_score}/{q.row?.quiz_total}</span></li>)}</ul> : <p className="mt-2 text-sm text-slate-500">No stage knowledge checks taken yet.</p>}
          {(quizResult.data?.length ?? 0) > 0 && <p className="mt-3 text-xs text-slate-500">Plus {quizResult.data!.length} lesson quiz attempt(s) in the lesson library.</p>}
        </section>
      </div>
    </div>

    <section className="sv-card mt-6 p-6">
      <h2 className="flex items-center gap-2 text-lg font-bold"><Award size={19} className="text-terracotta"/>Learning achievements</h2>
      <ul className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">{achievements.map(a => <li key={a.label} className={`flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold ${a.earned ? "bg-teal-50 text-teal-800" : "bg-slate-50 text-slate-500"}`}>{a.earned ? <CheckCircle2 size={17}/> : <span className="h-4 w-4 rounded-full border-2 border-slate-300"/>}{a.label}</li>)}</ul>
    </section>

    <div className="mt-10 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between"><div><h2 className="text-2xl font-bold">Your PBL projects</h2><p className="mt-1 text-sm text-slate-500">Each project has a PBL Workspace with sixteen milestones.</p></div><Link className="primary-btn" href="/projects/new">+ Start a project</Link></div>
    <form method="get" className="mt-6 flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row">
      <label className="sr-only" htmlFor="project-search">Search projects</label><input id="project-search" name="q" defaultValue={params.q ?? ""} placeholder="Search project names" className="input-field min-w-0 flex-1"/>
      <label className="sr-only" htmlFor="status-filter">Project status</label><select className="input-field" name="status" id="status-filter" defaultValue={selected}><option value="active">Active</option><option value="completed">Completed</option><option value="archived">Archived</option></select>
      <button className="rounded-xl border border-slate-200 px-5 py-2.5 font-semibold hover:bg-slate-50">Filter</button>
    </form>
    {filtered.length === 0 ? <div className="mt-6 rounded-3xl border border-dashed border-slate-300 bg-white p-10 text-center"><FolderPlus className="mx-auto text-indigo-500" size={34}/><h3 className="mt-4 text-lg font-semibold">No matching projects yet</h3><p className="mt-2 text-slate-500">Create your first project, or browse the <Link href="/pbl-projects" className="font-semibold text-indigo-700">PBL project ideas</Link>.</p><Link href="/projects/new" className="mt-5 inline-flex font-semibold text-indigo-700">Plan a website →</Link></div>
      : <div className="mt-6 grid gap-5 lg:grid-cols-2">{filtered.map(project => {
        const roadmap = progressPercentage(steps.filter(step => step.project_id === project.id));
        const ms = milestoneProgress(milestones.filter(m => m.project_id === project.id));
        const deployment = deployments.find(d => d.project_id === project.id);
        return <article key={project.id} className="sv-card p-6">
          <div className="flex items-start justify-between gap-4"><div><p className="text-xs font-semibold uppercase tracking-widest text-indigo-700">{websiteTypeLabel(project.website_type)} · {project.status}</p><h3 className="mt-2 text-xl font-semibold">{project.name}</h3></div><span className="rounded-xl bg-indigo-50 px-3 py-2 text-sm font-bold text-indigo-700">{ms.percent}%</span></div>
          <p className="mt-5 text-xs font-semibold text-slate-500">PBL milestones · {ms.completed}/{ms.total}</p>
          <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-terracotta" style={{ width: `${ms.percent}%` }}/></div>
          <p className="mt-3 text-xs text-slate-500">Optional static-site practice: {roadmap}% (not counted above)</p>
          <div className="mt-4 space-y-1.5 text-sm">
            <p className="flex items-center gap-2 text-slate-600"><GitBranch size={15}/>{project.repository_url ? <a href={project.repository_url} target="_blank" rel="noopener noreferrer" className="truncate text-indigo-700 underline">{project.repository_url.replace(/^https:\/\//, "")}</a> : <span>No repository linked</span>}</p>
            <p className="flex items-center gap-2 text-slate-600"><Globe size={15}/>{deployment?.deployed_url ? <a href={deployment.deployed_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 truncate text-indigo-700 underline">{deployment.deployed_url.replace(/^https:\/\//, "")}<ExternalLink size={12}/></a> : <span>Not deployed yet</span>}</p>
          </div>
          <div className="mt-5 flex flex-wrap gap-3"><Link href={`/projects/${project.id}/workspace`} className="primary-btn !py-2 text-sm">PBL Workspace</Link><Link href={`/projects/${project.id}`} className="inline-flex items-center gap-1 rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-navy hover:bg-slate-50">Project tools<ArrowRight size={15}/></Link></div>
        </article>;
      })}</div>}

    <section id="classes" className="sv-card mt-10 scroll-mt-24 p-6">
      <h2 className="flex items-center gap-2 text-xl font-bold"><Users size={20} className="text-sage"/>Your classes</h2>
      <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">Join your lecturer&apos;s class with the code they give you. While you are a member, that lecturer can <strong>read</strong> your projects, PBL milestones and evidence links, Learning Path progress, knowledge-check scores, deployment links and AI journal entries, and can leave feedback. They cannot edit your work. You can leave at any time.</p>
      {classes.length > 0 && <ul className="mt-4 space-y-2">{classes.map(c => <li key={c.cohort_id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 p-3"><span><span className="font-semibold text-navy">{c.cohorts?.name ?? "Class"}</span><span className="ml-2 text-xs text-slate-500">joined {new Date(c.joined_at).toLocaleDateString()}</span></span><form action={leaveClass}><input type="hidden" name="cohort_id" value={c.cohort_id}/><button className="text-sm font-semibold text-rose-700 hover:underline">Leave class</button></form></li>)}</ul>}
      <form action={joinClass} className="mt-4 flex max-w-md gap-2"><label htmlFor="class-code" className="sr-only">Class code</label><input id="class-code" name="code" required minLength={6} maxLength={12} placeholder="Class code, e.g. 7F3A9C21" className="input-field min-w-0 flex-1 uppercase"/><button className="primary-btn !py-2.5 text-sm">Join class</button></form>
    </section>

    <p className="mt-8 flex items-center gap-2 text-xs text-slate-500"><Layers3 size={14}/>{(projects ?? []).length} project(s) in total.</p>
  </WorkspaceShell>;
}

function Stat({ icon, label, value, href }: { icon: React.ReactNode; label: string; value: string; href?: string }) {
  const body = <><span className="text-terracotta">{icon}</span><p className="mt-4 text-3xl font-extrabold text-navy">{value}</p><p className="mt-1 text-sm text-slate-500">{label}</p></>;
  return href ? <Link href={href} className="sv-card sv-card-hover block p-6">{body}</Link> : <div className="sv-card p-6">{body}</div>;
}
