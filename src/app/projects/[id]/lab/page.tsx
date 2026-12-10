import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { WorkspaceShell } from "@/components/workspace-shell";
import { WebsiteGenerator } from "@/components/website-generator";
import { CodeLab } from "@/components/code-lab";
import { aiConfigured } from "@/lib/ai/provider";
import type { SavedFile } from "@/lib/website";

export default async function CodeLabPage({ params, searchParams }: {
  params: Promise<{ id: string }>; searchParams: Promise<{ message?: string }>;
}) {
  const { id } = await params;
  const qs = await searchParams;
  const { supabase, user } = await requireUser();
  const { data: project } = await supabase.from("projects").select("id,name,status")
    .eq("id", id).eq("user_id", user.id).maybeSingle();
  if (!project) notFound();
  const [{ data: files, error: filesError }, { data: templates }] = await Promise.all([
    supabase.from("site_files").select("id,path,current_content,updated_at,generation_source")
      .eq("project_id", id).eq("user_id", user.id).order("path"),
    supabase.from("site_templates").select("id,title,description").eq("is_published", true).order("title"),
  ]);
  if (filesError) throw new Error("Could not load Code Lab files. Check your Supabase migration status.");
  const { data: versions } = files?.length ? await supabase.from("site_file_versions")
    .select("site_file_id,version,created_at,source").in("site_file_id", files.map(f => f.id))
    .eq("user_id", user.id).order("version", { ascending: false }).limit(100) : { data: [] };
  return <WorkspaceShell title="Beginner Frontend Practice — HTML/CSS" subtitle={`Project: ${project.name}. A beginner practice space for static HTML and CSS. It is not a full-stack IDE: build your real React/Express application in VS Code (see the project setup guide).`}>
    <Link href={`/projects/${id}`} className="mb-6 inline-block text-sm font-semibold text-indigo-700">← Back to project</Link>
    {qs.message && <p role="status" className="mb-5 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-800">{qs.message}</p>}
    {project.status === "active" ? <div className="space-y-6"><WebsiteGenerator projectId={id} hasFiles={!!files?.length} templates={templates ?? []} aiEnabled={aiConfigured()}/>{files?.length ? <CodeLab key={files.map(f => f.updated_at).join(":")} projectId={id} files={files as SavedFile[]} versions={versions ?? []}/> : <p className="rounded-2xl border border-dashed border-slate-300 bg-white p-7 text-sm text-slate-600">Generate your first website above to open the editor, responsive preview, version history and ZIP export.</p>}</div>
      : <p className="rounded-2xl bg-amber-50 p-6 text-amber-900">Restore this project to edit or regenerate its website.</p>}
  </WorkspaceShell>;
}
