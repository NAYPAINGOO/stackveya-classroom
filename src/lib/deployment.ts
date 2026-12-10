import { z } from "zod";

export type ChecklistItem = { key: string; title: string; guidance: string };

export const TEST_CHECKLIST: readonly ChecklistItem[] = [
  { key: "test.content", title: "Review every headline and paragraph", guidance: "Replace placeholders, check spelling, and confirm the page explains its purpose." },
  { key: "test.navigation", title: "Test navigation and internal links", guidance: "Click each navigation link, button and section anchor. Repair broken destinations." },
  { key: "test.mobile", title: "Inspect a small mobile screen", guidance: "Preview around 390px wide. Check for sideways scrolling, clipped text and tiny tap targets." },
  { key: "test.tablet", title: "Inspect tablet and desktop layouts", guidance: "Preview at 768px and a wide desktop width. Check spacing and readable line lengths." },
  { key: "test.keyboard", title: "Navigate without a mouse", guidance: "Use Tab and Shift+Tab, check focus outlines and confirm links are reachable." },
  { key: "test.headings", title: "Check headings and page title", guidance: "Use one clear H1, descriptive headings and an accurate browser-tab title." },
  { key: "test.contrast", title: "Check text contrast and readability", guidance: "Ensure text stands out from backgrounds; do not rely on color alone to convey meaning." },
  { key: "test.images", title: "Review images and alternative text", guidance: "Check permissions, image loading and meaningful alt text when images convey content." },
  { key: "test.performance", title: "Check loading and file sizes", guidance: "Open the exported site offline, avoid unnecessary media and inspect loading on a slow connection." },
  { key: "test.safety", title: "Remove sensitive information", guidance: "Never publish passwords, API keys, private contact details or confidential content." },
  { key: "test.export", title: "Test the downloaded ZIP", guidance: "Extract the ZIP and open index.html with styles.css in the same folder." },
  { key: "test.review", title: "Ask someone else to test the website", guidance: "Record one observation from a person unfamiliar with your project and address it." },
];

export const DEPLOY_CHECKLIST: readonly ChecklistItem[] = [
  { key: "deploy.host", title: "Choose a static hosting service", guidance: "Choose Netlify Drop or GitHub Pages based on your experience." },
  { key: "deploy.export", title: "Export and unzip your files", guidance: "Keep index.html and styles.css together in a folder." },
  { key: "deploy.upload", title: "Publish the website files", guidance: "Upload the extracted folder or commit the files to the selected hosting source." },
  { key: "deploy.live", title: "Open the public HTTPS URL", guidance: "Visit your site from another browser and check that the page actually loads." },
  { key: "deploy.mobile", title: "Test the hosted mobile layout", guidance: "Open the published link on a phone, not only in the local preview." },
  { key: "deploy.links", title: "Check every published link", guidance: "Look for 404 errors, missing assets and incorrect section anchors." },
  { key: "deploy.privacy", title: "Review privacy and site details", guidance: "Confirm public information is safe to share and remove unneeded placeholders." },
  { key: "deploy.record", title: "Save the final URL here", guidance: "Record the link in StackVeya; saving a URL is not an automatic deployment check." },
];

export const ALL_CHECKLIST = [...TEST_CHECKLIST, ...DEPLOY_CHECKLIST] as const;
export const checklistKeys = new Set<string>(ALL_CHECKLIST.map(item => item.key));

export type ChecklistRow = { item_key: string; completed: boolean; notes?: string | null };

export function checklistProgress(items: readonly ChecklistItem[], rows: readonly ChecklistRow[]) {
  const doneKeys = new Set(rows.filter(row => row.completed).map(row => row.item_key));
  const completed = items.filter(item => doneKeys.has(item.key)).length;
  return { completed, total: items.length, percentage: Math.round((completed / items.length) * 100) };
}

/** Only save user-supplied public links; this function never fetches a URL. */
export function normalizePublicUrl(raw: string): string {
  const value = raw.trim();
  if (value.length > 2048 || value.length < 12) throw new Error("Enter a public HTTPS URL.");
  let url: URL;
  try { url = new URL(value); } catch { throw new Error("Enter a valid public HTTPS URL."); }
  const host = url.hostname.toLowerCase();
  if (url.protocol !== "https:" || url.username || url.password || url.port ||
      !host.includes(".") || host.startsWith("[") || /^[\d.]+$/.test(host) ||
      /(^|\.)(localhost|local|internal|test|example|invalid)$/.test(host) ||
      host.split(".").some(label => !/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(label))) {
    throw new Error("Use a public HTTPS website URL (not localhost or a private address).");
  }
  url.hash = "";
  return url.toString();
}

export const deploymentProviderSchema = z.enum(["netlify", "github_pages", "vercel", "other"]);

export const deploymentFormSchema = z.object({
  project_id: z.uuid(),
  provider: deploymentProviderSchema,
  deployed_url: z.string().trim().min(12).max(2048),
});
