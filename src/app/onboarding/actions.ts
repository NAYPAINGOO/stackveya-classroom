"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import { onboardingSchema } from "@/lib/learning";

export type FormState = { error?: string };

export async function saveOnboarding(_previous: FormState, formData: FormData): Promise<FormState> {
  const result = onboardingSchema.safeParse(Object.fromEntries(formData));
  if (!result.success) return { error: result.error.issues[0]?.message ?? "Please check your answers." };
  const { supabase, user } = await requireUser();
  // website_purpose is kept in sync with the problem statement so existing completion checks and reports keep working.
  const { error } = await supabase.from("profiles").upsert({ id: user.id, ...result.data, website_purpose: result.data.website_problem.slice(0, 300) }, { onConflict: "id" });
  if (error) return { error: "Could not save your answers. Confirm that database migrations up to 0006 are installed." };
  revalidatePath("/dashboard");
  redirect("/dashboard");
}
