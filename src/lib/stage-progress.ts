import { z } from "zod";
import { getStage, stageProgressKeys } from "@/content/stages";

export const saveStageProgressSchema = z.object({
  stage: z.string().regex(/^[a-z0-9-]{3,60}$/),
  completed: z.array(z.string().regex(/^(learn|activity)-\d{1,2}$/)).max(40),
});

export const saveQuizSchema = z.object({
  stage: z.string().regex(/^[a-z0-9-]{3,60}$/),
  answers: z.array(z.number().int().min(0).max(9)).max(20),
});

/** Keeps only keys that exist for this stage, de-duplicated and in curriculum order. */
export function sanitizeCompleted(stageSlug: string, keys: string[]): string[] | null {
  const stage = getStage(stageSlug);
  if (!stage) return null;
  const allowed = stageProgressKeys(stage);
  const wanted = new Set(keys);
  return allowed.filter(key => wanted.has(key));
}

/** Grades a stage self-check on the server so the recorded score cannot be inflated by the client. */
export function gradeStageQuiz(stageSlug: string, answers: number[]): { score: number; total: number } | null {
  const stage = getStage(stageSlug);
  if (!stage || answers.length !== stage.quiz.length) return null;
  const score = stage.quiz.reduce((sum, q, i) => sum + (answers[i] === q.answer ? 1 : 0), 0);
  return { score, total: stage.quiz.length };
}

export function stagePercent(stageSlug: string, completed: string[]): number {
  const stage = getStage(stageSlug);
  if (!stage) return 0;
  const total = stageProgressKeys(stage).length;
  return total ? Math.round((completed.length / total) * 100) : 0;
}

export type StageProgressRow = { stage_slug: string; completed_items: string[]; quiz_score: number | null; quiz_total: number | null; completed_at: string | null };
