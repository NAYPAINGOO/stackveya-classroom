import { toolMatrix } from "@/content/matrix";

/** Layers of a PBL project's stack, with the lecturer's recommended default from the matrix. */
export const stackLayers: { key: string; label: string; area: string }[] = [
  { key: "frontend", label: "Frontend", area: "Frontend" },
  { key: "styling", label: "Styling", area: "Styling" },
  { key: "backend", label: "Backend", area: "Backend" },
  { key: "database", label: "Database", area: "Database" },
  { key: "db_management", label: "Database management / auth", area: "Database Management" },
  { key: "api_testing", label: "API testing", area: "API Testing" },
  { key: "version_control", label: "Version control", area: "Version Control" },
  { key: "testing", label: "Testing", area: "Testing" },
  { key: "deployment", label: "Deployment", area: "Deployment" },
  { key: "cicd", label: "CI/CD", area: "CI/CD" },
  { key: "monitoring", label: "Monitoring", area: "Monitoring" },
];

export function layerOptions(area: string) {
  const row = toolMatrix.find(r => r.area === area)!;
  return { row, options: [row.primary.join("+"), ...row.alternatives.map(a => a.tool)] };
}

/** Value stored for the primary choice uses the joined slugs, e.g. "nodejs+express", "vercel+render". */
export function defaultChoices(): Record<string, string> {
  return Object.fromEntries(stackLayers.map(l => [l.key, layerOptions(l.area).options[0]]));
}

export function isAlternative(layerKey: string, value: string) {
  const layer = stackLayers.find(l => l.key === layerKey);
  return !!layer && value !== layerOptions(layer.area).options[0];
}

/** Validates a submitted stack: every layer has a valid option and every alternative has a reason (10+ chars). */
export function validateStack(choices: Record<string, string>, reasons: Record<string, string>): { ok: true } | { ok: false; error: string } {
  for (const layer of stackLayers) {
    const value = choices[layer.key];
    if (!value || !layerOptions(layer.area).options.includes(value)) return { ok: false, error: `Choose an option for ${layer.label}.` };
    if (isAlternative(layer.key, value) && (reasons[layer.key] ?? "").trim().length < 10) return { ok: false, error: `Explain why you chose an alternative for ${layer.label} (at least 10 characters).` };
    if ((reasons[layer.key] ?? "").length > 500) return { ok: false, error: `Reason for ${layer.label} is too long.` };
  }
  return { ok: true };
}
