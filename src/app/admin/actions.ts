"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";

function back(message: string, kind: "message" | "error" = "error"): never {
  redirect(`/admin?${kind}=${encodeURIComponent(message)}`);
}

const id = z.uuid();
const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).min(2).max(80);

export async function saveModule(formData: FormData) {
  const { supabase } = await requireAdmin();
  const data = z.object({ slug, title: z.string().trim().min(2).max(120), description: z.string().trim().max(500), position: z.coerce.number<number>().int().min(1).max(100) })
    .safeParse(Object.fromEntries(formData));
  if (!data.success) back("Check the module name, slug, position and description.");
  const oldId = formData.get("id");
  const body = { ...data.data, is_published: formData.get("published") === "on", updated_at: new Date().toISOString() };
  const query = oldId && id.safeParse(oldId).success
    ? supabase.from("learning_modules").update(body).eq("id", String(oldId))
    : supabase.from("learning_modules").insert(body);
  const { error } = await query;
  if (error) back("Could not save module. Check for a duplicate slug.");
  revalidatePath("/learn"); revalidatePath("/admin");
  back("Module saved.", "message");
}

export async function saveLesson(formData: FormData) {
  const { supabase } = await requireAdmin();
  const data = z.object({
    module_id: id, slug, title: z.string().trim().min(2).max(120),
    summary: z.string().trim().min(5).max(500), position: z.coerce.number<number>().int().min(1).max(100),
    body: z.string().trim().min(20).max(5000), example: z.string().trim().min(5).max(3000),
    exercise: z.string().trim().min(5).max(3000),
  }).safeParse(Object.fromEntries(formData));
  if (!data.success) back("Provide a module, title, summary, lesson explanation, example and exercise.");
  const { body, example, exercise, ...fields } = data.data;
  const record = { ...fields, content: { sections: [body], example, exercise }, is_published: formData.get("published") === "on", updated_at: new Date().toISOString() };
  const oldId = formData.get("id");
  const query = oldId && id.safeParse(oldId).success
    ? supabase.from("lessons").update(record).eq("id", String(oldId))
    : supabase.from("lessons").insert(record);
  const { error } = await query;
  if (error) back("Could not save lesson. Check its slug and module.");
  revalidatePath("/learn"); revalidatePath("/admin");
  back("Lesson saved.", "message");
}

export async function saveQuiz(formData: FormData) {
  const { supabase } = await requireAdmin();
  const parsed = z.object({ lesson_id: id, title: z.string().trim().min(3).max(150) }).safeParse(Object.fromEntries(formData));
  if (!parsed.success) back("Choose a lesson and a title.");
  const oldId = formData.get("id");
  const query = oldId && id.safeParse(oldId).success
    ? supabase.from("quizzes").update({ ...parsed.data, is_published: formData.get("published") === "on" }).eq("id", String(oldId))
    : supabase.from("quizzes").insert({ ...parsed.data, is_published: formData.get("published") === "on" });
  const { error } = await query;
  if (error) back("Could not create quiz. Each lesson supports one quiz in this release.");
  revalidatePath("/admin");
  back("Quiz created.", "message");
}

export async function saveQuestion(formData: FormData) {
  const { supabase } = await requireAdmin();
  const parsed = z.object({ quiz_id: id, question: z.string().trim().min(8).max(1000),
    options: z.string().trim().min(5).max(2000), correct_option: z.coerce.number<number>().int().min(0).max(9),
    explanation: z.string().trim().min(5).max(1000), position: z.coerce.number<number>().int().min(1).max(30),
  }).safeParse(Object.fromEntries(formData));
  if (!parsed.success) back("Check the question, choices, answer index and explanation.");
  const { options, ...fields } = parsed.data;
  const choiceList = options.split(/\r?\n/).map(x => x.trim()).filter(Boolean);
  if (choiceList.length < 2 || choiceList.length > 10 || fields.correct_option >= choiceList.length) {
    back("Provide 2–10 choices, with an answer index that exists (starting from 0).");
  }
  const oldId = formData.get("id");
  const query = oldId && id.safeParse(oldId).success
    ? supabase.from("quiz_questions").update({ ...fields, options: choiceList }).eq("id", String(oldId))
    : supabase.from("quiz_questions").insert({ ...fields, options: choiceList });
  const { error } = await query;
  if (error) back("Could not add question. Ensure its position is unique in this quiz.");
  revalidatePath("/admin");
  back("Question added.", "message");
}

