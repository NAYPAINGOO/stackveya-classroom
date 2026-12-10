import { z } from "zod";
import { milestoneKeys, parseEvidenceLines } from "@/lib/pbl";

export const assignmentStatuses = ["draft", "published", "closed", "archived"] as const;
export type AssignmentStatus = (typeof assignmentStatuses)[number];

/** Allowed lecturer status transitions. */
export const statusTransitions: Record<AssignmentStatus, AssignmentStatus[]> = {
  draft: ["published", "archived"],
  published: ["closed"],
  closed: ["published", "archived"],
  archived: ["draft"],
};

export const assignmentSchema = z.object({
  title: z.string().trim().min(3, "Title must be at least 3 characters.").max(150),
  instructions: z.string().trim().min(10, "Instructions must be at least 10 characters.").max(6000),
  learning_outcome: z.string().trim().max(1000),
  required_evidence: z.string().trim().max(2000),
  rubric: z.string().trim().max(4000),
  stage_number: z.union([z.literal(""), z.coerce.number<number>().int().min(1).max(10)]),
  milestone_key: z.union([z.literal(""), z.enum(milestoneKeys)]),
  due_at: z.union([z.literal(""), z.iso.datetime({ offset: true })]),
  audience: z.enum(["class", "selected"]),
  grading_enabled: z.boolean(),
  allow_files: z.boolean(),
});

export function parseAssignmentForm(formData: FormData) {
  const raw = {
    title: String(formData.get("title") ?? ""), instructions: String(formData.get("instructions") ?? ""),
    learning_outcome: String(formData.get("learning_outcome") ?? ""), required_evidence: String(formData.get("required_evidence") ?? ""),
    rubric: String(formData.get("rubric") ?? ""), stage_number: String(formData.get("stage_number") ?? ""),
    milestone_key: String(formData.get("milestone_key") ?? ""), due_at: String(formData.get("due_at") ?? ""),
    audience: String(formData.get("audience") ?? "class"),
    grading_enabled: formData.get("grading_enabled") === "on", allow_files: formData.get("allow_files") === "on",
  };
  const parsed = assignmentSchema.safeParse(raw);
  if (!parsed.success) return { ok: false as const, error: parsed.error.issues[0]?.message ?? "Check the assignment details." };
  const targets = formData.getAll("targets").map(String).filter(v => /^[0-9a-f-]{36}$/i.test(v));
  if (parsed.data.audience === "selected" && targets.length === 0) return { ok: false as const, error: "Choose at least one student, or assign to the whole class." };
  const d = parsed.data;
  return { ok: true as const, targets: [...new Set(targets)], values: {
    ...d, stage_number: d.stage_number === "" ? null : d.stage_number, milestone_key: d.milestone_key || null, due_at: d.due_at || null,
  } };
}

export const submissionSchema = z.object({
  response_text: z.string().max(8000, "Your response is too long (8,000 characters)."),
});

export function parseSubmissionForm(formData: FormData) {
  const text = submissionSchema.safeParse({ response_text: String(formData.get("response_text") ?? "") });
  if (!text.success) return { ok: false as const, error: text.error.issues[0]?.message ?? "Check your response." };
  const links = parseEvidenceLines(String(formData.get("links") ?? ""));
  if ("error" in links) return { ok: false as const, error: links.error };
  return { ok: true as const, response_text: text.data.response_text.trim(), links: links.links };
}

export function isLate(dueAt: string | null, submittedAt: string | null) {
  return !!dueAt && !!submittedAt && new Date(submittedAt).getTime() > new Date(dueAt).getTime();
}

export const submissionStatusLabel: Record<string, string> = {
  none: "Not started", draft: "Draft", submitted: "Submitted", returned: "Revision requested", accepted: "Accepted",
};
