import { describe, expect, it } from "vitest";
import { legacyWebsiteTypes, normalizeWebsiteType, pblProjectForType, websiteTypeKeys, websiteTypeLabel, websiteTypes } from "@/content/website-types";
import { websiteTypes as recommendationTypes, recommendProject } from "@/lib/project-recommendation";
import { makeBrief, onboardingSchema, projectSchema } from "@/lib/learning";
import { getPblProject } from "@/content/pbl-projects";
import { pblMilestones } from "@/content/practices";
import { stages } from "@/content/stages";
import { getTool } from "@/content/tools";
import { videos } from "@/content/videos";
import { externalVideos, getExternalVideo, lessonCandidates, lessonVideoState } from "@/content/video-resources";
import { allFailed, describePlayerError, initialCandidate, isUnplayableError, nextCandidate, parseStoredState } from "@/lib/video-candidates";
import { allowedFrameOrigins, integrationsForTool, isAllowedFrameUrl, playgroundLinksForMilestone, toolAccessMode, toolIntegrations } from "@/content/tool-integrations";
import { playgroundStarters } from "@/content/playground-starters";
import { buildStackblitzForm, isSafeStarterPath, STACKBLITZ_RUN_URL } from "@/lib/stackblitz";
import { parseFigmaUrl } from "@/lib/figma";
import { PGLITE_PACKAGE, SAMPLE_SCHEMA, sqlExercises, validateSandboxSql } from "@/lib/sql-sandbox";
import { contentSecurityPolicy } from "@/lib/csp";
import { toolSummaries } from "@/content/tools";

const baseProject = {
  name: "Clinic booking", problem: "Students queue at the clinic with no way to book.", audience: "Students and staff",
  goals: "Students can book and cancel appointments online.", pages: "Home, Book, My bookings", features: "Book a slot",
  needs_accounts: "yes", needs_data_storage: "yes", user_roles: "Student, staff", visual_preference: "",
  experience_level: "beginner", available_minutes_per_week: 180,
};

describe("canonical website types", () => {
  it("has exactly the 11 required keys, shared by onboarding, project schema and recommendation", () => {
    expect([...websiteTypeKeys]).toEqual(["portfolio", "business", "booking", "ecommerce", "inventory", "student_management", "lms", "event_registration", "food_ordering", "ai_powered", "other"]);
    expect(websiteTypes.map(t => t.key)).toEqual([...websiteTypeKeys]);
    expect(recommendationTypes).toBe(websiteTypes);
    for (const key of websiteTypeKeys) {
      expect(onboardingSchema.shape.website_type.safeParse(key).success).toBe(true);
      expect(projectSchema.safeParse({ ...baseProject, website_type: key }).success).toBe(true);
    }
  });
  it("maps legacy values (restaurant, event, education) and rejects unknown ones", () => {
    expect(legacyWebsiteTypes).toEqual({ restaurant: "food_ordering", event: "event_registration", education: "lms" });
    const parsed = projectSchema.safeParse({ ...baseProject, website_type: "restaurant" });
    expect(parsed.success && parsed.data.website_type).toBe("food_ordering");
    expect(projectSchema.safeParse({ ...baseProject, website_type: "spaceship" }).success).toBe(false);
    expect(normalizeWebsiteType("education")).toBe("lms");
    expect(normalizeWebsiteType(null)).toBe("other");
    expect(websiteTypeLabel("event")).toMatch("originally");
    expect(websiteTypeLabel("booking")).toBe("Booking / Appointment System");
  });
  it("maps every type with a guided project to an existing PBL project", () => {
    for (const t of websiteTypes) if (t.project) expect(!!getPblProject(t.project)).toBe(true);
    expect(pblProjectForType("restaurant")).toBe("online-food-ordering");
  });
  it("requires the new brief fields and keeps the suggestion separate from the student's answers", () => {
    for (const field of ["problem", "needs_accounts", "needs_data_storage"]) {
      const copy: Record<string, unknown> = { ...baseProject, website_type: "booking" }; delete copy[field];
      expect(projectSchema.safeParse(copy).success).toBe(false);
    }
    const parsed = projectSchema.parse({ ...baseProject, website_type: "booking" });
    const brief = makeBrief(parsed);
    expect(brief.website_type).toBe("booking");
    expect(brief.needs_accounts).toBe("yes");
    expect(brief.user_roles).toEqual(["Student", "staff"]);
    expect(brief.features).toEqual(["Book a slot"]); // suggestion NOT merged in automatically
    expect(brief.suggestion.backend).toBe(true);
    expect(JSON.stringify(brief).length).toBeLessThan(12000); // create_learner_project rejects briefs over 12000 bytes
    expect(recommendProject("booking", "", "", "").project).toBe("student-appointment-booking");
  });
});

