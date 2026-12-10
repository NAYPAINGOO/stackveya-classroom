"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireLecturer } from "@/lib/auth";
import { parseAssignmentForm, statusTransitions, type AssignmentStatus } from "@/lib/assignments";

const uuid = /^[0-9a-f-]{36}$/i;
const to = (path: string, key: "message" | "error", text: string): never => redirect(`${path}${path.includes("?") ? "&" : "?"}${key}=${encodeURIComponent(text)}`);

/** Creates (no assignment_id) or updates an assignment in a class the lecturer owns. RLS enforces ownership too. */
export async function saveAssignment(formData: FormData) {
  const cohortId = String(formData.get("cohort_id") ?? "");
  const assignmentId = String(formData.get("assignment_id") ?? "");
  if (!uuid.test(cohortId) || (assignmentId && !uuid.test(assignmentId))) redirect("/lecturer");
  const back = assignmentId ? `/lecturer/assignments/${assignmentId}` : `/lecturer/classes/${cohortId}/assignments`;
  const parsed = parseAssignmentForm(formData);
  if (!parsed.ok) to(back, "error", parsed.error);
  const { values, targets } = parsed as Extract<typeof parsed, { ok: true }>;
  const { supabase, user } = await requireLecturer();
  const { data: cohort } = await supabase.from("cohorts").select("id").eq("id", cohortId).eq("lecturer_id", user.id).maybeSingle();
  if (!cohort) to("/lecturer", "error", "Class not found.");
  if (targets.length) {
    const { data: members } = await supabase.from("cohort_members").select("user_id").eq("cohort_id", cohortId).in("user_id", targets);
    if ((members ?? []).length !== targets.length) to(back, "error", "Some selected students are not in this class.");
  }
  const publish = formData.get("intent") === "publish";
  let id = assignmentId;
  if (assignmentId) {
    const { error } = await supabase.from("assignments").update({ ...values, updated_at: new Date().toISOString() }).eq("id", assignmentId).eq("lecturer_id", user.id);
    if (error) to(back, "error", "Could not save the assignment.");
  } else {
    const { data, error } = await supabase.from("assignments").insert({
      ...values, cohort_id: cohortId, lecturer_id: user.id, status: publish ? "published" : "draft", published_at: publish ? new Date().toISOString() : null,
    }).select("id").single();
    if (error || !data) to(back, "error", "Could not create the assignment. Check that migration 0006 is applied.");
    id = data!.id;
  }
  await supabase.from("assignment_targets").delete().eq("assignment_id", id);
  if (values.audience === "selected" && targets.length) {
    const { error } = await supabase.from("assignment_targets").insert(targets.map(user_id => ({ assignment_id: id, user_id })));
    if (error) to(`/lecturer/assignments/${id}`, "error", "Saved, but the selected students could not be assigned.");
  }
  revalidatePath(`/lecturer/classes/${cohortId}/assignments`);
  to(`/lecturer/assignments/${id}`, "message", assignmentId ? "Assignment updated." : publish ? "Assignment published to students." : "Draft saved. Publish it when ready.");
}

export async function setAssignmentStatus(formData: FormData) {
  const id = String(formData.get("assignment_id") ?? "");
  const next = String(formData.get("status") ?? "") as AssignmentStatus;
  if (!uuid.test(id)) redirect("/lecturer");
  const back = `/lecturer/assignments/${id}`;
  const { supabase, user } = await requireLecturer();
  const { data: current } = await supabase.from("assignments").select("status,published_at").eq("id", id).eq("lecturer_id", user.id).maybeSingle();
  if (!current) to("/lecturer", "error", "Assignment not found.");
  if (!statusTransitions[current!.status as AssignmentStatus]?.includes(next)) to(back, "error", `Cannot change from ${current!.status} to ${next}.`);
  const { error } = await supabase.from("assignments").update({
    status: next, updated_at: new Date().toISOString(), published_at: next === "published" ? (current!.published_at ?? new Date().toISOString()) : current!.published_at,
  }).eq("id", id).eq("lecturer_id", user.id);
  revalidatePath(back);
  to(back, error ? "error" : "message", error ? "Could not change the status." : `Assignment is now ${next}.`);
}

export async function reviewSubmissionAction(formData: FormData) {
  const submissionId = String(formData.get("submission_id") ?? "");
  const assignmentId = String(formData.get("assignment_id") ?? "");
  if (!uuid.test(submissionId) || !uuid.test(assignmentId)) redirect("/lecturer");
  const status = String(formData.get("decision") ?? "");
  if (!["returned", "accepted", "submitted"].includes(status)) redirect("/lecturer");
  const feedback = String(formData.get("feedback") ?? "").trim();
  if (status === "returned" && feedback.length < 5) to(`/lecturer/assignments/${assignmentId}/submissions/${submissionId}`, "error", "Explain what needs revising (at least 5 characters).");
  const { supabase } = await requireLecturer();
  const { error } = await supabase.rpc("review_submission", { p_submission: submissionId, p_status: status, p_feedback: feedback.slice(0, 4000), p_grade: String(formData.get("grade") ?? "").slice(0, 40) });
  revalidatePath(`/lecturer/assignments/${assignmentId}`);
  if (error) to(`/lecturer/assignments/${assignmentId}/submissions/${submissionId}`, "error", "Could not save the review.");
  to(`/lecturer/assignments/${assignmentId}`, "message", status === "returned" ? "Returned to the student for revision." : status === "accepted" ? "Submission accepted." : "Feedback saved.");
}
