"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { checklistKeys, deploymentFormSchema, normalizePublicUrl } from "@/lib/deployment";
import { reflectionSchema } from "@/lib/portfolio";

export type LaunchFormState = { error?: string };

export async function saveChecklistItem(formData: FormData): Promise<void> {
  const projectId = String(formData.get("project_id") ?? "");
  const key = String(formData.get("item_key") ?? "");
  if (!z.uuid().safeParse(projectId).success || !checklistKeys.has(key)) redirect("/dashboard");
  const section = key.startsWith("test.") ? "test" : "deploy";
  const notes = String(formData.get("notes") ?? "").trim();
  const completed = formData.get("completed") === "on";
  if (notes.length > 1000) redirect(`/projects/${projectId}/${section}?error=Notes%20are%20too%20long`);
  const { supabase } = await requireUser();
  const { error } = await supabase.rpc("upsert_launch_checklist", {
    p_project: projectId, p_key: key, p_completed: completed, p_notes: notes,
  });
  if (error) redirect(`/projects/${projectId}/${section}?error=Save%20failed%3B%20check%20migration%200004`);
  revalidatePath(`/projects/${projectId}/${section}`);
  revalidatePath(`/projects/${projectId}`);
  redirect(`/projects/${projectId}/${section}?message=Checklist%20item%20saved`);
}

export async function saveDeploymentRecord(_previous: LaunchFormState, formData: FormData): Promise<LaunchFormState> {
  const parsed = deploymentFormSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: "Choose a hosting service and enter your complete public HTTPS URL." };
  let url: string;
  try { url = normalizePublicUrl(parsed.data.deployed_url); }
  catch (error) { return { error: error instanceof Error ? error.message : "Invalid URL." }; }
  const { supabase } = await requireUser();
  const { error } = await supabase.rpc("record_launch_deployment", {
    p_project: parsed.data.project_id, p_provider: parsed.data.provider, p_url: url,
  });
  if (error) return { error: "Could not record the URL. Ensure you own this active project and migration 0004 is applied." };
  revalidatePath(`/projects/${parsed.data.project_id}/deploy`);
  revalidatePath(`/projects/${parsed.data.project_id}/portfolio`);
  redirect(`/projects/${parsed.data.project_id}/deploy?message=Public%20URL%20recorded`);
}

export async function savePortfolioReflection(_previous: LaunchFormState, formData: FormData): Promise<LaunchFormState> {
  const projectId = String(formData.get("project_id") ?? "");
  if (!z.uuid().safeParse(projectId).success) return { error: "Invalid project ID." };
  const parsed = reflectionSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Check the reflection." };
  const { supabase } = await requireUser();
  const { error } = await supabase.rpc("save_project_reflection", {
    p_project: projectId,
    p_problem: parsed.data.problem,
    p_audience: parsed.data.audience,
    p_solution: parsed.data.solution,
    p_challenges: parsed.data.challenges,
    p_lessons: parsed.data.lessons,
    p_next_steps: parsed.data.next_steps,
  });
  if (error) return { error: "Could not save reflection. Ensure migration 0004 is applied and the project is not archived." };
  revalidatePath(`/projects/${projectId}/portfolio`);
  revalidatePath(`/projects/${projectId}`);
  redirect(`/projects/${projectId}/portfolio?message=Portfolio%20reflection%20saved`);
}