describe("PBL initialisation and progress separation", () => {
  it("defines 19 milestones, each mapped to a stage, real tools and evidence", () => {
    expect(pblMilestones).toHaveLength(19);
    expect(new Set(pblMilestones.map(m => m.key)).size).toBe(19);
    for (const m of pblMilestones) {
      expect(stages.some(s => s.number === m.stage)).toBe(true);
      expect(m.tools.every(t => !!getTool(t))).toBe(true);
      expect(m.evidence.length).toBeGreaterThan(10);
      expect(m.acceptance.length).toBeGreaterThan(0);
    }
    expect(stages).toHaveLength(10);
  });
  it("links Playground practice to relevant milestones only", () => {
    expect(playgroundLinksForMilestone("database").map(l => l.href)).toContain("/playground#sql");
    expect(playgroundLinksForMilestone("wireframes").map(l => l.href)).toContain("/playground#figma");
    expect(playgroundLinksForMilestone("frontend").map(l => l.href)).toContain("/playground#code");
    expect(playgroundLinksForMilestone("idea")).toEqual([]);
  });
});

describe("video candidates", () => {
  it("gives all 16 lessons at least one verified embeddable candidate", () => {
    expect(videos).toHaveLength(16);
    for (const lesson of videos) {
      expect(lessonCandidates(lesson.videoIds).length).toBeGreaterThan(0);
      expect(lessonVideoState(lesson.videoIds)).toBe("video");
      expect(lesson.videoIds.every(id => !!getExternalVideo(id))).toBe(true);
    }
  });
  it("never shows the retired needs-review React course and keeps catalogue entries well formed", () => {
    expect(videos.some(v => v.videoIds.includes("supersimpledev-react-course"))).toBe(false);
    for (const v of externalVideos) {
      if (v.youtubeId) expect(/^[A-Za-z0-9_-]{11}$/.test(v.youtubeId)).toBe(true);
      expect(v.url.startsWith("https://www.youtube.com/watch?v=")).toBe(true);
      expect(v.language).toBe("English");
      expect(/\d+:\d{2}/.test(`${v.focus ?? ""} ${v.objective}`)).toBe(false); // no invented timestamps
    }
  });
  it("selects, rotates on request and detects exhaustion without auto-advancing", () => {
    const ids = ["a", "b", "c"];
    expect(initialCandidate(ids, null, [])).toBe("a");
    expect(initialCandidate(ids, "b", [])).toBe("b");
    expect(initialCandidate(ids, "b", ["b"])).toBe("a");
    expect(nextCandidate(ids, "a", ["a"])).toBe("b");
    expect(nextCandidate(ids, "c", ["c"])).toBe("a");
    expect(nextCandidate(ids, "a", ["a", "b", "c"])).toBeNull();
    expect(allFailed(ids, ["a", "b", "c"])).toBe(true);
    expect(allFailed([], [])).toBe(true);
    expect(isUnplayableError(150)).toBe(true);
    expect(isUnplayableError(999)).toBe(false);
    expect(describePlayerError(100)).toMatch("removed");
  });
  it("ignores corrupt or foreign session data", () => {
    expect(parseStoredState("{not json", ["a"])).toEqual({ selected: null, failed: [] });
    expect(parseStoredState(JSON.stringify({ selected: "zzz", failed: ["a", 5, "q"] }), ["a"])).toEqual({ selected: null, failed: ["a"] });
  });
});

