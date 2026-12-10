import { z } from "zod";
import { pblMilestones } from "@/content/practices";

export const milestoneKeys = pblMilestones.map(m => m.key) as [string, ...string[]];
export const milestoneStatus = ["not_started", "in_progress", "completed"] as const;
export type MilestoneStatus = (typeof milestoneStatus)[number];

export const evidenceLinkSchema = z.object({
  label: z.string().trim().min(1).max(80),
  url: z.string().trim().max(500).url().refine(u => u.startsWith("https://"), "Evidence links must start with https://"),
  /** Set only by trusted server actions (e.g. "Save as PBL Evidence" from the Figma preview). */
  provider: z.enum(["figma"]).optional(),
  evidence_type: z.enum(["design", "proto", "board"]).optional(),
  added_at: z.iso.datetime().optional(),
});
export type EvidenceLink = z.infer<typeof evidenceLinkSchema>;

export const MAX_EVIDENCE_LINKS = 10;

/**
 * Keeps provider metadata when a student re-saves links through the plain-text evidence box
 * (which only carries "Label | URL"). Metadata is copied only from the previously stored row,
 * never from user input, so a student cannot label an arbitrary link as verified Figma evidence.
 */
export function mergeEvidenceMetadata(next: EvidenceLink[], previous: unknown): EvidenceLink[] {
  const old = Array.isArray(previous) ? previous as Partial<EvidenceLink>[] : [];
  return next.map(link => {
    const match = old.find(o => o && typeof o === "object" && o.url === link.url && o.provider);
    return match ? { ...link, provider: match.provider, evidence_type: match.evidence_type, added_at: match.added_at } : { label: link.label, url: link.url };
  });
}

/** Adds a validated Figma link to a milestone's evidence list. Pure: used by the server action and tests. */
export function addFigmaEvidence(previous: unknown, link: { fileUrl: string; kind: "design" | "proto" | "board" }, now: string):
  { ok: true; links: EvidenceLink[] } | { ok: false; error: string } {
  const existing = (Array.isArray(previous) ? previous : []).filter((l): l is EvidenceLink => evidenceLinkSchema.safeParse(l).success);
  if (existing.some(l => l.url === link.fileUrl)) return { ok: false, error: "This Figma link is already saved on that milestone." };
  if (existing.length >= MAX_EVIDENCE_LINKS) return { ok: false, error: `That milestone already has ${MAX_EVIDENCE_LINKS} evidence links. Remove one in the PBL Workspace first.` };
  const label = link.kind === "proto" ? "Figma prototype" : link.kind === "board" ? "FigJam board" : "Figma design";
  return { ok: true, links: [...existing, { label, url: link.fileUrl, provider: "figma", evidence_type: link.kind, added_at: now }] };
}

export const milestoneSchema = z.object({
  project_id: z.string().uuid(),
  milestone_key: z.enum(milestoneKeys),
  status: z.enum(milestoneStatus),
  notes: z.string().max(4000),
  evidence_links: z.array(evidenceLinkSchema).max(MAX_EVIDENCE_LINKS),
});

/** Parses "Label | https://url" lines (or bare URLs) into evidence links. Returns an error string for invalid lines. */
export function parseEvidenceLines(text: string): { links: z.infer<typeof evidenceLinkSchema>[] } | { error: string } {
  const lines = text.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
  if (lines.length > 10) return { error: "Add at most 10 evidence links." };
  const links = [];
  for (const line of lines) {
    const [maybeLabel, maybeUrl] = line.includes("|") ? line.split("|").map(s => s.trim()) : ["", line];
    const url = maybeUrl ?? "";
    let label = maybeLabel;
    if (!label) { try { label = new URL(url).hostname; } catch { label = "Evidence"; } }
    const parsed = evidenceLinkSchema.pick({ label: true, url: true }).safeParse({ label, url });
    if (!parsed.success) return { error: `Invalid evidence link: "${line.slice(0, 80)}". Use "Label | https://…".` };
    links.push(parsed.data);
  }
  return { links };
}

export function evidenceToLines(links: unknown): string {
  if (!Array.isArray(links)) return "";
  return links.map(l => (l && typeof l === "object" && "url" in l ? `${String((l as { label?: string }).label ?? "")} | ${String((l as { url: string }).url)}` : "")).filter(Boolean).join("\n");
}

export function milestoneProgress(rows: { status: string }[]): { completed: number; total: number; percent: number } {
  const total = pblMilestones.length;
  const completed = rows.filter(r => r.status === "completed").length;
  return { completed, total, percent: Math.round((completed / total) * 100) };
}

export const repositoryUrlSchema = z.union([
  z.literal(""),
  z.string().trim().max(300).url().refine(u => u.startsWith("https://"), "Repository URL must start with https://"),
]);

export const journalSchema = z.object({
  project_id: z.union([z.literal(""), z.string().uuid()]),
  stage_number: z.union([z.literal(""), z.coerce.number<number>().int().min(1).max(10)]),
  problem: z.string().trim().min(5, "Describe the problem (at least 5 characters).").max(1500),
  tool: z.string().trim().min(2, "Name the AI tool.").max(80),
  prompt: z.string().trim().min(5, "Paste or summarise your prompt.").max(4000),
  output_summary: z.string().trim().min(5, "Summarise what the AI produced.").max(2500),
  understanding: z.string().trim().min(5, "Explain what you understood.").max(2000),
  modifications: z.string().trim().min(2, "Describe what you changed (or write 'nothing' and why).").max(2000),
  testing: z.string().trim().min(2, "Describe how you tested it.").max(2000),
  learning: z.string().trim().min(5, "Describe what you learned.").max(2000),
});
