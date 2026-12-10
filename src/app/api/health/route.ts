import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { aiConfigured } from "@/lib/ai/provider";

export const dynamic = "force-dynamic";

const tables = ["profiles", "projects", "stage_progress", "pbl_milestones", "ai_journal_entries", "cohorts", "assignments", "assignment_submissions", "evidence_files", "project_stacks", "video_reports"] as const;

/**
 * Health check. Never returns secret values.
 * GET /api/health            → configuration flags (public)
 * GET /api/health?deep=1     → also checks tables and the evidence bucket (signed-in admins only)
 */
export async function GET(request: NextRequest) {
  const headers = { "Cache-Control": "no-store" };
  const supabaseConfigured = !!(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
  const body: Record<string, unknown> = {
    app: "ok",
    supabase: supabaseConfigured ? "configured" : "not_configured",
    ai: aiConfigured() ? "configured" : "not_configured",
    contactEmail: process.env.NEXT_PUBLIC_CONTACT_EMAIL ? "configured" : "not_configured",
    checkedAt: new Date().toISOString(),
  };
  if (request.nextUrl.searchParams.get("deep") !== "1" || !supabaseConfigured) return NextResponse.json(body, { headers });
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ ...body, deep: "sign in as an admin to run deep checks" }, { status: 401, headers });
  const { data: admin } = await supabase.from("user_roles").select("role").eq("user_id", user.id).eq("role", "admin").maybeSingle();
  if (!admin) return NextResponse.json({ ...body, deep: "admin role required" }, { status: 403, headers });
  const results: Record<string, string> = {};
  for (const table of tables) {
    const { error } = await supabase.from(table).select("*", { count: "exact", head: true });
    results[table] = error ? "missing_or_denied" : "ok";
  }
  const { error: bucketError } = await supabase.storage.from("pbl-evidence").list("", { limit: 1 });
  results["storage:pbl-evidence"] = bucketError ? "missing_or_denied" : "ok";
  return NextResponse.json({ ...body, deep: results }, { headers });
}
