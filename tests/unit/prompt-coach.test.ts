import { describe, expect, it } from "vitest";
import { deterministicReview, evaluatePrompt, improvePromptWithoutAI, promptInputSchema } from "@/lib/prompt-coach";

describe("transparent prompt coach", () => {
  it("validates beginner prompt length and size", () => {
    expect(promptInputSchema.safeParse("make site").success).toBe(false);
    expect(promptInputSchema.safeParse("Create a small HTML website for a cafe.").success).toBe(true);
    expect(promptInputSchema.safeParse("x".repeat(5100)).success).toBe(false);
  });

  it("uses five visible, bounded scoring dimensions", () => {
    const result = evaluatePrompt("Create a website.");
    expect(result.dimensions).toHaveLength(5);
    expect(result.max).toBe(20);
    expect(result.method).toBe("transparent_rule_based");
    expect(result.total).toBeGreaterThanOrEqual(0);
    expect(result.total).toBeLessThanOrEqual(20);
    expect(result.dimensions.every(d => d.score >= 0 && d.score <= 4)).toBe(true);
  });

  it("rewards explicit requirements, constraints and acceptance tests", () => {
    const vague = evaluatePrompt("Create a website");
    const detailed = evaluatePrompt("Act as a front-end mentor. Build an accessible responsive portfolio website for recruiters. Include Home, Projects and Contact sections. Return index.html and styles.css only, without dependencies. Test on a 375px mobile screen; every link must work with the keyboard.");
    expect(detailed.total).toBeGreaterThan(vague.total);
  });

  it("keeps original intent and labels deterministic feedback honestly", () => {
    const original = "Create a website introducing my teaching experience.";
    const review = deterministicReview(original);
    expect(review.source).toBe("rule_based");
    expect(review.feedback).toContain("rule-based");
    expect(review.improved_prompt).toContain(original);
    expect(improvePromptWithoutAI(original, review.rubric)).toContain("Acceptance criteria");
  });
});
