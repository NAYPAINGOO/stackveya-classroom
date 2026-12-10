"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { parseFigmaUrl } from "@/lib/figma";
import { addFigmaEvidence, milestoneKeys } from "@/lib/pbl";

export type SaveEvidenceState = { ok?: boolean; message?: string; error?: string; workspaceUrl?: string };

const inputSchema = z.object({
  project_id: z.uuid("Choose one of your projects."),
  milestone_key: z.enum(milestoneKeys, { message: "Choose a milestone." }),
  figma_url: z.string().max(2000),
});

/**
 * "Save as PBL Evidence" from the Figma preview.
 * - Requires a signed-in user and a project they own (checked here AND by the pbl_milestones RLS policy).
 * - Re-validates the Figma URL on the server; only the canonical figma.com file URL is stored, never iframe HTML.
 * - Stores provider, evidence type and timestamp on the milestone's existing evidence_links list.
 */
export async function saveFigmaEvidence(_prev: SaveEvidenceState, formData: FormData): Promise<SaveEvidenceState> {
  const parsed = inputSchema.safeParse({
    project_id: formData.get("project_id"), milestone_key: formData.get("milestone_key"), figma_url: String(formData.get("figma_url") ?? ""),
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Check the project and milestone." };
  const figma = parseFigmaUrl(parsed.data.figma_url);
  if (!figma.ok) return { error: figma.error };

  let supabase;
  try { supabase = await createClient(); } catch { return { error: "Saving is unavailable: StackVeya is not connected to its database." }; }
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Sign in to save evidence to your project." };

  const { project_id, milestone_key } = parsed.data;
  const { data: project } = await supabase.from("projects").select("id").eq("id", project_id).eq("user_id", user.id).maybeSingle();
  if (!project) return { error: "That project was not found in your account." };

  const { data: row, error: readError } = await supabase.from("pbl_milestones").select("status,evidence_links")
    .eq("project_id", project_id).eq("milestone_key", milestone_key).maybeSingle();
  if (readError) return { error: "Could not read the milestone. Please try again." };

  const now = new Date().toISOString();
  const next = addFigmaEvidence(row?.evidence_links, figma.link, now);
  if (!next.ok) return { error: next.error };

  const { error } = await supabase.from("pbl_milestones").upsert({
    project_id, user_id: user.id, milestone_key,
    status: row?.status ?? "in_progress", evidence_links: next.links, updated_at: now,
  }, { onConflict: "project_id,milestone_key" });
  if (error) return { error: "Could not save the evidence. Please try again." };

  revalidatePath(`/projects/${project_id}/workspace`);
  revalidatePath("/dashboard");
  return { ok: true, message: "Saved to your PBL Workspace.", workspaceUrl: `/projects/${project_id}/workspace#${milestone_key}` };
}
