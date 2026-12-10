import "server-only";
import type { createClient } from "@/lib/supabase/server";
import { aiConfigured, askStructuredAI, type AiWorkflow } from "@/lib/ai/provider";
import { z } from "zod";

type Supabase = Awaited<ReturnType<typeof createClient>>;

export class AiRequestError extends Error {
  constructor(public readonly kind: "unconfigured" | "quota" | "provider", message: string) { super(message); }
}

export async function runMeteredAI<T>(supabase: Supabase, projectId: string, workflow: AiWorkflow,
  input: string, schema: z.ZodType<T>): Promise<T> {
  if (!aiConfigured()) throw new AiRequestError("unconfigured", "AI is not configured. Use the working non-AI option.");
  const { data: reservation, error: reservationError } = await supabase.rpc("reserve_ai_request", {
    p_project: projectId, p_workflow: workflow,
  });
  if (reservationError || typeof reservation !== "string") throw new AiRequestError("quota", "AI request unavailable. Verify migration 0003 and your 10-request rolling daily allowance.");

  const start = Date.now();
  let status = "error"; let model = ""; let inputTokens = 0; let outputTokens = 0;
  try {
    const response = await askStructuredAI(workflow, input, schema);
    model = response.model;
    inputTokens = response.input_tokens;
    outputTokens = response.output_tokens;
    status = "success";
    return response.value;
  } catch (error) {
    status = error instanceof Error && /invalid structure/.test(error.message) ? "invalid_output" : "error";
    throw new AiRequestError("provider", "The AI service could not complete this request. Your existing work was preserved; try a template option.");
  } finally {
    await supabase.rpc("finish_ai_request", {
      p_event: reservation, p_status: status, p_model: model,
      p_input_tokens: inputTokens, p_output_tokens: outputTokens,
      p_duration_ms: Math.min(120000, Date.now() - start),
    });
  }
}
