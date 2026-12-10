import sanitizeHtml from "sanitize-html";
import { z } from "zod";

export const filePathSchema = z.enum(["index.html", "styles.css"]);
export const websiteFileSchema = z.object({ path: filePathSchema, content: z.string().max(100000) });
export const siteBundleSchema = z.object({
  html: z.string().min(50).max(100000),
  css: z.string().max(75000),
  explanation: z.string().max(1200).default(""),
});

export type SiteBundle = z.infer<typeof siteBundleSchema>;
export type SavedFile = { id: string; path: "index.html" | "styles.css"; current_content: string; updated_at: string };

function escape(text: string): string {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

function slug(text: string) { return text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 45) || "section"; }

export function makeStarterSite(name: string, brief: Record<string, unknown>, style: "indigo" | "teal" | "coral" = "indigo"): SiteBundle {
  const title = escape(name.slice(0, 100));
  const audience = escape(String(brief.audience ?? "your visitors").slice(0, 200));
  const goal = escape(String(brief.goals ?? "A clear and welcoming place to learn more.").slice(0, 500));
  const pages = Array.isArray(brief.pages) ? brief.pages.filter((p): p is string => typeof p === "string").slice(0, 5) : ["About", "Projects", "Contact"];
  const sections = [...new Set(pages.map(x => x.trim()).filter(Boolean))];
  if (!sections.length) sections.push("About", "Projects", "Contact");
  const nav = sections.map(s => `<a href="#${slug(s)}">${escape(s)}</a>`).join("\n      ");
  const blocks = sections.map((s,i) => `<section class="feature" id="${slug(s)}"><div class="eyebrow">0${i+1} / Explore</div><h2>${escape(s)}</h2><p>${i === 0 ? goal : `Add your ${escape(s.toLowerCase())} content here. Replace this text to tell visitors what matters.`}</p></section>`).join("\n");
  const html = `<!doctype html>\n<html lang="en">\n<head>\n  <meta charset="utf-8">\n  <meta name="viewport" content="width=device-width, initial-scale=1">\n  <title>${title}</title>\n  <link rel="stylesheet" href="styles.css">\n</head>\n<body>\n  <header class="topbar"><a class="brand" href="#home">${title}</a><nav aria-label="Primary navigation">${nav}</nav></header>\n  <main id="home"><section class="hero"><span class="pill">A website built with StackVeya</span><h1>Ideas that deserve to be seen.</h1><p>${goal}</p><a class="button" href="#${slug(sections[0])}">Explore the website →</a><div class="hint">Created for ${audience}</div></section><div class="sections">${blocks}</div></main>\n  <footer><span>${title}</span><span>Built with HTML and CSS. Make it yours.</span></footer>\n</body>\n</html>`;
  const color = { indigo: ["#5267e8", "#1a2440", "#e8ebff"], teal: ["#0b948d", "#102f34", "#e0f6f2"], coral: ["#df7154", "#35231f", "#fff0e8"] }[style];
  const css = `:root{--accent:${color[0]};--ink:${color[1]};--soft:${color[2]};--muted:#64748b}*{box-sizing:border-box}html{scroll-behavior:smooth}body{margin:0;color:var(--ink);background:#f7f8fc;font:16px/1.7 system-ui,-apple-system,sans-serif}a{color:inherit}a:focus-visible{outline:3px solid var(--accent);outline-offset:4px}.topbar{max-width:1100px;margin:auto;padding:1.4rem 1.5rem;display:flex;justify-content:space-between;align-items:center;gap:1.5rem}.brand{font-weight:800;font-size:1.1rem;text-decoration:none}.topbar nav{display:flex;flex-wrap:wrap;gap:1rem}.topbar nav a{text-decoration:none;font-size:.9rem}.topbar nav a:hover{color:var(--accent)}.hero{margin:auto;max-width:1100px;background:var(--ink);color:white;border-radius:2rem;padding:clamp(2rem,6vw,6rem);min-height:450px}.pill{display:inline-block;padding:.4rem .9rem;border:1px solid #ffffff60;border-radius:99px;font-size:.8rem}.hero h1{font-size:clamp(2.5rem,6vw,5rem);line-height:1.08;letter-spacing:-.05em;max-width:700px;margin:2rem 0 1rem}.hero p{max-width:600px;font-size:1.1rem;color:#d8e0f0}.button{display:inline-block;margin-top:1rem;padding:.85rem 1.4rem;background:var(--accent);color:white;border-radius:.8rem;font-weight:700;text-decoration:none}.button:hover{filter:brightness(1.1)}.hint{margin-top:3rem;color:#bcc8dd;font-size:.85rem}.sections{max-width:1100px;margin:2rem auto;display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:1rem}.feature{background:white;border:1px solid #e5e7eb;padding:2rem;border-radius:1.5rem;min-height:220px}.feature h2{font-size:1.6rem;margin:.6rem 0}.feature p{color:var(--muted)}.eyebrow{font-size:.75rem;color:var(--accent);font-weight:800;text-transform:uppercase;letter-spacing:.12em}footer{max-width:1100px;margin:2rem auto;padding:2rem 1.5rem;border-top:1px solid #ddd;display:flex;gap:1rem;justify-content:space-between;font-size:.85rem;color:var(--muted)}@media(max-width:650px){.topbar{align-items:flex-start;flex-direction:column}.hero{margin:0 1rem;min-height:0;border-radius:1.4rem}.sections{padding:0 1rem;grid-template-columns:1fr}footer{flex-direction:column}}@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}}`;
  return { html, css, explanation: `Deterministic ${style} template personalized from your approved brief. Edit the placeholder text and test the layout.` };
}

