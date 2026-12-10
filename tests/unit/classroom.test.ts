import { describe, expect, it } from "vitest";
import { buildEvidencePath, evidenceMaxBytes, matchesSignature, safeFileName, validateEvidenceMeta } from "@/lib/evidence";
import { isLate, parseAssignmentForm, parseSubmissionForm, statusTransitions } from "@/lib/assignments";
import { defaultChoices, validateStack } from "@/content/stack";
import { recommendProject } from "@/lib/project-recommendation";

const A = "a0000000-0000-4000-8000-000000000001", U = "b0000000-0000-4000-8000-000000000002", F = "c0000000-0000-4000-8000-000000000003";

describe("evidence files", () => {
  it("accepts the supported formats within the limit", () => {
    for (const [name, type] of [["report.pdf", "application/pdf"], ["erd.png", "image/png"], ["shot.JPG", "image/jpeg"], ["plan.docx", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"], ["tests.xlsx", ""], ["slides.pptx", ""], ["code.zip", "application/zip"], ["notes.md", ""], ["data.csv", "text/csv"], ["readme.txt", "text/plain"]])
      expect(validateEvidenceMeta(name, 1000, type).ok).toBe(true);
  });
  it("rejects dangerous or unsupported types, mismatched MIME and oversize files", () => {
    expect(validateEvidenceMeta("virus.exe", 100, "application/x-msdownload").ok).toBe(false);
    expect(validateEvidenceMeta("page.html", 100, "text/html").ok).toBe(false);
    expect(validateEvidenceMeta("fake.pdf", 100, "image/png").ok).toBe(false);
    expect(validateEvidenceMeta("big.pdf", 11 * 1024 * 1024, "application/pdf", 10 * 1024 * 1024).ok).toBe(false);
    expect(validateEvidenceMeta("empty.pdf", 0, "application/pdf").ok).toBe(false);
  });
  it("caps the configurable limit at 25 MB and defaults to 10 MB", () => {
    expect(evidenceMaxBytes(undefined)).toBe(10 * 1048576);
    expect(evidenceMaxBytes("100")).toBe(25 * 1048576);
    expect(evidenceMaxBytes("abc")).toBe(10 * 1048576);
  });
  it("makes file names safe and blocks path traversal", () => {
    expect(safeFileName("../../etc/passwd")).not.toContain("/");
    expect(safeFileName("My ERD (final).PDF")).toBe("My-ERD-final.pdf");
    expect(safeFileName("..")).toBe("file");
    expect(buildEvidencePath("a", A, U, F, "../../x.pdf")).toBe(`a/${A}/${U}/${F}/x.pdf`);
    expect(() => buildEvidencePath("a", "not-a-uuid", U, F, "x.pdf")).toThrow();
  });
  it("checks file signatures against the extension", () => {
    expect(matchesSignature("pdf", new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d]))).toBe(true);
    expect(matchesSignature("pdf", new Uint8Array([0x4d, 0x5a]))).toBe(false);
    expect(matchesSignature("docx", new Uint8Array([0x50, 0x4b, 0x03, 0x04]))).toBe(true);
    expect(matchesSignature("txt", new Uint8Array([0x68, 0x00, 0x69]))).toBe(false);
  });
});

describe("assignments", () => {
  const form = (fields: Record<string, string | string[]>) => { const f = new FormData(); for (const [k, v] of Object.entries(fields)) (Array.isArray(v) ? v : [v]).forEach(x => f.append(k, x)); return f; };
  const base = { title: "ERD submission", instructions: "Upload your ERD and explain it.", learning_outcome: "", required_evidence: "", rubric: "", stage_number: "5", milestone_key: "database", due_at: "2026-12-20T10:00:00.000Z", audience: "class" };
  it("parses a valid assignment", () => {
    const r = parseAssignmentForm(form(base));
    expect(r.ok).toBe(true);
    if (r.ok) { expect(r.values.stage_number).toBe(5); expect(r.values.milestone_key).toBe("database"); }
  });
  it("rejects invalid milestones, dates and empty selected audiences", () => {
    expect(parseAssignmentForm(form({ ...base, milestone_key: "hack" })).ok).toBe(false);
    expect(parseAssignmentForm(form({ ...base, due_at: "next week" })).ok).toBe(false);
    expect(parseAssignmentForm(form({ ...base, audience: "selected" })).ok).toBe(false);
    expect(parseAssignmentForm(form({ ...base, audience: "selected", targets: [U] })).ok).toBe(true);
  });
  it("only allows sensible status transitions", () => {
    expect(statusTransitions.draft).toContain("published");
    expect(statusTransitions.published).not.toContain("draft");
    expect(statusTransitions.archived).toEqual(["draft"]);
  });
  it("validates submissions and detects late work", () => {
    expect(parseSubmissionForm(form({ response_text: "Done", links: "Repo | https://github.com/a/b" })).ok).toBe(true);
    expect(parseSubmissionForm(form({ response_text: "x", links: "http://insecure.example" })).ok).toBe(false);
    expect(isLate("2026-01-01T00:00:00Z", "2026-01-02T00:00:00Z")).toBe(true);
    expect(isLate(null, "2026-01-02T00:00:00Z")).toBe(false);
  });
});

describe("technology stack decision", () => {
  it("accepts the recommended default and requires reasons for alternatives", () => {
    const d = defaultChoices();
    expect(d.backend).toBe("nodejs+express");
    expect(d.deployment).toBe("vercel+render");
    expect(validateStack(d, {}).ok).toBe(true);
    expect(validateStack({ ...d, backend: "django" }, {}).ok).toBe(false);
    expect(validateStack({ ...d, backend: "django" }, { backend: "Team knows Python well" }).ok).toBe(true);
    expect(validateStack({ ...d, backend: "cobol" }, { backend: "Because we can do it" }).ok).toBe(false);
  });
});

describe("onboarding recommendation", () => {
  it("suggests a frontend-only site for a simple portfolio", () => {
    const r = recommendProject("portfolio", "Recruiters cannot find my work", "recruiters", "view my projects");
    expect(r.backend).toBe(false);
    expect(r.project).toBe("personal-portfolio");
  });
  it("detects backend, database and auth needs from answers", () => {
    const r = recommendProject("other", "Clubs lose track of members", "students and admins", "sign in, register for events and get email reminders");
    expect(r.backend && r.database && r.auth).toBe(true);
    expect(r.features).toContain("Email notifications");
  });
});
