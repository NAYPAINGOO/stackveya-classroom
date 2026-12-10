import { describe, expect, it } from "vitest";
import { ALL_CHECKLIST, DEPLOY_CHECKLIST, TEST_CHECKLIST, checklistProgress, checklistKeys, normalizePublicUrl, deploymentFormSchema } from "@/lib/deployment";

describe("testing and deployment workflows", () => {
  it("provides deterministic distinct checklist IDs for both stages", () => {
    expect(TEST_CHECKLIST.length).toBe(12);
    expect(DEPLOY_CHECKLIST.length).toBe(8);
    expect(new Set(ALL_CHECKLIST.map(item => item.key)).size).toBe(ALL_CHECKLIST.length);
    expect(checklistKeys.size).toBe(20);
  });

  it("counts only known and complete items", () => {
    const rows = [
      { item_key: "test.mobile", completed: true },
      { item_key: "test.content", completed: false },
      { item_key: "deploy.host", completed: true },
      { item_key: "test.unknown", completed: true },
    ];
    expect(checklistProgress(TEST_CHECKLIST, rows)).toEqual({ completed: 1, total: 12, percentage: 8 });
    expect(checklistProgress(DEPLOY_CHECKLIST, rows)).toEqual({ completed: 1, total: 8, percentage: 13 });
  });

  it("accepts public HTTPS static hosting links and removes fragments", () => {
    expect(normalizePublicUrl("  https://demo.netlify.app/hello#top ")).toBe("https://demo.netlify.app/hello");
    expect(normalizePublicUrl("https://portfolio.github.io/project")).toBe("https://portfolio.github.io/project");
  });

  it.each([
    "javascript:alert(1)", "http://example.com", "https://localhost:3000",
    "https://127.0.0.1", "https://192.168.1.2", "https://[::1]/",
    "https://my-app.internal", "https://my-app.local", "https://username:password@host.com",
    "https://somehost:8443", "not a URL", "https://intranet", "https://sub..domain.com", "https://-name.com",
  ])("rejects a non-public website URL (%s)", url => {
    expect(() => normalizePublicUrl(url)).toThrow();
  });

  it("validates deployment provider and project ID on incoming forms", () => {
    expect(deploymentFormSchema.safeParse({ project_id: "bad", provider: "netlify", deployed_url: "https://example.com" }).success).toBe(false);
    expect(deploymentFormSchema.safeParse({ project_id: "a450dd24-cd89-44ce-b558-205b282dd68b", provider: "unknown", deployed_url: "https://example.com" }).success).toBe(false);
  });
});
