import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getStage } from "@/content/stages";

export const dynamic = "force-dynamic";

/** Returns the signed-in learner's saved progress for one stage. Public stage pages stay static and call this from the browser. */
export async function GET(request: NextRequest) {
  const slug = request.nextUrl.searchParams.get("stage") ?? "";
  if (!getStage(slug)) return NextResponse.json({ error: "Unknown stage" }, { status: 400 });
  let supabase;
  try { supabase = await createClient(); }
  catch { return NextResponse.json({ signedIn: false, configured: false }, { headers: { "Cache-Control": "no-store" } }); }
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ signedIn: false, configured: true }, { headers: { "Cache-Control": "no-store" } });
  const { data, error } = await supabase.from("stage_progress")
    .select("completed_items,quiz_score,quiz_total").eq("user_id", user.id).eq("stage_slug", slug).maybeSingle();
  if (error) return NextResponse.json({ signedIn: true, configured: true, error: "Progress table unavailable. Apply migration 0005." }, { status: 200, headers: { "Cache-Control": "no-store" } });
  return NextResponse.json({
    signedIn: true, configured: true,
    completed: data?.completed_items ?? [],
    quiz: data?.quiz_total ? { score: data.quiz_score, total: data.quiz_total } : null,
  }, { headers: { "Cache-Control": "no-store" } });
}