export async function saveTemplate(formData: FormData) {
  const { supabase } = await requireAdmin();
  const parsed = z.object({ slug, title: z.string().trim().min(2).max(120), description: z.string().trim().max(600),
    html: z.string().min(20).max(100000), css: z.string().max(100000),
  }).safeParse(Object.fromEntries(formData));
  if (!parsed.success) back("Provide a valid template title, slug and HTML (maximum 100 KB per file).");
  const record = { ...parsed.data, is_published: formData.get("published") === "on", updated_at: new Date().toISOString() };
  const oldId = formData.get("id");
  const query = oldId && id.safeParse(oldId).success
    ? supabase.from("site_templates").update(record).eq("id", String(oldId))
    : supabase.from("site_templates").insert(record);
  const { error } = await query;
  if (error) back("Unable to save template. Confirm the Stage 2 migration has been applied.");
  revalidatePath("/admin");
  back("Template saved.", "message");
}

export async function togglePublication(formData: FormData) {
  const { supabase } = await requireAdmin();
  const table = formData.get("table");
  const recordId = formData.get("id");
  if (typeof recordId !== "string" || !id.safeParse(recordId).success) back("Invalid record.");
  const allowed = ["learning_modules", "lessons", "quizzes", "site_templates"] as const;
  if (typeof table !== "string" || !allowed.includes(table as typeof allowed[number])) back("Invalid content type.");
  const { error } = await supabase.from(table as typeof allowed[number]).update({ is_published: formData.get("published") === "true" }).eq("id", recordId);
  if (error) back("Could not change publication status.");
  revalidatePath("/admin"); revalidatePath("/learn");
  back("Publication updated.", "message");
}

export async function deleteContent(formData: FormData) {
  const { supabase } = await requireAdmin();
  const table = formData.get("table");
  const recordId = formData.get("id");
  const allowed = ["learning_modules", "lessons", "quizzes", "quiz_questions", "site_templates"] as const;
  if (typeof table !== "string" || !allowed.includes(table as typeof allowed[number]) ||
      typeof recordId !== "string" || !id.safeParse(recordId).success || formData.get("confirmation") !== "DELETE") {
    back("To delete curriculum content, type DELETE exactly.");
  }
  const { error, data } = await supabase.from(table as typeof allowed[number]).delete().eq("id", recordId).select("id").maybeSingle();
  if (error || !data) back("No matching item was deleted. Check the content type and exact record.");
  revalidatePath("/admin"); revalidatePath("/learn");
  back("Content deleted permanently.", "message");
}

export async function setLecturerRole(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim();
  const grant = formData.get("grant") === "true";
  if (!z.email().safeParse(email).success) back("Enter a valid email address.");
  const { supabase } = await requireAdmin();
  const { error } = await supabase.rpc("admin_set_lecturer", { p_email: email, p_grant: grant });
  if (error) back("Could not update the role. Check the account exists and migration 0005 is applied.");
  revalidatePath("/admin");
  back(grant ? `Lecturer role granted to ${email}.` : `Lecturer role removed from ${email}.`, "message");
}

export async function resolveVideoReport(formData: FormData) {
  const id = String(formData.get("id") ?? "");
  if (!/^[0-9a-f-]{36}$/i.test(id)) back("Invalid report.");
  const { supabase, user } = await requireAdmin();
  const { error } = await supabase.from("video_reports").update({ status: "resolved", resolved_by: user.id, resolved_at: new Date().toISOString() }).eq("id", id);
  if (error) back("Could not resolve the report.");
  revalidatePath("/admin");
  back("Video report resolved.", "message");
}
