import { z } from "zod";

export const reflectionSchema = z.object({
  problem: z.string().trim().min(20, "Explain the problem in at least 20 characters.").max(1800),
  audience: z.string().trim().min(10, "Describe who this website is for.").max(1000),
  solution: z.string().trim().min(20, "Describe what you built.").max(1800),
  challenges: z.string().trim().min(20, "Describe at least one challenge and how you addressed it.").max(1800),
  lessons: z.string().trim().min(20, "Describe what you learned.").max(1800),
  next_steps: z.string().trim().min(10, "Describe an improvement you would make next.").max(1200),
});

export type Reflection = z.infer<typeof reflectionSchema>;

export type PortfolioSnapshot = {
  name: string;
  websiteType: string;
  completedRoadmapStages: number;
  totalRoadmapStages: number;
  testChecks: number;
  totalTestChecks: number;
  deploymentUrl?: string | null;
  reflection: Reflection;
};

function textBlock(value: string): string {
  // Plain-text export: normalize line endings and neutralize HTML in case the
  // learner later pastes this Markdown into a renderer that allows HTML.
  return value.replace(/\r\n?/g, "\n").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export function makePortfolioMarkdown(data: PortfolioSnapshot): string {
  const { reflection: r } = data;
  const url = data.deploymentUrl ? `Published URL (learner-reported, not automatically verified): ${data.deploymentUrl}` : "Published URL: Not recorded";
  return `# ${textBlock(data.name)} — Website Project Case Study

Website type: ${textBlock(data.websiteType)}
${url}
Roadmap: ${data.completedRoadmapStages}/${data.totalRoadmapStages} stages recorded complete
Website test checklist: ${data.testChecks}/${data.totalTestChecks} learner-confirmed checks

## Problem
${textBlock(r.problem)}

## Intended audience
${textBlock(r.audience)}

## Solution and implementation
${textBlock(r.solution)}

## Challenges and decisions
${textBlock(r.challenges)}

## What I learned
${textBlock(r.lessons)}

## Next improvements
${textBlock(r.next_steps)}

---
Created with StackVeya. All descriptions are supplied by the learner. Checklist counts reflect self-reported progress, not third-party certification. Add only real screenshots, links, metrics and test evidence before sharing with recruiters.
`;
}
