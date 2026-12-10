import { describe, expect, it } from "vitest";
import { makePortfolioMarkdown, reflectionSchema, type PortfolioSnapshot } from "@/lib/portfolio";

const reflection = {
  problem: "Students cannot easily find trustworthy course schedules for a small school.",
  audience: "Parents and prospective learners in the community",
  solution: "I designed a two-file static website with responsive sections and clear navigation.",
  challenges: "The mobile layout overflowed; I adjusted the CSS grid to use flexible columns.",
  lessons: "I learned how HTML landmarks and CSS media queries make a website easier to use.",
  next_steps: "I will test keyboard navigation with real users next.",
};

const snapshot: PortfolioSnapshot = {
  name: "Magical Bees", websiteType: "educational", completedRoadmapStages: 5,
  totalRoadmapStages: 7, testChecks: 10, totalTestChecks: 12,
  deploymentUrl: null, reflection,
};

describe("learner portfolio case study", () => {
  it("requires concrete, bounded, nonempty reflections", () => {
    expect(reflectionSchema.safeParse(reflection).success).toBe(true);
    expect(reflectionSchema.safeParse({ ...reflection, problem: "Short" }).success).toBe(false);
    expect(reflectionSchema.safeParse({ ...reflection, solution: "s".repeat(2000) }).success).toBe(false);
  });

  it("exports user-authored content and accurately labeled progress", () => {
    const md = makePortfolioMarkdown(snapshot);
    expect(md).toContain("# Magical Bees — Website Project Case Study");
    expect(md).toContain("Roadmap: 5/7 stages recorded complete");
    expect(md).toContain("Website test checklist: 10/12 learner-confirmed checks");
    expect(md).toContain(reflection.challenges);
    expect(md).toContain("Published URL: Not recorded");
    expect(md).not.toContain("100% satisfaction");
  });

  it("labels a saved deployment URL as unverified", () => {
    const md = makePortfolioMarkdown({ ...snapshot, deploymentUrl: "https://magical-bees.netlify.app/" });
    expect(md).toContain("learner-reported, not automatically verified");
    expect(md).toContain("https://magical-bees.netlify.app/");
  });

  it("neutralizes pasted HTML within Markdown exports", () => {
    const md = makePortfolioMarkdown({ ...snapshot, reflection: { ...reflection, solution: '<img src=x onerror="alert(1)"> and a responsive page' } });
    expect(md).not.toContain("<img");
    expect(md).toContain("&lt;img");
  });
});
