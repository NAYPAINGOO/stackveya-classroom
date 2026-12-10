import "server-only";
import type { createClient } from "@/lib/supabase/server";
import { TEST_CHECKLIST, checklistProgress } from "@/lib/deployment";
import { reflectionSchema, type PortfolioSnapshot } from "@/lib/portfolio";

type Supabase = Awaited<ReturnType<typeof createClient>>;

export async function loadPortfolioData(supabase: Supabase, userId: string, projectId: string) {
  const { data: project, error: projectError } = await supabase.from("projects")
    .select("id,name,website_type,status").eq("id", projectId).eq("user_id", userId).maybeSingle();
  if (projectError) throw new Error("Could not load the portfolio project.");
  if (!project) return null;
  const [{ data: reflection, error: reflectionError }, { data: steps, error: stepsError },
    { data: checks, error: checksError }, { data: records, error: recordsError }] = await Promise.all([
    supabase.from("project_reflections").select("problem,audience,solution,challenges,lessons,next_steps,updated_at")
      .eq("project_id", projectId).eq("user_id", userId).maybeSingle(),
    supabase.from("roadmap_steps").select("status").eq("project_id", projectId).eq("user_id", userId),
    supabase.from("deployment_checklists").select("item_key,completed").eq("project_id", projectId).eq("user_id", userId),
    supabase.from("deployment_records").select("deployed_url,provider,created_at")
      .eq("project_id", projectId).eq("user_id", userId).order("created_at", { ascending: false }).limit(1),
  ]);
  if (reflectionError || stepsError || checksError || recordsError) {
    throw new Error("Could not load portfolio data. Apply migration 0004 and try again.");
  }
  const parsedReflection = reflectionSchema.safeParse(reflection);
  const savedReflection = parsedReflection.success ? parsedReflection.data : null;
  const completedSteps = (steps ?? []).filter(step => step.status === "completed").length;
  const tests = checklistProgress(TEST_CHECKLIST, checks ?? []);
  const latestRecord = records?.[0] ?? null;
  const snapshot: PortfolioSnapshot | null = savedReflection ? {
    name: project.name, websiteType: project.website_type,
    completedRoadmapStages: completedSteps, totalRoadmapStages: (steps ?? []).length,
    testChecks: tests.completed, totalTestChecks: tests.total,
    deploymentUrl: latestRecord?.deployed_url ?? null, reflection: savedReflection,
  } : null;
  return { project, savedReflection, reflectionUpdatedAt: reflection?.updated_at ?? null, snapshot, latestRecord, tests };
}
