"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { mergeEvidenceMetadata, milestoneSchema, parseEvidenceLines, repositoryUrlSchema } from "@/lib/pbl";

function back(projectId: string, key: string, message: string, anchor = "") {
  return `/projects/${encodeURIComponent(projectId)}/workspace?${key}=${encodeURIComponent(message)}${anchor ? `#${anchor}` : ""}`;
}

export async function saveMilestone(formData: FormData) {
  const projectId = String(formData.get("project_id") ?? "");
  const key = String(formData.get("milestone_key") ?? "");
  if (!/^[a-f\d-]{36}$/i.test(projectId)) redirect("/dashboard");
  const evidence = parseEvidenceLines(String(formData.get("evidence") ?? ""));
  if ("error" in evidence) redirect(back(projectId, "error", evidence.error, key));
  const parsed = milestoneSchema.safeParse({
    project_id: projectId, milestone_key: key,
    status: formData.get("status"), notes: String(formData.get("notes") ?? ""), evidence_links: evidence.links,
  });
  if (!parsed.success) redirect(back(projectId, "error", parsed.error.issues[0]?.message ?? "Check the milestone details.", key));
  const { supabase, user } = await requireUser();
  const { data: project } = await supabase.from("projects").select("id").eq("id", projectId).eq("user_id", user.id).maybeSingle();
  if (!project) redirect("/dashboard");
  const now = new Date().toISOString();
  const { data: previous } = await supabase.from("pbl_milestones").select("evidence_links")
    .eq("project_id", projectId).eq("milestone_key", parsed.data.milestone_key).maybeSingle();
  const { error } = await supabase.from("pbl_milestones").upsert({
    project_id: projectId, user_id: user.id, milestone_key: parsed.data.milestone_key, status: parsed.data.status,
    notes: parsed.data.notes, evidence_links: mergeEvidenceMetadata(parsed.data.evidence_links, previous?.evidence_links),
    completed_at: parsed.data.status === "completed" ? now : null, updated_at: now,
  }, { onConflict: "project_id,milestone_key" });
  if (error) redirect(back(projectId, "error", "Could not save the milestone. Check that migration 0005 has been applied.", key));
  revalidatePath("/dashboard");
  redirect(back(projectId, "message", "Milestone saved.", key));
}

export async function saveRepositoryUrl(formData: FormData) {
  const projectId = String(formData.get("project_id") ?? "");
  if (!/^[a-f\d-]{36}$/i.test(projectId)) redirect("/dashboard");
  const parsed = repositoryUrlSchema.safeParse(String(formData.get("repository_url") ?? "").trim());
  if (!parsed.success) redirect(back(projectId, "error", parsed.error.issues[0]?.message ?? "Enter a valid https:// URL.", "links"));
  const { supabase, user } = await requireUser();
  const { data, error } = await supabase.from("projects").update({ repository_url: parsed.data || null, updated_at: new Date().toISOString() })
    .eq("id", projectId).eq("user_id", user.id).select("id").maybeSingle();
  if (error || !data) redirect(back(projectId, "error", "Could not save the repository link.", "links"));
  revalidatePath("/dashboard");
  redirect(back(projectId, "message", "Repository link saved.", "links"));
}
