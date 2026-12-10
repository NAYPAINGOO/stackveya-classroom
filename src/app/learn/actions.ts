"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";

function lessonUrl(slug: string, projectId: string, key: string, message: string) {
  return `/learn/${encodeURIComponent(slug)}?project=${encodeURIComponent(projectId)}&${key}=${encodeURIComponent(message)}`;
}

async function verifyOwnProject(projectId: string) {
  const { supabase, user } = await requireUser();
  const { data } = await supabase.from("projects").select("id,status").eq("id", projectId).eq("user_id", user.id).maybeSingle();
  return { supabase, user, allowed: !!data && data.status === "active" };
}

export async function completeLesson(formData: FormData) {
  const slug = String(formData.get("slug") ?? "");
  const projectId = String(formData.get("project_id") ?? "");
  const lessonId = String(formData.get("lesson_id") ?? "");
  const reflection = String(formData.get("reflection") ?? "").trim();
  if (!/^[\w-]{2,100}$/.test(slug)) redirect("/learn");
  const { supabase, user, allowed } = await verifyOwnProject(projectId);
  if (!allowed) redirect(lessonUrl(slug, projectId, "error", "Select an active project to save progress."));
  if (reflection.length > 1000) redirect(lessonUrl(slug, projectId, "error", "Reflection must be under 1,000 characters."));
  const { data: lesson } = await supabase.from("lessons").select("id").eq("id", lessonId).eq("slug", slug).eq("is_published", true).maybeSingle();
  if (!lesson) redirect(lessonUrl(slug, projectId, "error", "Lesson not available."));
  const now = new Date().toISOString();
  const { error } = await supabase.from("lesson_progress").upsert({
    user_id: user.id, project_id: projectId, lesson_id: lessonId, status: "completed",
    reflection, started_at: now, completed_at: now, updated_at: now,
  }, { onConflict: "user_id,lesson_id,project_id" });
  if (error) redirect(lessonUrl(slug, projectId, "error", "Could not save lesson progress."));
  revalidatePath(`/projects/${projectId}`);
  redirect(lessonUrl(slug, projectId, "message", "Lesson completion saved."));
}

export async function submitQuiz(formData: FormData) {
  const slug = String(formData.get("slug") ?? "");
  const projectId = String(formData.get("project_id") ?? "");
  const quizId = String(formData.get("quiz_id") ?? "");
  if (!/^[\w-]{2,100}$/.test(slug)) redirect("/learn");
  const { supabase, allowed } = await verifyOwnProject(projectId);
  if (!allowed) redirect(lessonUrl(slug, projectId, "error", "Select an active project before taking the quiz."));
  const { data: questions, error } = await supabase.from("quiz_questions")
    .select("id,position").eq("quiz_id", quizId).order("position");
  if (error || !questions?.length) redirect(lessonUrl(slug, projectId, "error", "Quiz is not available."));
  const answers = questions.map(q => Number(formData.get(`answer_${q.position}`)));
  if (answers.some((a, i) => !formData.has(`answer_${questions[i].position}`) || !Number.isInteger(a) || a < 0 || a > 9)) {
    redirect(lessonUrl(slug, projectId, "error", "Please select an answer for every question."));
  }
  const { error: gradeError } = await supabase.rpc("grade_quiz", { p_quiz: quizId, p_answers: answers });
  if (gradeError) redirect(lessonUrl(slug, projectId, "error", "Could not grade your quiz. Try again."));
  redirect(lessonUrl(slug, projectId, "quiz", "done"));
}
