import Link from "next/link";
import { notFound } from "next/navigation";
import { WorkspaceShell } from "@/components/workspace-shell";
import { requireUser } from "@/lib/auth";
import { completeLesson, submitQuiz } from "@/app/learn/actions";

type Content = { sections?: string[]; example?: string; exercise?: string };

export default async function LessonPage({ params, searchParams }: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ project?: string; message?: string; error?: string; quiz?: string }>;
}) {
  const { slug } = await params;
  const qs = await searchParams;
  const { supabase, user } = await requireUser();
  const [{ data: lesson }, { data: projects }] = await Promise.all([
    supabase.from("lessons").select("id,title,summary,content,module_id,learning_modules!inner(title,is_published)")
      .eq("slug", slug).eq("is_published", true).eq("learning_modules.is_published", true).maybeSingle(),
    supabase.from("projects").select("id,name").eq("user_id", user.id).eq("status", "active").order("updated_at", { ascending: false }),
  ]);
  if (!lesson) notFound();
  const selectedProject = projects?.find(p => p.id === qs.project) ?? projects?.[0];
  const [{ data: progress }, { data: quiz }] = await Promise.all([
    selectedProject ? supabase.from("lesson_progress").select("status,reflection,completed_at").eq("user_id", user.id).eq("lesson_id", lesson.id).eq("project_id", selectedProject.id).maybeSingle() : Promise.resolve({ data: null }),
    supabase.from("quizzes").select("id,title").eq("lesson_id", lesson.id).eq("is_published", true).maybeSingle(),
  ]);
  const [{ data: questions }, { data: attempt }] = await Promise.all([
    quiz ? supabase.from("quiz_questions").select("id,question,options,position").eq("quiz_id", quiz.id).order("position") : Promise.resolve({ data: null }),
    quiz && qs.quiz === "done" ? supabase.from("quiz_attempts").select("score,total,submitted_at").eq("user_id", user.id).eq("quiz_id", quiz.id).order("submitted_at", { ascending: false }).limit(1).maybeSingle() : Promise.resolve({ data: null }),
  ]);
  const content = (lesson.content ?? {}) as Content;
  const moduleTitle = (lesson.learning_modules as unknown as { title: string }).title;
  return <WorkspaceShell title={lesson.title} subtitle={`${moduleTitle} · ${lesson.summary}`}>
    <Link href="/learn" className="mb-6 inline-block text-sm font-semibold text-indigo-700">← All lessons</Link>
    <div className="grid gap-6 xl:grid-cols-[1fr_300px]"><div className="space-y-6"><article className="rounded-3xl border border-slate-200 bg-white p-7 sm:p-9">
      <p className="text-xs font-bold uppercase tracking-widest text-indigo-700">The concept</p>
      {(content.sections ?? []).map((text, i) => <p key={i} className="mt-5 leading-8 text-slate-700">{text}</p>)}
      <div className="mt-8 rounded-2xl bg-indigo-50 p-5"><h2 className="font-semibold text-indigo-900">Worked example</h2><p className="mt-3 whitespace-pre-wrap break-words text-sm leading-7 text-slate-700">{content.example}</p></div>
      <div className="mt-5 rounded-2xl bg-teal-50 p-5"><h2 className="font-semibold text-teal-900">Try it yourself</h2><p className="mt-3 text-sm leading-7 text-slate-700">{content.exercise}</p></div>
    </article>
    {quiz && !!questions?.length && <section className="rounded-3xl border border-slate-200 bg-white p-7"><p className="text-xs font-bold uppercase tracking-widest text-indigo-700">Knowledge check</p><h2 className="mt-2 text-xl font-semibold">{quiz.title}</h2><p className="mt-2 text-sm text-slate-600">Answers are graded in the database; the correct answer is never sent to your browser before grading.</p>
      {attempt && <p role="status" className="mt-5 rounded-xl bg-emerald-50 p-4 font-semibold text-emerald-800">Latest recorded result: {attempt.score} of {attempt.total} correct</p>}
      {selectedProject ? <form action={submitQuiz} className="mt-6 space-y-6"><input type="hidden" name="quiz_id" value={quiz.id}/><input type="hidden" name="project_id" value={selectedProject.id}/><input type="hidden" name="slug" value={slug}/>{questions.map(q => <fieldset key={q.id}><legend className="font-semibold">{q.position}. {q.question}</legend><div className="mt-3 space-y-2">{(Array.isArray(q.options) ? q.options : []).map((option, i) => <label key={i} className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 p-3 text-sm hover:bg-indigo-50"><input type="radio" name={`answer_${q.position}`} value={i} required className="mt-1"/>{String(option)}</label>)}</div></fieldset>)}<button className="primary-btn">Submit answers</button></form> : <p className="mt-4 text-sm">Create a project to take the quiz.</p>}
    </section>}</div>
    <aside><div className="rounded-3xl border border-slate-200 bg-white p-6"><h2 className="text-lg font-semibold">Save your learning</h2><p className="mt-2 text-sm leading-6 text-slate-600">Write what you learned and mark the lesson complete for your active project.</p>
      {projects?.length ? <><form method="get" className="mt-5"><label htmlFor="project" className="block text-sm font-semibold">Active project</label><select id="project" name="project" defaultValue={selectedProject?.id} className="input-field mt-2 w-full">{projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</select><button className="mt-2 text-sm font-semibold text-indigo-700">Choose project</button></form>
      {qs.message && <p role="status" className="mt-4 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800">{qs.message}</p>}{qs.error && <p role="alert" className="mt-4 rounded-xl bg-rose-50 p-3 text-sm text-rose-800">{qs.error}</p>}
      <form action={completeLesson} className="mt-5 space-y-3"><input type="hidden" name="lesson_id" value={lesson.id}/><input type="hidden" name="slug" value={slug}/><input type="hidden" name="project_id" value={selectedProject?.id}/><label htmlFor="reflection" className="block text-sm font-semibold">My reflection (optional)</label><textarea id="reflection" name="reflection" rows={5} maxLength={1000} defaultValue={progress?.reflection ?? ""} className="input-field w-full" placeholder="One thing I learned…"/><button className="primary-btn w-full">{progress?.status === "completed" ? "Update reflection" : "Mark lesson complete"}</button></form>{progress?.status === "completed" && <p className="mt-3 text-xs font-semibold text-emerald-700">✓ Completed for this project</p>}</> : <Link href="/projects/new" className="mt-4 inline-block font-semibold text-indigo-700">Create a project →</Link>}
    </div></aside></div>
  </WorkspaceShell>;
}
