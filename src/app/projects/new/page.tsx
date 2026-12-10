import { WorkspaceShell } from "@/components/workspace-shell";
import { ProjectForm } from "@/components/project-form";
import { hasCompletedOnboarding, requireUser } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function NewProjectPage() {
  const { supabase, user } = await requireUser();
  const { complete, profile } = await hasCompletedOnboarding(user.id, supabase);
  if (!complete) redirect("/onboarding");
  return <WorkspaceShell title="Plan your next website" subtitle="Start with your visitor and a small achievable scope. Your answers from onboarding are pre-filled — edit anything. Creating the project opens your PBL Workspace.">
    <ProjectForm defaults={{
      website_type: profile.website_type ?? undefined,
      problem: profile.website_problem ?? "",
      features: profile.website_features ?? "",
      audience: profile.target_audience ?? "",
      experience_level: profile.experience_level as "beginner" | "some_experience" | "intermediate",
      available_minutes_per_week: profile.available_minutes_per_week ?? 120,
    }}/>
  </WorkspaceShell>;
}
