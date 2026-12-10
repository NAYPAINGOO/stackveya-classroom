import { notFound } from "next/navigation";
import { WorkspaceShell } from "@/components/workspace-shell";
import { ProjectForm } from "@/components/project-form";
import { requireUser } from "@/lib/auth";
import type { ProjectFormDefaults } from "@/components/project-form";

export default async function EditProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase, user } = await requireUser();
  const [{ data: project }, { data: latest }] = await Promise.all([
    supabase.from("projects").select("id,name,website_type").eq("id", id).eq("user_id", user.id).maybeSingle(),
    supabase.from("project_briefs").select("brief").eq("project_id", id).order("version", { ascending: false }).limit(1).maybeSingle(),
  ]);
  if (!project || !latest) notFound();
  // Briefs saved before schema_version 2 lack problem/accounts/storage/roles; those fields start empty.
  const brief = latest.brief as ProjectFormDefaults & { pages?: string[]; features?: string[]; user_roles?: string[] | string };
  const list = (v: unknown) => Array.isArray(v) ? v.join(", ") : typeof v === "string" ? v : "";
  return <WorkspaceShell title="Improve your project brief" subtitle="Save a new revision without losing your previous approved brief. Your current roadmap stays intact.">
    <ProjectForm projectId={id} defaults={{
      name: project.name,
      website_type: project.website_type,
      problem: brief.problem ?? "",
      audience: brief.audience,
      needs_accounts: brief.needs_accounts,
      needs_data_storage: brief.needs_data_storage,
      user_roles: list(brief.user_roles),
      goals: brief.goals,
      pages: list(brief.pages),
      features: list(brief.features),
      visual_preference: brief.visual_preference,
      experience_level: brief.experience_level,
      available_minutes_per_week: brief.available_minutes_per_week,
    }}/>
  </WorkspaceShell>;
}
