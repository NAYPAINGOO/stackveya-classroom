"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { makeStarterSite, assertSiteBundle, filePathSchema, sanitizeWebsiteHtml, sanitizeCss } from "@/lib/website";
import { runMeteredAI, AiRequestError } from "@/lib/ai/usage";
import { aiConfigured, codeExplanationSchema, generatedSiteSchema } from "@/lib/ai/provider";

export type GeneratorState = { error?: string };
export type SaveResult = { error?: string; saved?: string; version?: number; note?: string };
export type ExplainResult = { error?: string; source?: "ai" | "rule_based"; explanation?: string; concepts?: string[]; next_steps?: string[] };

export async function generateWebsite(_previous: GeneratorState, formData: FormData): Promise<GeneratorState> {
  const parsed = z.object({
    project_id: z.uuid(), mode: z.enum(["template", "ai"]), style: z.enum(["indigo", "teal", "coral"]),
    template_id: z.union([z.literal(""), z.uuid()]).default(""),
  }).safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: "Choose a valid generation mode, visual direction and project." };
  const { supabase, user } = await requireUser();
  const id = parsed.data.project_id;
  const { data: project } = await supabase.from("projects").select("id,name,status").eq("id", id).eq("user_id", user.id).maybeSingle();
  if (!project || project.status !== "active") return { error: "Project not found or inactive." };
  const { data: current } = await supabase.from("site_files").select("id").eq("project_id", id).limit(1);
  if (current?.length && formData.get("replace") !== "on") return { error: "Your project already has code. Check the replacement box to generate a new site. File history will be kept." };
  const { data: latestBrief } = await supabase.from("project_briefs").select("brief").eq("project_id", id)
    .eq("user_id", user.id).order("version", { ascending: false }).limit(1).maybeSingle();
  if (!latestBrief) return { error: "Create and approve a project brief before generating a site." };
  const brief = latestBrief.brief as Record<string, unknown>;
  let result = makeStarterSite(project.name, brief, parsed.data.style);
  let source: "template" | "ai" = "template";

  if (parsed.data.mode === "ai") {
    if (!aiConfigured()) return { error: "OpenAI is not configured. Generate a working template website instead." };
    try {
      const output = await runMeteredAI(supabase, id, "website_generation",
        `Project name: ${project.name}\nApproved brief: ${JSON.stringify(brief).slice(0, 8000)}\nVisual direction: ${parsed.data.style}\nReturn only safe static HTML and CSS.`, generatedSiteSchema);
      result = output;
      source = "ai";
    } catch (error) {
      return { error: error instanceof AiRequestError ? error.message : "AI generation failed. Your existing files were preserved." };
    }
  } else if (parsed.data.template_id) {
    const { data: template } = await supabase.from("site_templates").select("html,css,title")
      .eq("id", parsed.data.template_id).eq("is_published", true).maybeSingle();
    if (!template) return { error: "The chosen starter template is unavailable." };
    result = { html: template.html, css: template.css, explanation: `Curated starter template: ${template.title}` };
  }
  let safe;
  try { safe = assertSiteBundle(result); }
  catch { return { error: "The generated website did not pass HTML/CSS safety or size validation. No files were replaced." }; }

  const { error } = await supabase.rpc("write_site_files", {
    p_project: id, p_html: safe.html, p_css: safe.css,
    p_replace: !!current?.length, p_source: source,
  });
  if (error) return { error: "Could not save website files. Ensure migration 0003 is applied and the project is active." };
  revalidatePath(`/projects/${id}/lab`);
  redirect(`/projects/${id}/lab?message=${encodeURIComponent(source === "ai" ? "AI-generated website saved and versioned." : "Template website saved and versioned.")}`);
}

export async function saveWebsiteFile(projectId: string, path: string, content: string): Promise<SaveResult> {
  const parsed = z.object({ projectId: z.uuid(), path: filePathSchema, content: z.string().max(100000) })
    .safeParse({ projectId, path, content });
  if (!parsed.success) return { error: "Invalid file or content size." };
  const { supabase, user } = await requireUser();
  const { data: project } = await supabase.from("projects").select("id,status")
    .eq("id", projectId).eq("user_id", user.id).maybeSingle();
  if (!project || project.status !== "active") return { error: "This project cannot be edited." };

  let safe: string;
  try { safe = path === "index.html" ? sanitizeWebsiteHtml(content) : sanitizeCss(content); }
  catch (error) { return { error: error instanceof Error ? error.message : "Unsafe code was rejected." }; }
  const { data, error } = await supabase.rpc("save_site_file", { p_project: projectId, p_path: path, p_content: safe });
  if (error) return { error: "Save failed. Generate the starter website and apply migration 0003 first." };
  revalidatePath(`/projects/${projectId}/lab`);
  return { saved: safe, version: typeof data === "number" ? data : undefined,
    note: path === "index.html" && safe !== content ? "Saved. Unsupported or unsafe HTML was removed during validation." : "File saved as a new revision." };
}

export async function restoreWebsiteFile(projectId: string, path: string, version: number): Promise<SaveResult> {
  if (!z.uuid().safeParse(projectId).success || !filePathSchema.safeParse(path).success || !Number.isInteger(version) || version < 1) return { error: "Invalid restore request." };
  const { supabase, user } = await requireUser();
  const { data: file } = await supabase.from("site_files").select("id").eq("project_id", projectId).eq("user_id", user.id).eq("path", path).maybeSingle();
  if (!file) return { error: "File not found." };
  const { data: revision } = await supabase.from("site_file_versions").select("content")
    .eq("site_file_id", file.id).eq("user_id", user.id).eq("version", version).maybeSingle();
  if (!revision) return { error: "That revision is unavailable." };
  return saveWebsiteFile(projectId, path, revision.content);
}

export async function explainWebsiteFile(projectId: string, path: string): Promise<ExplainResult> {
  if (!z.uuid().safeParse(projectId).success || !filePathSchema.safeParse(path).success) return { error: "Invalid file." };
  const { supabase, user } = await requireUser();
  const { data: file } = await supabase.from("site_files").select("current_content")
    .eq("project_id", projectId).eq("user_id", user.id).eq("path", path).maybeSingle();
  if (!file) return { error: "Save the file first so it can be explained." };
  if (!aiConfigured()) return {
    source: "rule_based",
    explanation: path === "index.html"
      ? "HTML describes the page structure and meaning. Headings, navigation and main sections organize information for visitors and assistive technology."
      : "CSS controls appearance, spacing, typography and layout. Class selectors target HTML elements, while media queries adapt designs to smaller screens.",
    concepts: path === "index.html" ? ["Semantic elements such as main and section", "Links connect parts of a page"] : ["Selectors apply styles to matching elements", "Media queries support responsive layouts"],
    next_steps: ["Test the saved website at 375px and 1200px widths", "Use the keyboard to check links and focus states"],
  };
  try {
    const response = await runMeteredAI(supabase, projectId, "code_explanation",
      `Explain this saved ${path} to a beginner (truncated to 8000 characters):\n\n${file.current_content.slice(0, 8000)}`, codeExplanationSchema);
    return { source: "ai", ...response };
  } catch (error) { return { error: error instanceof AiRequestError ? error.message : "Code explanation is unavailable." }; }
}
