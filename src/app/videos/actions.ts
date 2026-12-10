"use server";

import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { getExternalVideo } from "@/content/video-resources";
import { getVideo } from "@/content/videos";

async function session() {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    return user ? { supabase, user } : null;
  } catch { return null; }
}

const reportSchema = z.object({
  videoId: z.string().max(80),
  reason: z.enum(["unavailable", "embed_blocked", "outdated", "wrong_content", "other"]),
  details: z.string().trim().max(500),
});

export async function reportVideo(input: { videoId: string; reason: string; details: string }): Promise<{ ok: true } | { ok: false; guest?: boolean; error?: string }> {
  const parsed = reportSchema.safeParse(input);
  if (!parsed.success || !getExternalVideo(parsed.data.videoId)) return { ok: false, error: "Invalid report." };
  const s = await session();
  if (!s) return { ok: false, guest: true };
  const { error } = await s.supabase.from("video_reports").insert({ video_id: parsed.data.videoId, reporter_id: s.user.id, reason: parsed.data.reason, details: parsed.data.details });
  if (error) return { ok: false, error: "Could not send the report. The video_reports table may not be installed (migration 0006)." };
  return { ok: true };
}

export async function setLessonComplete(input: { lesson: string; done: boolean }): Promise<{ ok: true } | { ok: false; error: string }> {
  if (!getVideo(input.lesson)) return { ok: false, error: "Unknown lesson." };
  const s = await session();
  if (!s) return { ok: false, error: "Sign in first." };
  const q = input.done
    ? s.supabase.from("video_lesson_progress").upsert({ user_id: s.user.id, lesson_slug: input.lesson, completed_at: new Date().toISOString() }, { onConflict: "user_id,lesson_slug" })
    : s.supabase.from("video_lesson_progress").delete().eq("user_id", s.user.id).eq("lesson_slug", input.lesson);
  const { error } = await q;
  return error ? { ok: false, error: "Could not save. Check that migration 0006 is applied." } : { ok: true };
}