const allowedTags = ["header", "footer", "nav", "main", "section", "article", "aside", "div", "span", "p", "a", "h1", "h2", "h3", "h4", "h5", "h6", "ul", "ol", "li", "strong", "em", "b", "i", "small", "br", "hr", "blockquote", "code", "pre", "img", "figure", "figcaption", "time", "details", "summary"];

export function sanitizeCss(css: string): string {
  if (css.length > 75000) throw new Error("CSS file exceeds 75 KB.");
  // Beginner V1 intentionally rejects CSS escapes and resource loading. This
  // prevents attackers from spelling an executable property or URL indirectly.
  if (/\\|@import\b|url\s*\(|https?:|data:|expression\s*\(|(?:^|[;{])\s*behavior\s*:|-moz-binding|<\s*\/\s*style/i.test(css)) {
    throw new Error("External CSS resources and executable CSS constructs are unsupported in this static builder.");
  }
  const atRules = [...css.matchAll(/@([a-z-]+)\b/gi)].map(match => match[1].toLowerCase());
  if (atRules.some(name => !["media", "supports", "keyframes", "-webkit-keyframes"].includes(name))) {
    throw new Error("Only media, supports and keyframe CSS rules are supported.");
  }
  return css;
}

function cleanBody(source: string, preview: boolean) {
  const htmlBody = source.match(/<body\b[^>]*>([\s\S]*?)<\/body\s*>/i)?.[1] ?? source;
  return sanitizeHtml(htmlBody, {
    allowedTags,
    allowedAttributes: {
      "*": ["class", "id", "role", "aria-*", "title", "lang"],
      a: ["href", "title", "aria-*", "class", "id"],
      img: ["src", "alt", "width", "height", "loading", "class"],
      time: ["datetime"],
    },
    allowedSchemes: ["https", "http", "mailto", "tel"],
    transformTags: {
      a: (_tag, attribs) => ({ tagName: "a", attribs: {
        ...attribs,
        ...(preview && !String(attribs.href ?? "").startsWith("#") ? { href: "" } : {}),
      } }),
      img: (_tag, attribs) => ({ tagName: "img", attribs: preview ? { ...attribs, src: "" } : attribs }),
    },
    allowProtocolRelative: false,
    disallowedTagsMode: "discard",
    enforceHtmlBoundary: true,
  });
}

export function sanitizeWebsiteHtml(source: string): string {
  if (source.length > 100000) throw new Error("HTML file exceeds 100 KB.");
  const extractedTitle = source.match(/<title\b[^>]*>([\s\S]*?)<\/title\s*>/i)?.[1] ?? "My Website";
  const title = escape(extractedTitle.replace(/<[^>]*>/g, "").slice(0, 100));
  const body = cleanBody(source, false);
  return `<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1">\n<title>${title}</title>\n<link rel="stylesheet" href="styles.css">\n</head>\n<body>\n${body}\n</body>\n</html>`;
}

export function makeIsolatedPreview(source: string, css: string) {
  const safeCss = sanitizeCss(css).replace(/<\s*\/\s*style/gi, "");
  const safeBody = cleanBody(source, true);
  const csp = "default-src 'none'; script-src 'none'; connect-src 'none'; style-src 'unsafe-inline'; img-src data:; object-src 'none'; frame-src 'none'; form-action 'none'; base-uri 'none'";
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="${csp}"><style>${safeCss}</style></head><body>${safeBody}</body></html>`;
}

export function assertSiteBundle(candidate: unknown): SiteBundle {
  const parsed = siteBundleSchema.parse(candidate);
  return { html: sanitizeWebsiteHtml(parsed.html), css: sanitizeCss(parsed.css), explanation: parsed.explanation };
}
