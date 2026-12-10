import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { buildStaticSiteZip } from "@/lib/site-export";

export const runtime = "nodejs";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) return new Response("Invalid project ID.", { status: 400 });
  const { supabase, user } = await requireUser();
  const { data: project } = await supabase.from("projects").select("name")
    .eq("id", id).eq("user_id", user.id).maybeSingle();
  if (!project) return new Response("Project not found.", { status: 404 });
  const { data: files, error } = await supabase.from("site_files").select("path,current_content")
    .eq("project_id", id).eq("user_id", user.id);
  if (error || !files?.length) return new Response("No saved website files to export.", { status: 404 });
  const html = files.find(f => f.path === "index.html")?.current_content;
  const css = files.find(f => f.path === "styles.css")?.current_content;
  if (!html || css === undefined) return new Response("Missing website files.", { status: 409 });
  let bytes: Uint8Array;
  try { bytes = await buildStaticSiteZip(project.name, html, css); }
  catch { return new Response("Website files failed safety validation.", { status: 422 }); }
  const name = project.name.toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/^-|-$/g, "").slice(0, 50) || "website";
  return new Response(new Uint8Array(bytes), {
    status: 200,
    headers: {
      "Content-Type": "application/zip",
      "Content-Disposition": `attachment; filename="${name}-website.zip"`,
      "Content-Length": String(bytes.byteLength),
      "Cache-Control": "private, no-store, max-age=0",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
