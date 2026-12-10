import { toolAccessMode } from "@/content/tool-integrations";
import type { Tool, ToolCategory } from "@/content/types";
import { guidedTools } from "@/content/tools-guided";
import { catalogTools } from "@/content/tools-catalog";
import { stages } from "@/content/stages";
import { toolMatrix } from "@/content/matrix";
import { toolLevel, toolProfiles, type ToolLevel } from "@/content/tool-profiles";

export const tools: Tool[] = [...guidedTools, ...catalogTools].sort((a, b) => a.name.localeCompare(b.name));

const bySlug = new Map(tools.map(tool => [tool.slug, tool]));
export function getTool(slug: string): Tool | undefined { return bySlug.get(slug); }

export const toolCategories: { key: ToolCategory; label: string }[] = [
  { key: "ai", label: "AI & Prompt Engineering" },
  { key: "planning", label: "Planning & Project Management" },
  { key: "design", label: "UI/UX & Wireframing" },
  { key: "editors", label: "Code Editors & Environment" },
  { key: "frontend", label: "Frontend Development" },
  { key: "styling", label: "Styling & UI Frameworks" },
  { key: "databases", label: "Databases" },
  { key: "db-management", label: "Database Management" },
  { key: "backend", label: "Backend Development" },
  { key: "api", label: "API Development & Testing" },
  { key: "version-control", label: "Version Control" },
  { key: "testing", label: "Software Testing" },
  { key: "deployment", label: "Deployment & Hosting" },
  { key: "cicd", label: "CI/CD" },
  { key: "monitoring", label: "Monitoring & Security" },
];

export function categoryLabel(key: ToolCategory) {
  return toolCategories.find(c => c.key === key)?.label ?? key;
}

/** Tools named as a primary tool in any stage or in the recommended selection matrix. */
export const primaryToolSlugs = new Set<string>([
  ...stages.flatMap(stage => stage.primaryTools),
  ...toolMatrix.flatMap(row => row.primary),
]);

export function toolRole(slug: string): "primary" | "alternative" | "supporting" {
  if (primaryToolSlugs.has(slug)) return "primary";
  if (stages.some(s => s.alternativeTools.includes(slug)) || toolMatrix.some(r => r.alternatives.some(a => a.tool === slug))) return "alternative";
  return "supporting";
}

/** Learning stages that mention a tool anywhere. */
export function stagesForTool(slug: string) {
  return stages.filter(stage =>
    stage.primaryTools.includes(slug) || stage.alternativeTools.includes(slug) ||
    stage.supportingTools.some(group => group.tools.includes(slug)));
}

/** Lightweight shape sent to the client-side library explorer. */
export type ToolSummary = Pick<Tool, "slug" | "name" | "category" | "summary" | "usedFor" | "whenToUse" | "advantages" | "limitations" | "alternatives" | "url" | "tags"> & {
  role: ReturnType<typeof toolRole>; guided: boolean; profile: boolean; level: ToolLevel; stageNumbers: number[];
  /** Simplified access filter for the library: derived from src/content/tool-integrations.ts. */
  access: ToolAccessFilter;
};
export type ToolAccessFilter = "inside" | "external" | "install" | "api";
export function accessFilterFor(slug: string): ToolAccessFilter {
  const mode = toolAccessMode(slug);
  return mode === "embedded" || mode === "browser-playground" ? "inside" : mode === "api-integrated" ? "api" : mode === "local-install" ? "install" : "external";
}

export function toolSummaries(): ToolSummary[] {
  return tools.map(tool => ({
    slug: tool.slug, name: tool.name, category: tool.category, summary: tool.summary, usedFor: tool.usedFor,
    whenToUse: tool.whenToUse, advantages: tool.advantages, limitations: tool.limitations, alternatives: tool.alternatives,
    url: tool.url, tags: tool.tags, role: toolRole(tool.slug), guided: !!tool.detail, profile: !!toolProfiles[tool.slug], level: toolLevel(tool.slug),
    stageNumbers: stagesForTool(tool.slug).map(stage => stage.number), access: accessFilterFor(tool.slug),
  }));
}
