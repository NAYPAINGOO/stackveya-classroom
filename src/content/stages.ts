import type { CategoryKey, Stage } from "@/content/types";
import { stagesOneToFive } from "@/content/stages-1-5";
import { stagesSixToTen } from "@/content/stages-6-10";

export const stages: Stage[] = [...stagesOneToFive, ...stagesSixToTen];

export function getStage(slug: string): Stage | undefined {
  return stages.find(stage => stage.slug === slug);
}

/** Progress items are the "students must learn" topics followed by the practical activities. */
export function stageProgressKeys(stage: Stage): string[] {
  return [...stage.learn.map((_, i) => `learn-${i}`), ...stage.activities.map((_, i) => `activity-${i}`)];
}

export const learningCategories: { key: CategoryKey; title: string; description: string; stages: number[]; tone: "sage" | "peach" | "navy" | "terracotta"; anchor: string }[] = [
  { key: "planning", title: "Planning & Requirements", description: "Turn an idea into objectives, users, requirements, user stories and wireframes, and learn to prompt AI well.", stages: [1, 2], tone: "sage", anchor: "planning" },
  { key: "frontend", title: "UI/UX & Frontend", description: "Set up your tools, then build responsive interfaces with HTML, CSS, JavaScript and React.", stages: [3, 4], tone: "peach", anchor: "frontend" },
  { key: "backend", title: "Backend & Database", description: "Design databases, build REST APIs and connect everything into a working full-stack application.", stages: [5, 6, 7], tone: "navy", anchor: "backend" },
  { key: "testing", title: "Testing & Deployment", description: "Test, debug, deploy and maintain your project the way professional teams do.", stages: [8, 9, 10], tone: "terracotta", anchor: "testing" },
];
