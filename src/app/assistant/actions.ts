"use server";

import { requireUser } from "@/lib/auth";
import { aiConfigured, learningAssistantSchema } from "@/lib/ai/provider";
import { AiRequestError, runMeteredAI } from "@/lib/ai/usage";
import { assistantInputSchema, buildAiInput, guideAnswer, type AssistantAnswer } from "@/lib/learning-assistant";

export type AssistantState = { error?: string; answer?: AssistantAnswer; source?: "guide" | "ai"; notice?: string; values?: Record<string, string> };

export async function askAssistant(_prev: AssistantState, formData: FormData): Promise<AssistantState> {
  const values = Object.fromEntries([...formData.entries()].map(([k, v]) => [k, String(v)]));
  const parsed = assistantInputSchema.safeParse(values);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Check your question.", values };
  const { supabase, user } = await requireUser();
  const { data: project } = await supabase.from("projects").select("id,status").eq("id", parsed.data.project_id).eq("user_id", user.id).maybeSingle();
  if (!project || project.status !== "active") return { error: "Choose one of your active projects.", values };

  if (parsed.data.source === "ai") {
    if (!aiConfigured()) return { answer: guideAnswer(parsed.data), source: "guide", notice: "AI is not configured on this deployment, so the built-in study guide answered instead.", values };
    try {
      const answer = await runMeteredAI(supabase, project.id, "learning_assistant", buildAiInput(parsed.data), learningAssistantSchema);
      return { answer, source: "ai", values };
    } catch (error) {
      const notice = error instanceof AiRequestError ? error.message : "The AI service was unavailable.";
      return { answer: guideAnswer(parsed.data), source: "guide", notice: `${notice} The built-in study guide answered instead.`, values };
    }
  }
  return { answer: guideAnswer(parsed.data), source: "guide", values };
}
