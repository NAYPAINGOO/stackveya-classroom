import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getVideo } from "@/content/videos";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const lesson = request.nextUrl.searchParams.get("lesson") ?? "";
  const headers = { "Cache-Control": "no-store" };
  if (!getVideo(lesson)) return NextResponse.json({ error: "Unknown lesson" }, { status: 400, headers });
  let supabase;
  try { supabase = await createClient(); } catch { return NextResponse.json({ signedIn: false, configured: false }, { headers }); }
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ signedIn: false }, { headers });
  const { data, error } = await supabase.from("video_lesson_progress").select("completed_at").eq("user_id", user.id).eq("lesson_slug", lesson).maybeSingle();
  if (error) return NextResponse.json({ signedIn: true, error: "Lesson progress is unavailable. Apply migration 0006." }, { headers });
  return NextResponse.json({ signedIn: true, completed: !!data }, { headers });
}
