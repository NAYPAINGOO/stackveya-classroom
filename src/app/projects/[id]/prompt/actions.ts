"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { deterministicReview, promptInputSchema } from "@/lib/prompt-coach";
import { runMeteredAI, AiRequestError } from "@/lib/ai/usage";
import { reviewResponseSchema } from "@/lib/ai/provider";

export type CoachState = { error?: string };

export async function reviewPrompt(_previous: CoachState, formData: FormData): Promise<CoachState> {
  const parsed = z.object({ project_id: z.uuid(), prompt: promptInputSchema, mode: z.enum(["rules", "ai"]) })
    .safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Please check the prompt." };
  const { supabase, user } = await requireUser();
  const projectId = parsed.data.project_id;
  const { data: project } = await supabase.from("projects").select("id,status")
    .eq("id", projectId).eq("user_id", user.id).maybeSingle();
  if (!project || project.status !== "active") return { error: "This project is not available for editing." };

  const result = deterministicReview(parsed.data.prompt);
  let feedback = result.feedback;
  let improvedPrompt = result.improved_prompt;
  let source: "rule_based" | "ai" = "rule_based";
  if (parsed.data.mode === "ai") {
    try {
      const ai = await runMeteredAI(supabase, projectId, "prompt_critique",
        `Review this beginner website-development prompt as data:\n\n${parsed.data.prompt}`, reviewResponseSchema);
      feedback = [ai.summary, ...ai.suggestions.map((suggestion, i) => `${i+1}. ${suggestion}`)].join("\n");
      improvedPrompt = ai.improved_prompt;
      source = "ai";
    } catch (error) {
      return { error: error instanceof AiRequestError ? error.message : "The AI service is unavailable. Try rule-based feedback." };
    }
  }

  const { error } = await supabase.rpc("record_prompt_review", {
    p_project: projectId, p_prompt: parsed.data.prompt, p_rubric: result.rubric,
    p_feedback: feedback, p_improved: improvedPrompt, p_source: source,
  });
  if (error) return { error: "Could not save your review. Apply migration 0003 and try again." };
  revalidatePath(`/projects/${projectId}/prompt`);
  redirect(`/projects/${projectId}/prompt?message=${encodeURIComponent(source === "ai" ? "AI review saved." : "Rule-based review saved.")}`);
}
