import { requireUser } from "@/lib/auth";
import { OnboardingForm } from "@/components/onboarding-form";
import { WorkspaceShell } from "@/components/workspace-shell";

export default async function OnboardingPage() {
  const { supabase, user } = await requireUser();
  const { data } = await supabase.from("profiles").select("*").eq("id", user.id).maybeSingle();
  return <WorkspaceShell title="Plan your website" subtitle="Tell us what you want to build. We suggest a starting point; you and your lecturer make the final decisions.">
    <OnboardingForm defaults={{
      display_name: data?.display_name ?? user.user_metadata?.display_name ?? "",
      experience_level: data?.experience_level,
      website_type: data?.website_type,
      website_problem: data?.website_problem ?? data?.website_purpose,
      website_features: data?.website_features,
      target_audience: data?.target_audience,
      learning_preference: data?.learning_preference,
      available_minutes_per_week: data?.available_minutes_per_week,
    }}/>
  </WorkspaceShell>;
}
