import type { PlaygroundStarter } from "@/content/playground-starters";

/** StackBlitz POST API endpoint (https://developer.stackblitz.com/platform/api/post-api). */
export const STACKBLITZ_RUN_URL = "https://stackblitz.com/run";

export type StackblitzForm = { action: string; fields: [name: string, value: string][] };

/**
 * Builds the form that creates a StackBlitz project from a starter.
 * - target "new-tab": opens the project on stackblitz.com.
 * - target "embed": the same POST into an <iframe> with embed parameters.
 * Only the starter's own files are included.
 */
export function buildStackblitzForm(starter: PlaygroundStarter, target: "new-tab" | "embed"): StackblitzForm {
  const params = new URLSearchParams();
  if (target === "embed") {
    params.set("embed", "1");
    params.set("hideNavigation", "1");
    if (starter.view !== "default") params.set("view", starter.view);
  }
  params.set("file", starter.openFile);
  if (starter.template === "node" && starter.startScript) params.set("startScript", starter.startScript);
  const fields: [string, string][] = [
    ["project[title]", `StackVeya: ${starter.title}`],
    ["project[description]", `${starter.summary} (Starter from StackVeya — fork it to save your changes.)`],
    ["project[template]", starter.template],
  ];
  for (const [path, content] of Object.entries(starter.files)) {
    if (!isSafeStarterPath(path)) throw new Error(`Unsafe starter path: ${path}`);
    fields.push([`project[files][${path}]`, content]);
  }
  return { action: `${STACKBLITZ_RUN_URL}?${params.toString()}`, fields };
}

export function isSafeStarterPath(path: string): boolean {
  return /^[A-Za-z0-9_.-]+(\/[A-Za-z0-9_.-]+)*$/.test(path) && !path.split("/").some(part => part === ".." || part === ".");
}
