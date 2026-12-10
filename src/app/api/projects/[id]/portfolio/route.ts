import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { loadPortfolioData } from "@/lib/portfolio-data";
import { makePortfolioMarkdown } from "@/lib/portfolio";

export const runtime = "nodejs";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) return new Response("Invalid project ID.", { status: 400 });
  const { supabase, user } = await requireUser();
  const data = await loadPortfolioData(supabase, user.id, id);
  if (!data) return new Response("Project not found.", { status: 404 });
  if (!data.snapshot) return new Response("Save your portfolio reflection first.", { status: 409 });
  const markdown = makePortfolioMarkdown(data.snapshot);
  const filename = data.project.name.toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/^-|-$/g, "").slice(0, 50) || "portfolio";
  return new Response(markdown, { status: 200, headers: {
    "Content-Type": "text/markdown; charset=utf-8",
    "Content-Disposition": `attachment; filename="${filename}-case-study.md"`,
    "Content-Length": String(Buffer.byteLength(markdown, "utf8")),
    "Cache-Control": "private, no-store, max-age=0",
    "X-Content-Type-Options": "nosniff",
  } });
}