describe("tool playground registry", () => {
  it("uses only the six documented modes and complete entries", () => {
    const modes = ["embedded", "browser-playground", "api-integrated", "external-launch", "local-install", "not-supported"];
    for (const i of toolIntegrations) {
      expect(modes).toContain(i.mode);
      for (const field of [i.name, i.launchUrl, i.docsUrl, i.cost, i.privacyNotes, i.limitations, i.fallback, i.savedWhere, i.whatHappens, i.browserRequirements])
        expect(field.length).toBeGreaterThan(0);
      expect(i.launchUrl.startsWith("https://") || i.launchUrl.startsWith("/")).toBe(true);
      expect(i.docsUrl.startsWith("https://")).toBe(true);
    }
    expect(new Set(toolIntegrations.map(i => i.slug)).size).toBe(toolIntegrations.length);
  });
  it("includes the required external launchers with the exact URLs and does not claim they are embedded", () => {
    const expected: Record<string, string> = {
      "google-ai-studio": "https://aistudio.google.com/", chatgpt: "https://chatgpt.com/", "openai-playground": "https://platform.openai.com/playground",
      postman: "https://www.postman.com/", supabase: "https://supabase.com/dashboard", vercel: "https://vercel.com/dashboard",
      render: "https://dashboard.render.com/", github: "https://github.com/", vscode: "https://code.visualstudio.com/",
    };
    for (const [slug, url] of Object.entries(expected)) {
      const entry = toolIntegrations.find(i => i.slug === slug)!;
      expect(entry.launchUrl).toBe(url);
      expect(["external-launch", "local-install"]).toContain(entry.mode);
    }
    expect(toolAccessMode("google-ai-studio")).toBe("external-launch");
    expect(toolAccessMode("supabase")).toBe("external-launch");
    expect(integrationsForTool("supabase").some(i => i.mode === "not-supported")).toBe(false);
  });
  it("allows frames only from YouTube (nocookie), StackBlitz and Figma embed", () => {
    expect([...allowedFrameOrigins]).toEqual(["https://www.youtube-nocookie.com", "https://stackblitz.com", "https://embed.figma.com"]);
    expect(isAllowedFrameUrl("https://embed.figma.com/design/abcdefghij12?embed-host=stackveya")).toBe(true);
    for (const bad of ["https://supabase.com/dashboard", "http://stackblitz.com/x", "https://stackblitz.com.evil.io/", "javascript:alert(1)", "https://user:pw@embed.figma.com/x", "https://www.youtube.com/embed/x"])
      expect(isAllowedFrameUrl(bad)).toBe(false);
    const csp = contentSecurityPolicy();
    expect(csp).toMatch("frame-src 'self' https://www.youtube-nocookie.com https://stackblitz.com https://embed.figma.com");
    expect(csp).toMatch("frame-ancestors 'none'");
    expect(csp.includes("supabase")).toBe(false);
  });
  it("classifies every Tool Library entry for the access filter", () => {
    const summaries = toolSummaries();
    expect(summaries.every(t => ["inside", "external", "install", "api"].includes(t.access))).toBe(true);
    expect(summaries.find(t => t.slug === "figma")!.access).toBe("inside");
    expect(summaries.find(t => t.slug === "postgresql")!.access).toBe("inside");
    expect(summaries.find(t => t.slug === "vscode")!.access).toBe("install");
    expect(summaries.find(t => t.slug === "postman")!.access).toBe("external");
  });
});

