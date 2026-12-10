import { describe, expect, it } from "vitest";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { addFigmaEvidence, evidenceLinkSchema, mergeEvidenceMetadata, milestoneSchema, parseEvidenceLines } from "@/lib/pbl";
import { parseFigmaUrl } from "@/lib/figma";
import { videos } from "@/content/videos";
import { getTool } from "@/content/tools";

const root = process.cwd();
const read = (p: string) => readFileSync(join(root, p), "utf8");
function walk(dir: string): string[] {
  return readdirSync(join(root, dir)).flatMap(name => {
    const rel = `${dir}/${name}`;
    return statSync(join(root, rel)).isDirectory() ? walk(rel) : [rel];
  });
}

describe("Figma: Save as PBL Evidence", () => {
  const figma = (() => { const r = parseFigmaUrl("https://www.figma.com/design/AbCdEfGhIj1234/Wireframes?node-id=1-2"); if (!r.ok) throw new Error(); return r.link; })();
  const now = "2026-12-10T01:00:00.000Z";

  it("stores provider, type, canonical URL and timestamp — never iframe HTML", () => {
    const result = addFigmaEvidence([], figma, now);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.links).toEqual([{ label: "Figma design", url: "https://www.figma.com/design/AbCdEfGhIj1234?node-id=1-2", provider: "figma", evidence_type: "design", added_at: now }]);
    expect(JSON.stringify(result.links)).not.toMatch(/<iframe|embed\.figma\.com/);
    expect(milestoneSchema.shape.evidence_links.safeParse(result.links).success).toBe(true);
  });
  it("keeps existing links, rejects duplicates and respects the 10-link limit", () => {
    const existing = [{ label: "Doc", url: "https://docs.google.com/x" }];
    const once = addFigmaEvidence(existing, figma, now);
    expect(once.ok && once.links.length).toBe(2);
    if (!once.ok) return;
    expect(addFigmaEvidence(once.links, figma, now)).toEqual({ ok: false, error: "This Figma link is already saved on that milestone." });
    const full = Array.from({ length: 10 }, (_, i) => ({ label: `L${i}`, url: `https://example.com/${i}` }));
    expect(addFigmaEvidence(full, figma, now).ok).toBe(false);
  });
  it("ignores malformed stored rows instead of propagating them", () => {
    const r = addFigmaEvidence([{ url: "javascript:alert(1)" }, "junk", null], figma, now);
    expect(r.ok && r.links.map(l => l.url)).toEqual([figma.fileUrl]);
  });
  it("preserves metadata on re-save only from the stored row, never from typed input", () => {
    const typed = parseEvidenceLines(`Figma design | ${figma.fileUrl}\nOther | https://www.figma.com/design/ZZZZZZZZZZ99`);
    if ("error" in typed) throw new Error(typed.error);
    const stored = [{ label: "Figma design", url: figma.fileUrl, provider: "figma", evidence_type: "design", added_at: now }];
    const merged = mergeEvidenceMetadata(typed.links, stored);
    expect(merged[0]).toMatchObject({ provider: "figma", added_at: now });
    expect(merged[1]).toEqual({ label: "Other", url: "https://www.figma.com/design/ZZZZZZZZZZ99" });
    expect(evidenceLinkSchema.safeParse({ label: "x", url: "https://a.b", provider: "evil" }).success).toBe(false);
  });
  it("the server action validates on the server and checks ownership", () => {
    const src = read("src/app/playground/actions.ts");
    expect(src.startsWith('"use server"')).toBe(true);
    expect(src).toMatch("parseFigmaUrl(");
    expect(src).toMatch('.eq("user_id", user.id)');
    expect(src).not.toMatch(/service_role|SERVICE_ROLE/);
  });
});

describe("Release safety (source scans)", () => {
  const files = walk("src").filter(f => /\.(ts|tsx)$/.test(f));
  it("bundles PGlite from npm and configures Next.js as PGlite documents", () => {
    expect(JSON.parse(read("package.json")).dependencies["@electric-sql/pglite"]).toMatch(/^\^0\.6\./);
    expect(read("next.config.ts")).toMatch('transpilePackages: ["@electric-sql/pglite"]');
    for (const f of files) expect(read(f)).not.toMatch(/cdn\.jsdelivr\.net|unpkg\.com/);
  });
  it("has no server-side code execution or shell endpoints", () => {
    for (const f of files) expect(read(f)).not.toMatch(/child_process|\beval\(|new Function\(|execSync|spawn\(/);
  });
  it("never exposes secrets through NEXT_PUBLIC_ variables", () => {
    const publicVars = new Set(files.flatMap(f => [...read(f).matchAll(/NEXT_PUBLIC_[A-Z_]+/g)].map(m => m[0])));
    for (const v of publicVars) expect(v).toMatch(/^NEXT_PUBLIC_(SUPABASE_URL|SUPABASE_PUBLISHABLE_KEY|SUPABASE_ANON_KEY|CONTACT_EMAIL|EVIDENCE_MAX_MB|APP_URL)$/);
    for (const f of files) expect(read(f)).not.toMatch(/SUPABASE_SERVICE_ROLE|service_role_key/i);
  });
  it("opens every target=_blank link with noopener", () => {
    for (const f of files) for (const m of read(f).matchAll(/<[a-zA-Z][^<>]*target="_blank"[^<>]*>/g)) expect(m[0]).toMatch(/noopener/);
  });
  it(".env.example holds names and placeholders only", () => {
    const env = read(".env.example");
    expect(env).not.toMatch(/sk-[A-Za-z0-9]{10,}|eyJ[A-Za-z0-9_-]{20,}/);
  });
});

describe("video lesson completeness", () => {
  it("every one of the 16 lessons has objectives, explanation, steps, takeaways, activity, resources, related tools and navigation", () => {
    expect(videos).toHaveLength(16);
    for (const v of videos) {
      expect(v.objectives.length, v.slug).toBeGreaterThan(0);
      expect(v.description.length, v.slug).toBeGreaterThan(80);
      expect(v.steps.length, v.slug).toBeGreaterThanOrEqual(4);
      expect(v.takeaways.length, v.slug).toBeGreaterThan(0);
      expect(v.activity.length, v.slug).toBeGreaterThan(10);
      expect(v.officialResources.every(r => r.url.startsWith("https://")), v.slug).toBe(true);
      expect(v.relatedTools.length > 0 && v.relatedTools.every(t => !!getTool(t)), v.slug).toBe(true);
      if (v.next) expect(videos.some(x => x.slug === v.next), v.slug).toBe(true);
    }
    expect(videos.filter(v => !v.next).map(v => v.slug)).toEqual(["github-actions-intro"]); // last lesson links to the PBL Workspace
  });
});
