"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { makeBrief, makeRoadmap, projectSchema } from "@/lib/learning";

export type ProjectFormState = { error?: string };

export async function createProject(_previous: ProjectFormState, formData: FormData): Promise<ProjectFormState> {
  const parsed = projectSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Please check the project details." };
  const { supabase } = await requireUser();
  // Database RPC ensures the new project, brief and seven stages commit together.
  const { data, error } = await supabase.rpc("create_learner_project", {
    p_name: parsed.data.name,
    p_website_type: parsed.data.website_type,
    p_brief: makeBrief(parsed.data),
    p_steps: makeRoadmap(parsed.data),
  });
  if (error || typeof data !== "string") return { error: "Could not create your project. Please try again; if it keeps failing, ask your lecturer to check the database migrations." };
  revalidatePath("/dashboard");
  redirect(`/projects/${data}/workspace?created=1`);
}

function projectUrl(projectId: string, message: string, key: "error" | "message" = "error") {
  return `/projects/${projectId}?${key}=${encodeURIComponent(message)}`;
}

export async function renameProject(formData: FormData) {
  const { supabase, user } = await requireUser();
  const projectId = String(formData.get("project_id") ?? "");
  const name = String(formData.get("name") ?? "").trim();
  if (!/^[a-f\d-]{36}$/i.test(projectId)) redirect("/dashboard");
  if (name.length < 2 || name.length > 100) redirect(projectUrl(projectId, "Name must be 2–100 characters."));
  const { data, error } = await supabase.from("projects").update({ name, updated_at: new Date().toISOString() })
    .eq("id", projectId).eq("user_id", user.id).select("id").maybeSingle();
  if (error || !data) redirect(projectUrl(projectId, "Unable to rename this project."));
  revalidatePath("/dashboard");
  redirect(projectUrl(projectId, "Project renamed.", "message"));
}

export async function changeProjectStatus(formData: FormData) {
  const { supabase, user } = await requireUser();
  const projectId = String(formData.get("project_id") ?? "");
  const status = formData.get("status");
  if (!/^[a-f\d-]{36}$/i.test(projectId)) redirect("/dashboard");
  if (status !== "active" && status !== "archived") redirect(projectUrl(projectId, "Invalid status."));
  const { data, error } = await supabase.from("projects").update({ status, updated_at: new Date().toISOString() })
    .eq("id", projectId).eq("user_id", user.id).select("id").maybeSingle();
  if (error || !data) redirect(projectUrl(projectId, "Unable to update project status."));
  revalidatePath("/dashboard");
  redirect(projectUrl(projectId, status === "archived" ? "Project archived." : "Project restored.", "message"));
}

export async function deleteProject(formData: FormData) {
  const { supabase, user } = await requireUser();
  const projectId = String(formData.get("project_id") ?? "");
  if (!/^[a-f\d-]{36}$/i.test(projectId) || formData.get("confirm") !== "delete") {
    redirect(projectUrl(projectId, "Type delete to confirm."));
  }
  const { error } = await supabase.from("projects").delete().eq("id", projectId).eq("user_id", user.id);
  if (error) redirect(projectUrl(projectId, "Could not delete this project."));
  revalidatePath("/dashboard");
  redirect("/dashboard?message=Project%20deleted");
}

export async function completeRoadmapStep(formData: FormData) {
  const { supabase } = await requireUser();
  const projectId = String(formData.get("project_id") ?? "");
  const position = Number(formData.get("position"));
  if (!/^[a-f\d-]{36}$/i.test(projectId)) redirect("/dashboard");
  if (!Number.isInteger(position) || position < 1 || position > 7) redirect(projectUrl(projectId, "Invalid roadmap step."));
  const { error } = await supabase.rpc("complete_roadmap_step", { p_project: projectId, p_position: position });
  if (error) redirect(projectUrl(projectId, "Could not complete the step. Check the previous stage and project status."));
  revalidatePath(`/projects/${projectId}`);
  revalidatePath("/dashboard");
  redirect(projectUrl(projectId, "Roadmap progress saved.", "message"));
}

export async function saveBriefRevision(_previous: ProjectFormState, formData: FormData): Promise<ProjectFormState> {
  const projectId = String(formData.get("project_id") ?? "");
  const parsed = projectSchema.safeParse(Object.fromEntries(formData));
  if (!/^[a-f\d-]{36}$/i.test(projectId) || !parsed.success) return { error: parsed.success ? "Invalid project ID." : parsed.error.issues[0]?.message };
  const { supabase, user } = await requireUser();
  const { data: project } = await supabase.from("projects").select("id").eq("id", projectId).eq("user_id", user.id).maybeSingle();
  if (!project) return { error: "Project not found." };
  const { data: latest, error: loadError } = await supabase.from("project_briefs").select("version")
    .eq("project_id", projectId).eq("user_id", user.id).order("version", { ascending: false }).limit(1);
  if (loadError) return { error: "Could not load brief history." };
  const version = (latest?.[0]?.version ?? 0) + 1;
  const { error } = await supabase.from("project_briefs").insert({
    project_id: projectId, user_id: user.id, version, brief: makeBrief(parsed.data),
    generation_source: "manual", approved_at: new Date().toISOString(),
  });
  if (error) return { error: "Could not save this revision. Reload and try again." };
  await supabase.from("projects").update({ name: parsed.data.name, website_type: parsed.data.website_type, updated_at: new Date().toISOString() })
    .eq("id", projectId).eq("user_id", user.id);
  revalidatePath(`/projects/${projectId}`);
  revalidatePath("/dashboard");
  redirect(projectUrl(projectId, `Brief version ${version} saved.`, "message"));
}
