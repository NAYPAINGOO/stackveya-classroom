"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { parseSubmissionForm } from "@/lib/assignments";

/** Saves a draft or submits. Allowed only while the assignment is published and the work is a draft or returned (enforced by RLS too). */
export async function saveSubmission(formData: FormData) {
  const assignmentId = String(formData.get("assignment_id") ?? "");
  if (!/^[0-9a-f-]{36}$/i.test(assignmentId)) redirect("/assignments");
  const back = (k: "message" | "error", m: string): never => redirect(`/assignments/${assignmentId}?${k}=${encodeURIComponent(m)}`);
  const parsed = parseSubmissionForm(formData);
  if (!parsed.ok) back("error", parsed.error);
  const { response_text, links } = parsed as Extract<typeof parsed, { ok: true }>;
  const submit = formData.get("intent") === "submit";
  const { supabase, user } = await requireUser();
  const { data: asg } = await supabase.from("assignments").select("id,status").eq("id", assignmentId).maybeSingle();
  if (!asg) redirect("/assignments");
  if (asg.status !== "published") back("error", "This assignment is closed for submissions.");
  const now = new Date().toISOString();
  const { data: existing } = await supabase.from("assignment_submissions").select("id,status,attempt").eq("assignment_id", assignmentId).eq("student_id", user.id).maybeSingle();
  if (submit && !response_text && links.length === 0) {
    const { count } = existing ? await supabase.from("evidence_files").select("id", { count: "exact", head: true }).eq("submission_id", existing.id) : { count: 0 };
    if (!count) back("error", "Add a response, a link or a file before submitting.");
  }
  if (!existing) {
    const { error } = await supabase.from("assignment_submissions").insert({ assignment_id: assignmentId, student_id: user.id, response_text, links, status: submit ? "submitted" : "draft", submitted_at: submit ? now : null, updated_at: now });
    if (error) back("error", "Could not save. You may not be assigned to this activity.");
  } else {
    if (!["draft", "returned"].includes(existing.status)) back("error", "This work has already been submitted.");
    const resubmitting = existing.status === "returned" && submit;
    const { error } = await supabase.from("assignment_submissions").update({
      response_text, links, updated_at: now,
      status: submit ? "submitted" : "draft",
      submitted_at: submit ? now : null, attempt: resubmitting ? existing.attempt + 1 : existing.attempt,
    }).eq("id", existing.id).eq("student_id", user.id);
    if (error) back("error", "Could not save your work.");
  }
  revalidatePath("/assignments");
  back("message", submit ? "Submitted. Your lecturer will review it." : "Draft saved. Only you can see drafts.");
}
