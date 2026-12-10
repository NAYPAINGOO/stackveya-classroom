import { describe, expect, it } from "vitest";
import { canCompleteStep, makeBrief, makeRoadmap, onboardingSchema, progressPercentage, projectSchema } from "@/lib/learning";

const validProject = {
  name: "My Portfolio",
  website_type: "portfolio" as const,
  problem: "Recruiters cannot see my projects in one place.",
  audience: "Recruiters",
  goals: "Explain my engineering projects and provide a contact link.",
  pages: "Home, About, Projects, Contact, Home",
  features: "Navigation, Mobile layout, Navigation",
  needs_accounts: "no" as const,
  needs_data_storage: "no" as const,
  user_roles: "Visitor",
  visual_preference: "Navy and teal",
  experience_level: "beginner" as const,
  available_minutes_per_week: 120,
};

describe("project planning", () => {
  it("validates project input and rejects unsafe sizes", () => {
    expect(projectSchema.safeParse(validProject).success).toBe(true);
    expect(projectSchema.safeParse({ ...validProject, name: "x" }).success).toBe(false);
    expect(projectSchema.safeParse({ ...validProject, website_type: "full_stack_unsafe" }).success).toBe(false);
    expect(projectSchema.safeParse({ ...validProject, available_minutes_per_week: 0 }).success).toBe(false);
  });

  it("normalizes brief pages and limits scope", () => {
    const brief = makeBrief(validProject);
    expect(brief.pages).toEqual(["Home", "About", "Projects", "Contact"]);
    expect(brief.features).toEqual(["Navigation", "Mobile layout"]);
    // The rule-based suggestion is stored separately and marked as not applied.
    expect(brief.suggestion.backend).toBe(false);
    expect(brief.suggestion.note).toMatch("not applied");
    expect(brief.problem).toBe(validProject.problem);
  });

  it("builds ordered stages with only plan initially available", () => {
    const steps = makeRoadmap(validProject);
    expect(steps.map(s => s.stage)).toEqual(["plan", "prompt", "design", "build", "test", "deploy", "reflect"]);
    expect(steps.map(s => s.position)).toEqual([1, 2, 3, 4, 5, 6, 7]);
    expect(steps[0].status).toBe("available");
    expect(steps.slice(1).every(s => s.status === "locked")).toBe(true);
  });

  it("derives progress and enforces prerequisites", () => {
    const steps = makeRoadmap(validProject);
    expect(progressPercentage(steps)).toBe(0);
    expect(canCompleteStep(steps, 1)).toBe(true);
    expect(canCompleteStep(steps, 2)).toBe(false);
    steps[0].status = "completed";
    steps[1].status = "available";
    expect(progressPercentage(steps)).toBe(14);
    expect(canCompleteStep(steps, 2)).toBe(true);
    expect(canCompleteStep(steps, 7)).toBe(false);
    expect(progressPercentage([])).toBe(0);
  });
});

describe("onboarding", () => {
  it("accepts beginner preferences and coerces the time budget", () => {
    const result = onboardingSchema.safeParse({
      display_name: "Alex", experience_level: "beginner", website_type: "portfolio", website_problem: "Recruiters cannot see my projects in one place",
      target_audience: "Recruiters", website_features: "View projects and contact me", learning_preference: "hands_on", available_minutes_per_week: "90",
    });
    expect(result.success).toBe(true);
    if (result.success) expect(result.data.available_minutes_per_week).toBe(90);
  });

  it("requires one of the listed website types", () => {
    expect(onboardingSchema.safeParse({ display_name: "Alex", experience_level: "beginner", website_type: "spaceship", website_problem: "A real problem to solve", target_audience: "Me", website_features: "Things", learning_preference: "mixed", available_minutes_per_week: 60 }).success).toBe(false);
  });

  it("rejects missing details and invalid time budgets", () => {
    expect(onboardingSchema.safeParse({ display_name: "", available_minutes_per_week: -1 }).success).toBe(false);
  });
});