describe("StackBlitz starters", () => {
  it("has the six required starters with complete activities", () => {
    expect(playgroundStarters.map(s => s.slug)).toEqual(["html-css-card", "js-dom", "react-component", "react-form-validation", "react-vite", "node-express-rest"]);
    for (const s of playgroundStarters) {
      expect(Object.keys(s.files)).toContain(s.openFile);
      for (const v of Object.values(s.activity)) expect(v.length).toBeGreaterThan(10);
      if (s.template === "node") expect(JSON.parse(s.files["package.json"]).scripts[s.startScript!]).toBeDefined();
      for (const content of Object.values(s.files)) expect(/(sk-[A-Za-z0-9]{10,}|service_role|SUPABASE_SERVICE)/.test(content)).toBe(false);
    }
  });
  it("builds a POST form to stackblitz.com/run containing only starter files", () => {
    const starter = playgroundStarters.find(s => s.slug === "node-express-rest")!;
    const tab = buildStackblitzForm(starter, "new-tab");
    expect(tab.action.startsWith(`${STACKBLITZ_RUN_URL}?`)).toBe(true);
    expect(tab.action.includes("embed=1")).toBe(false);
    expect(tab.action).toMatch("startScript=start");
    const names = tab.fields.map(f => f[0]);
    expect(names).toContain("project[template]");
    expect(names.filter(n => n.startsWith("project[files]")).length).toBe(Object.keys(starter.files).length);
    expect(buildStackblitzForm(starter, "embed").action).toMatch("embed=1");
    expect(isSafeStarterPath("src/App.jsx")).toBe(true);
    expect(isSafeStarterPath("../etc/passwd")).toBe(false);
    expect(isSafeStarterPath("/abs")).toBe(false);
  });
});

describe("Figma URL validation", () => {
  it("accepts design, prototype and board links and builds the documented embed URL", () => {
    const r = parseFigmaUrl("https://www.figma.com/design/AbCdEfGhIj1234/My-Wireframes?node-id=1-2&t=xyz");
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.link.embedUrl).toBe("https://embed.figma.com/design/AbCdEfGhIj1234?embed-host=stackveya&node-id=1-2");
      expect(isAllowedFrameUrl(r.link.embedUrl)).toBe(true);
    }
    expect(parseFigmaUrl("https://figma.com/board/AbCdEfGhIj1234/x").ok).toBe(true);
    expect(parseFigmaUrl("https://www.figma.com/proto/AbCdEfGhIj1234/x").ok).toBe(true);
  });
  it("rejects other hosts, schemes and paths", () => {
    for (const bad of ["http://www.figma.com/design/AbCdEfGhIj1234", "https://figma.com.evil.io/design/AbCdEfGhIj1234", "https://evil.io/?u=https://www.figma.com/design/AbCdEfGhIj1234",
      "https://www.figma.com/community/file/123", "https://www.figma.com/design/bad!key", "javascript:alert(1)", "", "https://www.figma.com:444/design/AbCdEfGhIj1234"])
      expect(parseFigmaUrl(bad).ok).toBe(false);
  });
});

describe("SQL sandbox content", () => {
  it("bundles PGlite from npm (no runtime CDN), keeps everything in memory and never references Supabase", () => {
    expect(PGLITE_PACKAGE).toBe("@electric-sql/pglite");
    expect(/supabase|postgres:\/\//i.test(SAMPLE_SCHEMA)).toBe(false);
    expect(validateSandboxSql("   ")).not.toBeNull();
    expect(validateSandboxSql("x".repeat(5001))).not.toBeNull();
    expect(validateSandboxSql("SELECT 1")).toBeNull();
  });
  it("checks exercise answers by comparing rows", () => {
    const ex = sqlExercises.find(e => e.id === "count-per-course")!;
    expect(ex.check([{ code: "DB202", student_count: 2 }, { code: "SE203", student_count: 1 }, { code: "WEB201", student_count: 2 }])).toBeNull();
    expect(ex.check([{ code: "DB202", student_count: 2 }])).not.toBeNull();
    expect(sqlExercises).toHaveLength(4);
  });
});
