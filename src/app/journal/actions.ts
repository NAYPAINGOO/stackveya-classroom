"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { journalSchema } from "@/lib/pbl";

export type JournalState = { error?: string; values?: Record<string, string> };

export async function createJournalEntry(_prev: JournalState, formData: FormData): Promise<JournalState> {
  const values = Object.fromEntries([...formData.entries()].map(([k, v]) => [k, String(v)]));
  const parsed = journalSchema.safeParse(values);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Check the entry.", values };
  const { supabase, user } = await requireUser();
  const { project_id, stage_number, ...rest } = parsed.data;
  if (project_id) {
    const { data } = await supabase.from("projects").select("id").eq("id", project_id).eq("user_id", user.id).maybeSingle();
    if (!data) return { error: "Choose one of your own projects.", values };
  }
  const { error } = await supabase.from("ai_journal_entries").insert({
    user_id: user.id, project_id: project_id || null, stage_number: stage_number === "" ? null : stage_number, ...rest,
  });
  if (error) return { error: "Could not save the entry. Check that migration 0005 has been applied.", values };
  revalidatePath("/journal");
  revalidatePath("/dashboard");
  redirect(`/journal?message=${encodeURIComponent("Journal entry saved.")}${project_id ? `&project=${project_id}` : ""}`);
}

export async function deleteJournalEntry(formData: FormData) {
  const id = String(formData.get("id") ?? "");
  if (!/^[a-f\d-]{36}$/i.test(id)) redirect("/journal");
  const { supabase, user } = await requireUser();
  const { error } = await supabase.from("ai_journal_entries").delete().eq("id", id).eq("user_id", user.id);
  revalidatePath("/journal");
  redirect(`/journal?${error ? "error=Could%20not%20delete%20the%20entry." : "message=Entry%20deleted."}`);
}
