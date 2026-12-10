import "server-only";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function requireUser() {
  const supabase = await createClient();
  // getUser validates the session with Supabase Auth rather than trusting user-controlled cookies.
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) redirect("/sign-in");
  return { supabase, user };
}

export async function requireAdmin() {
  const context = await requireUser();
  const { data, error } = await context.supabase.from("user_roles")
    .select("role").eq("user_id", context.user.id).eq("role", "admin").maybeSingle();
  if (error || !data) redirect("/dashboard");
  return context;
}

export async function hasCompletedOnboarding(userId: string, supabase: Awaited<ReturnType<typeof createClient>>) {
  const { data, error } = await supabase.from("profiles")
    .select("display_name, experience_level, website_purpose, target_audience, learning_preference, available_minutes_per_week, website_type, website_problem, website_features")
    .eq("id", userId).single();
  if (error) throw new Error("Unable to load your profile. Check that database migrations have been applied.");
  return { complete: !!(data.experience_level && data.website_purpose && data.target_audience && data.learning_preference && data.available_minutes_per_week), profile: data };
}

export async function requireLecturer() {
  const context = await requireUser();
  const { data, error } = await context.supabase.from("user_roles")
    .select("role").eq("user_id", context.user.id).eq("role", "lecturer").maybeSingle();
  if (error || !data) redirect("/dashboard?error=" + encodeURIComponent("The lecturer area is only available to lecturer accounts."));
  return context;
}
