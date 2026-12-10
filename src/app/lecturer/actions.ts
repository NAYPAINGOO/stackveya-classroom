"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireLecturer } from "@/lib/auth";
import { milestoneKeys } from "@/lib/pbl";

const uuid = /^[a-f\d-]{36}$/i;
const go = (path: string, key: "message" | "error", text: string) => redirect(`${path}${path.includes("?") ? "&" : "?"}${key}=${encodeURIComponent(text)}`);

export async function createClass(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  if (name.length < 2 || name.length > 100) go("/lecturer", "error", "Class name must be 2–100 characters.");
  const { supabase, user } = await requireLecturer();
  const { error } = await supabase.from("cohorts").insert({ lecturer_id: user.id, name });
  if (error) go("/lecturer", "error", "Could not create the class. Check that migration 0005 has been applied.");
  revalidatePath("/lecturer");
  go("/lecturer", "message", `Class "${name}" created. Share its code with your students.`);
}

export async function setClassOpen(formData: FormData) {
  const id = String(formData.get("cohort_id") ?? "");
  const open = formData.get("open") === "true";
  if (!uuid.test(id)) redirect("/lecturer");
  const { supabase, user } = await requireLecturer();
  const { error } = await supabase.from("cohorts").update({ is_open: open }).eq("id", id).eq("lecturer_id", user.id);
  revalidatePath("/lecturer");
  go("/lecturer", error ? "error" : "message", error ? "Could not update the class." : open ? "Class reopened for joining." : "Class closed to new students.");
}

export async function deleteClass(formData: FormData) {
  const id = String(formData.get("cohort_id") ?? "");
  if (!uuid.test(id) || formData.get("confirm") !== "delete") go("/lecturer", "error", "Type delete to confirm.");
  const { supabase, user } = await requireLecturer();
  const { error } = await supabase.from("cohorts").delete().eq("id", id).eq("lecturer_id", user.id);
  revalidatePath("/lecturer");
  go("/lecturer", error ? "error" : "message", error ? "Could not delete the class." : "Class deleted. Students' own work is unaffected.");
}

export async function removeStudent(formData: FormData) {
  const cohortId = String(formData.get("cohort_id") ?? "");
  const studentId = String(formData.get("student_id") ?? "");
  if (!uuid.test(cohortId) || !uuid.test(studentId)) redirect("/lecturer");
  const { supabase } = await requireLecturer();
  const { error } = await supabase.from("cohort_members").delete().eq("cohort_id", cohortId).eq("user_id", studentId);
  revalidatePath(`/lecturer/classes/${cohortId}`);
  go(`/lecturer/classes/${cohortId}`, error ? "error" : "message", error ? "Could not remove the student." : "Student removed from the class.");
}

export async function giveFeedback(formData: FormData) {
  const cohortId = String(formData.get("cohort_id") ?? "");
  const studentId = String(formData.get("student_id") ?? "");
  const projectId = String(formData.get("project_id") ?? "");
  const key = String(formData.get("milestone_key") ?? "");
  const body = String(formData.get("body") ?? "").trim();
  if (![cohortId, studentId, projectId].every(v => uuid.test(v)) || !milestoneKeys.includes(key)) redirect("/lecturer");
  const back = `/lecturer/classes/${cohortId}/students/${studentId}`;
  if (body.length < 2 || body.length > 2000) go(back, "error", "Feedback must be 2–2,000 characters.");
  const { supabase, user } = await requireLecturer();
  const { error } = await supabase.from("milestone_feedback").insert({ project_id: projectId, student_id: studentId, lecturer_id: user.id, milestone_key: key, body });
  revalidatePath(back);
  go(back, error ? "error" : "message", error ? "Could not save feedback. The student may have left your class." : "Feedback saved. The student will see it in their PBL Workspace.");
}

export async function deleteFeedback(formData: FormData) {
  const id = String(formData.get("id") ?? "");
  const back = String(formData.get("back") ?? "/lecturer");
  if (!uuid.test(id) || !/^\/lecturer\/classes\/[a-f\d-]{36}\/students\/[a-f\d-]{36}$/i.test(back)) redirect("/lecturer");
  const { supabase, user } = await requireLecturer();
  await supabase.from("milestone_feedback").delete().eq("id", id).eq("lecturer_id", user.id);
  revalidatePath(back);
  go(back, "message", "Feedback removed.");
}

export async function reviewStack(formData: FormData) {
  const cohortId = String(formData.get("cohort_id") ?? ""); const studentId = String(formData.get("student_id") ?? ""); const projectId = String(formData.get("project_id") ?? "");
  if (![cohortId, studentId, projectId].every(v => uuid.test(v))) redirect("/lecturer");
  const back = `/lecturer/classes/${cohortId}/students/${studentId}`;
  const { supabase } = await requireLecturer();
  const approve = formData.get("approve") === "true";
  const { error } = await supabase.rpc("review_project_stack", { p_project: projectId, p_approve: approve, p_comment: String(formData.get("comment") ?? "").slice(0, 2000) });
  revalidatePath(back);
  go(back, error ? "error" : "message", error ? "Could not review the stack (it may no longer be submitted)." : approve ? "Stack approved." : "Changes requested.");
}
