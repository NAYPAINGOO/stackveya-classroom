import { describe, expect, it } from "vitest";
import JSZip from "jszip";
import { assertSiteBundle, makeIsolatedPreview, makeStarterSite, sanitizeCss, sanitizeWebsiteHtml } from "@/lib/website";
import { buildStaticSiteZip } from "@/lib/site-export";

const brief = { audience: "parents and students", goals: "Describe our classes and let parents contact the school.", pages: ["About", "Classes", "Contact"] };

describe("static website generator", () => {
  it("creates a real self-contained HTML/CSS starter in each palette", () => {
    for (const theme of ["indigo", "teal", "coral"] as const) {
      const result = makeStarterSite("Magical Bees", brief, theme);
      expect(result.html).toContain('<link rel="stylesheet" href="styles.css">');
      expect(result.html).toContain("parents and students");
      expect(result.html).toContain('id="contact"');
      expect(result.css).toContain("@media");
      expect(assertSiteBundle(result).html).toContain("<main");
    }
  });

  it("escapes injected markup in project fields", () => {
    const site = makeStarterSite("<script>alert(1)</script>", { ...brief, audience: "<img onerror='alert(1)'>" });
    expect(site.html).not.toContain("<script>");
    expect(site.html).not.toContain("<img onerror");
    expect(site.html).toContain("&lt;script&gt;");
  });

  it("removes scripts, event handlers, forms and dangerous URI schemes on save", () => {
    const unsafe = `<html><head><title>Test</title></head><body><main><h1>Safe</h1><a href="javascript:alert(1)" onclick="steal()">link</a><script>alert(1)</script><form action="https://evil.test"><button>Submit</button></form><iframe src="https://evil.test"></iframe></main></body></html>`;
    const output = sanitizeWebsiteHtml(unsafe);
    expect(output).toContain("<h1>Safe</h1>");
    expect(output).not.toContain("<script");
    expect(output).not.toContain("onclick");
    expect(output).not.toContain("javascript:");
    expect(output).not.toContain("<iframe");
    expect(output).not.toContain("<form");
  });

  it("rejects CSS imports and external resource loads", () => {
    expect(() => sanitizeCss('@import url("https://bad.example/a.css");')).toThrow();
    expect(() => sanitizeCss("h1{background:url(https://bad.example/x)}")).toThrow();
    expect(() => sanitizeCss("h1{background:u\\72l(https://bad.example/x)}")).toThrow();
    expect(() => sanitizeCss('@font-face{font-family:"Remote";src:local("X")}')).toThrow();
    expect(() => sanitizeCss("h1{color:navy}")).not.toThrow();
  });

  it("builds a script-disabled, opaque-origin preview document", () => {
    const output = makeIsolatedPreview('<html><body><a href="https://bad.example">External</a><p>Preview</p><script>evil()</script></body></html>', "p{color:teal}");
    expect(output).toContain("script-src 'none'");
    expect(output).toContain("connect-src 'none'");
    expect(output).not.toContain('href="https://bad.example"');
    expect(output).not.toContain("<script>");
    expect(output).toContain("p{color:teal}");
  });

  it("exports a valid ZIP with actual index.html, styles.css and README", async () => {
    const site = makeStarterSite("My Portfolio", brief);
    const archive = await buildStaticSiteZip("My Portfolio", site.html, site.css);
    const zip = await JSZip.loadAsync(archive);
    expect(Object.keys(zip.files).sort()).toEqual(["README.txt", "index.html", "styles.css"]);
    const html = await zip.file("index.html")!.async("string");
    const css = await zip.file("styles.css")!.async("string");
    expect(html).toContain("<main");
    expect(css).toContain("@media");
  });
});
