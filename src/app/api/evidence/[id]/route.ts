import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { EVIDENCE_BUCKET } from "@/lib/evidence";

export const dynamic = "force-dynamic";

/**
 * Authorised download: row-level security decides whether the caller may see the
 * file record (owner, or a lecturer authorised for it). A 60-second signed URL is
 * then issued. No permanent public URLs exist.
 */
export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) return NextResponse.json({ error: "Not found" }, { status: 404 });
  let supabase;
  try { supabase = await createClient(); } catch { return NextResponse.json({ error: "Storage is not configured" }, { status: 503 }); }
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.redirect(new URL("/sign-in", request.url));
  const { data: file } = await supabase.from("evidence_files").select("storage_path,original_name").eq("id", id).maybeSingle();
  if (!file) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const { data, error } = await supabase.storage.from(EVIDENCE_BUCKET).createSignedUrl(file.storage_path, 60, { download: file.original_name });
  if (error || !data?.signedUrl) return NextResponse.json({ error: "Could not create a download link" }, { status: 502 });
  const response = NextResponse.redirect(data.signedUrl);
  response.headers.set("Cache-Control", "no-store");
  return response;
}
