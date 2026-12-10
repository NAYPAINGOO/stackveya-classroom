"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";

export async function joinClass(formData: FormData) {
  const code = String(formData.get("code") ?? "").trim().toUpperCase();
  if (!/^[A-Z0-9]{6,12}$/.test(code)) redirect("/dashboard?error=" + encodeURIComponent("Enter the 6–12 character class code from your lecturer.") + "#classes");
  const { supabase } = await requireUser();
  const { data, error } = await supabase.rpc("join_cohort", { p_code: code });
  if (error) redirect("/dashboard?error=" + encodeURIComponent("Class code not found or the class is closed.") + "#classes");
  revalidatePath("/dashboard");
  redirect("/dashboard?message=" + encodeURIComponent(`You joined ${String(data)}.`) + "#classes");
}

export async function leaveClass(formData: FormData) {
  const cohortId = String(formData.get("cohort_id") ?? "");
  if (!/^[a-f\d-]{36}$/i.test(cohortId)) redirect("/dashboard");
  const { supabase, user } = await requireUser();
  const { error } = await supabase.from("cohort_members").delete().eq("cohort_id", cohortId).eq("user_id", user.id);
  revalidatePath("/dashboard");
  redirect("/dashboard?" + (error ? "error=" + encodeURIComponent("Could not leave the class.") : "message=" + encodeURIComponent("You left the class. Your lecturer can no longer see your work.")) + "#classes");
}
