import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

/** The signed-in learner's own projects (id + name only), for "Save as PBL Evidence" pickers. */
export async function GET() {
  const headers = { "Cache-Control": "no-store" };
  let supabase;
  try { supabase = await createClient(); } catch { return NextResponse.json({ signedIn: false, configured: false, projects: [] }, { headers }); }
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ signedIn: false, projects: [] }, { headers });
  const { data, error } = await supabase.from("projects").select("id,name").eq("user_id", user.id).order("updated_at", { ascending: false }).limit(50);
  if (error) return NextResponse.json({ signedIn: true, projects: [], error: "Projects are unavailable." }, { headers });
  return NextResponse.json({ signedIn: true, projects: data ?? [] }, { headers });
}
