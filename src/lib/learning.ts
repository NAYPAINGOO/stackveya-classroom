import { z } from "zod";
import { legacyWebsiteTypes, websiteTypeKeys, websiteTypeLabel } from "@/content/website-types";
import { recommendProject } from "@/lib/project-recommendation";

export const stages = ["plan", "prompt", "design", "build", "test", "deploy", "reflect"] as const;
export type Stage = (typeof stages)[number];

export const onboardingSchema = z.object({
  display_name: z.string().trim().min(1).max(80),
  experience_level: z.enum(["beginner", "some_experience", "intermediate"]),
  website_type: z.enum(websiteTypeKeys, { message: "Choose a website type." }),
  website_problem: z.string().trim().min(10, "Describe the problem in at least 10 characters.").max(600),
  target_audience: z.string().trim().min(2, "Say who will use the website.").max(200),
  website_features: z.string().trim().min(5, "Describe what users should be able to do.").max(1000),
  learning_preference: z.enum(["reading", "hands_on", "mixed"]),
  available_minutes_per_week: z.coerce.number<number>().int().min(15).max(10080),
});

/** Legacy project values (restaurant/event/education) are accepted and mapped to the canonical key. */
const websiteTypeField = z.preprocess(
  v => (typeof v === "string" && v in legacyWebsiteTypes ? legacyWebsiteTypes[v] : v),
  z.enum(websiteTypeKeys, { message: "Choose a website type." }),
);
const yesNoUnsure = z.enum(["yes", "no", "unsure"], { message: "Choose yes, no or not sure." });

export const projectSchema = z.object({
  name: z.string().trim().min(2, "Project name must be at least 2 characters.").max(100),
  website_type: websiteTypeField,
  problem: z.string().trim().min(10, "Describe the problem in at least 10 characters.").max(600),
  audience: z.string().trim().min(2, "Say who will use the website.").max(200),
  goals: z.string().trim().min(10, "Describe the goals in at least 10 characters.").max(1500),
  pages: z.string().trim().min(2, "List at least one page.").max(500),
  features: z.string().trim().max(1000),
  needs_accounts: yesNoUnsure,
  needs_data_storage: yesNoUnsure,
  user_roles: z.string().trim().max(300),
  visual_preference: z.string().trim().max(300),
  experience_level: z.enum(["beginner", "some_experience", "intermediate"]),
  available_minutes_per_week: z.coerce.number<number>().int().min(15).max(10080),
});

export type ProjectInput = z.infer<typeof projectSchema>;
export type RoadmapStep = {
  stage: Stage;
  title: string;
  description: string;
  position: number;
  status: "available" | "locked" | "in_progress" | "completed";
};

const defaults: Record<Stage, { title: string; description: string }> = {
  plan: { title: "Shape your website idea", description: "Review your brief, identify your visitors and choose a realistic first release." },
  prompt: { title: "Write your first effective prompt", description: "Use a clear goal, audience, requirements and acceptance criteria to guide an AI assistant." },
  design: { title: "Sketch the layout", description: "Choose a content hierarchy, accessible colors and a responsive layout for your pages." },
  build: { title: "Build your HTML and CSS", description: "Create semantic pages and a shared stylesheet; check each page in a browser." },
  test: { title: "Test what you built", description: "Check mobile layouts, navigation, images, semantics, keyboard access and links." },
  deploy: { title: "Publish your static website", description: "Export your files and follow a static-host deployment guide; record the published URL." },
  reflect: { title: "Tell your project story", description: "Document decisions, challenges, evidence and what you would improve next." },
};

export function makeRoadmap(project: ProjectInput): RoadmapStep[] {
  return stages.map((stage, i) => ({
    stage,
    title: defaults[stage].title,
    description: stage === "plan"
      ? `Start with a ${websiteTypeLabel(project.website_type)} for ${project.audience}. ${defaults.plan.description}`
      : defaults[stage].description,
    position: i + 1,
    status: i === 0 ? "available" : "locked",
  }));
}

function splitList(value: string, max: number) {
  return [...new Set(value.split(/[,\n]/).map(p => p.trim()).filter(Boolean))].slice(0, max);
}

/**
 * The saved brief. The rule-based suggestion is stored separately as
 * `suggestion` and is NOT applied: the student's own answers stay authoritative,
 * and the technology stack is chosen (and can be changed) on the Stack page.
 */
export function makeBrief(project: ProjectInput) {
  const suggestion = recommendProject(project.website_type, project.problem, project.user_roles || project.audience, `${project.goals} ${project.features}`);
  return {
    schema_version: 2,
    website_type: project.website_type,
    website_type_label: websiteTypeLabel(project.website_type),
    problem: project.problem,
    audience: project.audience,
    goals: project.goals,
    pages: splitList(project.pages, 12),
    features: splitList(project.features, 12),
    needs_accounts: project.needs_accounts,
    needs_data_storage: project.needs_data_storage,
    user_roles: splitList(project.user_roles, 8),
    visual_preference: project.visual_preference,
    experience_level: project.experience_level,
    available_minutes_per_week: project.available_minutes_per_week,
    suggestion: {
      note: "Rule-based suggestion only. It was not applied automatically; review it in the PBL Workspace and choose your stack on the Stack page.",
      backend: suggestion.backend, database: suggestion.database, auth: suggestion.auth,
      features: suggestion.features, related_project: suggestion.project,
    },
    scope_guidance: suggestion.backend
      ? "Plan a minimum viable version first: the core user journey, one data model and sign-in only if your users need it. Add extras after it works end to end."
      : "Start with a frontend-only version. Add a backend and database only when users need to save or change data.",
  };
}

export function progressPercentage(steps: { status: string }[]): number {
  if (!steps.length) return 0;
  return Math.round((steps.filter(step => step.status === "completed").length / steps.length) * 100);
}

export function canCompleteStep(steps: { position: number; status: string }[], position: number): boolean {
  const current = steps.find(step => step.position === position);
  return !!current && current.status !== "completed" && steps.every(step => step.position >= position || step.status === "completed");
}
