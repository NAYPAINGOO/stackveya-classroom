import { describe, expect, it } from "vitest";
import { stages, stageProgressKeys } from "@/content/stages";
import { getTool, tools, toolRole } from "@/content/tools";
import { toolMatrix } from "@/content/matrix";
import { aiTools } from "@/content/ai-tools";
import { videos } from "@/content/videos";
import { pblProjects } from "@/content/pbl-projects";
import { pblMilestones } from "@/content/practices";
import { externalVideos, embedUrl, getExternalVideo, lessonVideoState } from "@/content/video-resources";
import { toolProfiles } from "@/content/tool-profiles";

describe("curriculum content", () => {
  it("contains all ten stages in order with every required section", () => {
    expect(stages.map(s => s.number)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    for (const s of stages) {
      expect(s.objectives.length).toBeGreaterThan(0);
      expect(s.intro.length).toBeGreaterThan(0);
      expect(s.primaryTools.length).toBeGreaterThan(0);
      expect(s.videos.length).toBeGreaterThan(0);
      expect(s.steps.length).toBeGreaterThan(0);
      expect(s.activities.length).toBeGreaterThan(0);
      expect(s.outputs.length).toBeGreaterThan(0);
      expect(s.quiz.length).toBeGreaterThan(0);
      for (const q of s.quiz) expect(q.answer).toBeLessThan(q.options.length);
    }
  });

  it("resolves every tool referenced anywhere", () => {
    const refs = [
      ...stages.flatMap(s => [...s.primaryTools, ...s.alternativeTools, ...s.supportingTools.flatMap(g => g.tools), ...s.toolNotes.map(n => n.tool)]),
      ...toolMatrix.flatMap(r => [...r.primary, ...r.alternatives.map(a => a.tool)]),
      ...aiTools.map(a => a.slug), ...videos.flatMap(v => v.relatedTools),
      ...pblProjects.flatMap(p => p.stack.flatMap(l => l.tools)), ...tools.flatMap(t => t.alternatives),
    ];
    expect(refs.filter(slug => !getTool(slug))).toEqual([]);
  });

  it("has unique tool slugs and full guides for every matrix tool", () => {
    expect(new Set(tools.map(t => t.slug)).size).toBe(tools.length);
    const matrixTools = toolMatrix.flatMap(r => [...r.primary, ...r.alternatives.map(a => a.tool)]);
    expect(matrixTools.filter(slug => !getTool(slug)?.detail)).toEqual([]);
  });

  it("preserves the lecturer's tool-selection matrix", () => {
    expect(toolMatrix).toHaveLength(16);
    const row = (area: string) => toolMatrix.find(r => r.area === area)!;
    expect(row("Frontend").primary).toEqual(["react"]);
    expect(row("Deployment").primary).toEqual(["vercel", "render"]);
    expect(row("Prompt Engineering").alternatives.map(a => a.tool)).toContain("google-ai-studio");
    expect(toolRole("react")).toBe("primary");
    expect(toolRole("vue")).toBe("alternative");
  });

  it("covers Google AI Studio in prompt engineering and frontend", () => {
    expect(stages[1].alternativeTools).toContain("google-ai-studio");
    expect(stages[3].supportingTools.flatMap(g => g.tools)).toContain("google-ai-studio");
    expect(videos.some(v => v.slug === "google-ai-studio-frontend" && v.stage === 4)).toBe(true);
  });

  it("includes 16 AI tools, 16 lessons, 10 PBL projects and all workspace milestones", () => {
    expect(aiTools).toHaveLength(16);
    expect(videos).toHaveLength(16);
    expect(pblProjects).toHaveLength(10);
    expect(pblMilestones).toHaveLength(19);
  });

  it("matches the lecturer's 16 recommended tool-selection categories", () => {
    expect(toolMatrix.map(r => r.area)).toEqual(["Website Planning", "Prompt Engineering", "Wireframing", "Code Editor", "AI Coding", "Frontend", "Styling", "Database", "Database Management", "Backend", "API Testing", "Version Control", "Testing", "Deployment", "CI/CD", "Monitoring"]);
  });

  it("contains the lecturer's ten real-world PBL projects", () => {
    expect(pblProjects.map(p => p.title)).toEqual(["Personal Portfolio Website", "Student Appointment Booking", "Online Food Ordering", "E-commerce Website", "Student Management System", "Inventory Management System", "Learning Management System", "AI-Powered Chatbot Website", "Event Registration System", "Hospital Appointment System"]);
  });

  it("covers every item of the lecturer's PBL workspace list", () => {
    const keys = pblMilestones.map(m => m.key);
    for (const k of ["idea", "objectives", "users", "requirements", "stories", "flows", "wireframes", "stack", "environment", "repository", "frontend", "database", "backend", "api", "integration", "api_testing", "testing", "deployment", "documentation"]) expect(keys).toContain(k);
    for (const m of pblMilestones) { expect(m.purpose.length).toBeGreaterThan(5); expect(m.acceptance.length).toBeGreaterThan(0); expect(m.tools.filter(t => !getTool(t))).toEqual([]); }
  });

  it("builds progress keys from topics and activities", () => {
    const keys = stageProgressKeys(stages[0]);
    expect(keys[0]).toBe("learn-0");
    expect(keys).toHaveLength(stages[0].learn.length + stages[0].activities.length);
  });
});

describe("video catalogue", () => {
  it("only embeds verified videos with valid IDs and never embeds search pages", () => {
    for (const v of externalVideos) {
      expect(v.url.startsWith("https://www.youtube.com/watch?v=")).toBe(true);
      expect(v.url.includes("results?search_query")).toBe(false);
      if (v.status === "verified") { expect(v.youtubeId).toMatch(/^[A-Za-z0-9_-]{11}$/); expect(v.url.endsWith(v.youtubeId!)).toBe(true); expect(embedUrl(v)).toBe(`https://www.youtube-nocookie.com/embed/${v.youtubeId}`); }
      else expect(embedUrl(v)).toBeNull();
      expect(v.creator.length).toBeGreaterThan(1);
    }
  });
  it("links every lesson to existing videos and gives every lesson an official resource", () => {
    for (const lesson of videos) {
      expect(lesson.videoIds.filter(id => !getExternalVideo(id))).toEqual([]);
      expect(lesson.officialResources.length).toBeGreaterThan(0);
    }
    expect(lessonVideoState([])).toBe("coming-soon");
  });
  it("maps lessons to all ten stages, each with a verified video", () => {
    for (const s of stages) expect(s.videos.filter(slug => !videos.some(v => v.slug === slug))).toEqual([]);
    const stagesWithVideo = stages.filter(s => s.videos.some(slug => lessonVideoState(videos.find(v => v.slug === slug)!.videoIds) === "video")).map(s => s.number);
    expect(stagesWithVideo).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  });
});

describe("tool profiles", () => {
  it("gives every primary tool in the matrix a complete profile", () => {
    const primaries = [...new Set(toolMatrix.flatMap(r => r.primary))];
    expect(primaries.filter(slug => !toolProfiles[slug] || !getTool(slug)?.detail)).toEqual([]);
    for (const p of Object.values(toolProfiles)) { expect(p.concepts.length).toBeGreaterThan(2); expect(p.docsUrl.startsWith("https://")).toBe(true); for (const q of p.quiz) expect(q.answer).toBeLessThan(q.options.length); }
  });
});
