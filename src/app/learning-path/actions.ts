"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { gradeStageQuiz, sanitizeCompleted, saveQuizSchema, saveStageProgressSchema } from "@/lib/stage-progress";
import { getStage, stageProgressKeys } from "@/content/stages";

export type ActionResult = { ok: true; message?: string; score?: number; total?: number } | { ok: false; error: string };

async function currentUser() {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    return user ? { supabase, user } : null;
  } catch { return null; }
}

export async function saveStageProgress(input: { stage: string; completed: string[] }): Promise<ActionResult> {
  const parsed = saveStageProgressSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Invalid progress data." };
  const completed = sanitizeCompleted(parsed.data.stage, parsed.data.completed);
  if (!completed) return { ok: false, error: "Unknown stage." };
  const session = await currentUser();
  if (!session) return { ok: false, error: "Sign in to save your progress." };
  const stage = getStage(parsed.data.stage)!;
  const allDone = completed.length === stageProgressKeys(stage).length;
  const now = new Date().toISOString();
  const { error } = await session.supabase.from("stage_progress").upsert({
    user_id: session.user.id, stage_slug: stage.slug, completed_items: completed,
    completed_at: allDone ? now : null, updated_at: now,
  }, { onConflict: "user_id,stage_slug" });
  if (error) return { ok: false, error: "Could not save progress. Check that migration 0005 has been applied." };
  revalidatePath("/dashboard");
  return { ok: true };
}

export async function saveStageQuiz(input: { stage: string; answers: number[] }): Promise<ActionResult> {
  const parsed = saveQuizSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Answer every question." };
  const result = gradeStageQuiz(parsed.data.stage, parsed.data.answers);
  if (!result) return { ok: false, error: "Answer every question." };
  const session = await currentUser();
  if (!session) return { ok: true, ...result, message: "Sign in to keep a record of your results." };
  const now = new Date().toISOString();
  const { error } = await session.supabase.from("stage_progress").upsert({
    user_id: session.user.id, stage_slug: parsed.data.stage,
    quiz_score: result.score, quiz_total: result.total, quiz_attempted_at: now, updated_at: now,
  }, { onConflict: "user_id,stage_slug", ignoreDuplicates: false });
  if (error) return { ok: true, ...result, message: "Your score was calculated but could not be saved." };
  revalidatePath("/dashboard");
  return { ok: true, ...result, message: "Result saved to your dashboard." };
}
