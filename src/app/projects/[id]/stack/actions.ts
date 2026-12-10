"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { stackLayers, validateStack } from "@/content/stack";

export async function saveStack(formData: FormData) {
  const projectId = String(formData.get("project_id") ?? "");
  if (!/^[0-9a-f-]{36}$/i.test(projectId)) redirect("/dashboard");
  const intent = formData.get("intent") === "submit" ? "submitted" : "draft";
  const choices: Record<string, string> = {}; const reasons: Record<string, string> = {};
  for (const layer of stackLayers) {
    choices[layer.key] = String(formData.get(`choice_${layer.key}`) ?? "");
    const reason = String(formData.get(`reason_${layer.key}`) ?? "").trim();
    if (reason) reasons[layer.key] = reason.slice(0, 500);
  }
  const back = (k: string, m: string) => redirect(`/projects/${projectId}/stack?${k}=${encodeURIComponent(m)}`);
  const check = validateStack(choices, reasons);
  if (!check.ok) back("error", check.error);
  const { supabase, user } = await requireUser();
  const { data: project } = await supabase.from("projects").select("id").eq("id", projectId).eq("user_id", user.id).maybeSingle();
  if (!project) redirect("/dashboard");
  // Any edit resets review fields; an approved stack must be re-submitted after changes.
  const { error } = await supabase.from("project_stacks").upsert({
    project_id: projectId, user_id: user.id, choices, reasons, status: intent,
    lecturer_comment: "", reviewed_by: null, reviewed_at: null, updated_at: new Date().toISOString(),
  }, { onConflict: "project_id" });
  if (error) back("error", "Could not save the stack. Check that migration 0006 is applied.");
  revalidatePath(`/projects/${projectId}/workspace`);
  back("message", intent === "submitted" ? "Stack submitted. Your lecturer can now review it." : "Draft saved.");
}
