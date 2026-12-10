import { describe, expect, it } from "vitest";
import { gradeStageQuiz, sanitizeCompleted, stagePercent } from "@/lib/stage-progress";
import { journalSchema, milestoneProgress, parseEvidenceLines, repositoryUrlSchema } from "@/lib/pbl";
import { assistantInputSchema, guideAnswer } from "@/lib/learning-assistant";
import { stages } from "@/content/stages";

const project = "8f0a3a7e-5b0c-4d5e-9f1a-2b3c4d5e6f70";

describe("stage progress", () => {
  it("keeps only valid keys in curriculum order", () => {
    expect(sanitizeCompleted("planning-requirements", ["activity-0", "learn-1", "learn-99", "hack", "learn-1"])).toEqual(["learn-1", "activity-0"]);
    expect(sanitizeCompleted("unknown-stage", ["learn-0"])).toBeNull();
  });
  it("grades quizzes on the server and rejects incomplete answers", () => {
    const stage = stages[0];
    expect(gradeStageQuiz(stage.slug, stage.quiz.map(q => q.answer))).toEqual({ score: stage.quiz.length, total: stage.quiz.length });
    expect(gradeStageQuiz(stage.slug, [0])).toBeNull();
  });
  it("calculates percentages", () => {
    expect(stagePercent("planning-requirements", [])).toBe(0);
  });
});

describe("PBL workspace", () => {
  it("parses evidence links and rejects non-https", () => {
    expect(parseEvidenceLines("ERD | https://dbdiagram.io/d/1\nhttps://github.com/a/b")).toEqual({ links: [{ label: "ERD", url: "https://dbdiagram.io/d/1" }, { label: "github.com", url: "https://github.com/a/b" }] });
    expect("error" in parseEvidenceLines("Bad | http://example.com")).toBe(true);
    expect("error" in parseEvidenceLines("javascript:alert(1)")).toBe(true);
  });
  it("counts milestone progress out of all milestones", () => {
    expect(milestoneProgress([{ status: "completed" }, { status: "in_progress" }])).toEqual({ completed: 1, total: 19, percent: 5 });
  });
  it("validates repository URLs", () => {
    expect(repositoryUrlSchema.safeParse("").success).toBe(true);
    expect(repositoryUrlSchema.safeParse("https://github.com/team/app").success).toBe(true);
    expect(repositoryUrlSchema.safeParse("http://github.com/team/app").success).toBe(false);
  });
  it("requires every AI journal reflection field", () => {
    const entry = { project_id: "", stage_number: "4", problem: "Navbar overlaps", tool: "ChatGPT", prompt: "Why does it overlap", output_summary: "Use flex-wrap", understanding: "Items wrap", modifications: "Added gap", testing: "Phone width", learning: "flex-wrap usage" };
    expect(journalSchema.safeParse(entry).success).toBe(true);
    expect(journalSchema.safeParse({ ...entry, testing: "" }).success).toBe(false);
  });
});

describe("AI learning assistant", () => {
  const base = { project_id: project, depth: "hints", source: "guide", attempted: "I read the stage page and tried myself", code: "" } as const;
  it("requires the student to say what they attempted", () => {
    expect(assistantInputSchema.safeParse({ ...base, mode: "term", question: "What is a foreign key?", attempted: "" }).success).toBe(false);
  });
  it("explains glossary terms and stays hint-only at hint depth", () => {
    const input = assistantInputSchema.parse({ ...base, mode: "term", question: "What is a foreign key in my ERD?" });
    const answer = guideAnswer(input);
    expect(answer.summary).toContain("foreign key");
    expect(answer.verify_steps.length).toBeGreaterThan(0);
  });
  it("compares two tools and recognises debugging patterns", () => {
    const cmp = guideAnswer(assistantInputSchema.parse({ ...base, mode: "compare", depth: "explain", question: "Should I use PostgreSQL or MongoDB?" }));
    expect(cmp.summary).toMatch(/PostgreSQL|MongoDB/);
    const dbg = guideAnswer(assistantInputSchema.parse({ ...base, mode: "debug", question: "My fetch fails with a CORS error from Vercel" }));
    expect(dbg.hints.join(" ")).toMatch(/CORS/);
  });
});
