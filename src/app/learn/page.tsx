import Link from "next/link";
import { WorkspaceShell } from "@/components/workspace-shell";
import { requireUser } from "@/lib/auth";

export default async function LearningLibraryPage() {
  const { supabase, user } = await requireUser();
  const [{ data: modules, error }, { data: lessons }, { data: progress }, { data: projects }] = await Promise.all([
    supabase.from("learning_modules").select("id,slug,title,description,position").eq("is_published", true).order("position"),
    supabase.from("lessons").select("id,module_id,slug,title,summary,position").eq("is_published", true).order("position"),
    supabase.from("lesson_progress").select("lesson_id,status").eq("user_id", user.id).eq("status", "completed"),
    supabase.from("projects").select("id,name").eq("user_id", user.id).eq("status", "active").limit(1),
  ]);
  if (error) throw new Error("Unable to load the learning library.");
  const projectId = projects?.[0]?.id;
  const completed = new Set(progress?.map(p => p.lesson_id) ?? []);
  return <WorkspaceShell title="Your learning library" subtitle="Short lessons that explain what you are building and why. Your exercises connect to an active website project.">
    {!projectId && <div className="mb-6 rounded-xl bg-amber-50 p-4 text-sm text-amber-900">To save lesson progress or take quizzes, <Link className="font-semibold underline" href="/projects/new">create a project first</Link>.</div>}
    <div className="grid gap-5 lg:grid-cols-2">{(modules ?? []).map(module => <section key={module.id} className="rounded-3xl border border-slate-200 bg-white p-7"><p className="text-xs font-bold uppercase tracking-widest text-indigo-700">Stage {module.position}</p><h2 className="mt-2 text-2xl font-semibold">{module.title}</h2><p className="mt-2 text-sm text-slate-600">{module.description}</p><ul className="mt-6 space-y-3">{(lessons ?? []).filter(lesson => lesson.module_id === module.id).map(lesson => <li key={lesson.id} className="rounded-xl border border-slate-100 bg-slate-50 p-4"><Link href={`/learn/${lesson.slug}${projectId ? `?project=${projectId}` : ""}`} className="font-semibold text-indigo-700 hover:underline">{completed.has(lesson.id) ? "✓ " : "↗ "}{lesson.title}</Link><p className="mt-1 text-sm text-slate-600">{lesson.summary}</p></li>)}</ul></section>)}</div>
  </WorkspaceShell>;
}
