import "server-only";
import OpenAI from "openai";
import { zodTextFormat } from "openai/helpers/zod";
import { z } from "zod";
import { PROMPT_REVIEW_SYSTEM, SITE_GENERATION_SYSTEM, CODE_EXPLANATION_SYSTEM, LEARNING_ASSISTANT_SYSTEM } from "@/lib/ai/prompts";
import { assertSiteBundle } from "@/lib/website";

export const reviewResponseSchema = z.object({
  summary: z.string().min(10).max(1000),
  improved_prompt: z.string().min(30).max(7000),
  suggestions: z.array(z.string().min(5).max(400)).min(1).max(7),
});
export const generatedSiteSchema = z.object({
  html: z.string().min(50).max(100000),
  css: z.string().min(20).max(75000),
  explanation: z.string().min(10).max(1200),
});
export const codeExplanationSchema = z.object({
  explanation: z.string().min(20).max(1800),
  concepts: z.array(z.string().min(5).max(300)).min(1).max(5),
  next_steps: z.array(z.string().min(5).max(300)).min(1).max(5),
});

export const learningAssistantSchema = z.object({
  summary: z.string().min(10).max(1500),
  hints: z.array(z.string().min(3).max(500)).min(1).max(6),
  guiding_questions: z.array(z.string().min(3).max(300)).max(4),
  explanation: z.string().max(4000),
  example: z.string().max(2500),
  verify_steps: z.array(z.string().min(3).max(300)).min(1).max(5),
  caution: z.string().min(5).max(600),
});

export type AiWorkflow = "prompt_critique" | "website_generation" | "code_explanation" | "learning_assistant";
type StructuredResult<T> = { value: T; model: string; input_tokens: number; output_tokens: number };

export function aiConfigured() { return !!process.env.OPENAI_API_KEY?.trim(); }
export function configuredModel() { return process.env.OPENAI_MODEL?.trim() || "gpt-4.1-mini"; }

export async function askStructuredAI<T>(workflow: AiWorkflow, input: string, schema: z.ZodType<T>): Promise<StructuredResult<T>> {
  const apiKey = process.env.OPENAI_API_KEY?.trim();
  if (!apiKey) throw new Error("OpenAI is not configured. Choose the template or rule-based option.");
  if (input.length > 12500) throw new Error("AI input is too long.");
  const instructions = workflow === "prompt_critique" ? PROMPT_REVIEW_SYSTEM : workflow === "website_generation" ? SITE_GENERATION_SYSTEM : workflow === "learning_assistant" ? LEARNING_ASSISTANT_SYSTEM : CODE_EXPLANATION_SYSTEM;
  const model = configuredModel();
  const client = new OpenAI({ apiKey, maxRetries: 0, timeout: 35000 });
  const response = await client.responses.parse({
    model,
    instructions,
    input,
    text: { format: zodTextFormat(schema, `stackveya_${workflow}`) },
    max_output_tokens: workflow === "website_generation" ? 6500 : 2400,
    store: false,
  });
  const parsed = schema.safeParse(response.output_parsed);
  if (!parsed.success) throw new Error("The AI returned an invalid structure. No changes were saved.");
  // Count invalid HTML/CSS as a failed generation, not a successful AI call.
  // The server action will sanitize again before writing to PostgreSQL.
  if (workflow === "website_generation") {
    try { assertSiteBundle(parsed.data); }
    catch { throw new Error("The AI returned an invalid structure. No changes were saved."); }
  }
  return {
    value: parsed.data,
    model,
    input_tokens: response.usage?.input_tokens ?? 0,
    output_tokens: response.usage?.output_tokens ?? 0,
  };
}
