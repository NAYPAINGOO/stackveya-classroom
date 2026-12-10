import Link from "next/link";
import { ExternalLink, FlaskConical } from "lucide-react";
import type { Tool } from "@/content/types";
import { integrationModeLabels, integrationsForTool, playgroundAnchorForTool, toolAccessMode, type ToolIntegration } from "@/content/tool-integrations";
import { playgroundStarters } from "@/content/playground-starters";

type Activity = ToolIntegration["activity"];

/** Access summary used by the Tool Library and profile pages. */
export function toolAccess(tool: Tool) {
  const entries = integrationsForTool(tool.slug);
  const main = entries[0] ?? null;
  const mode = toolAccessMode(tool.slug);
  const anchor = playgroundAnchorForTool(tool.slug);
  const starter = playgroundStarters.find(s => s.tools.includes(tool.slug));
  return { entries, main, mode, anchor, starter };
}

export function ToolTryCard({ tool }: { tool: Tool }) {
  const { main, mode, anchor, starter } = toolAccess(tool);
  const activity: Activity = main?.activity ?? starter?.activity ?? {
    try: `Open ${tool.name}'s official getting-started guide and follow the first steps.`,
    observe: `What does ${tool.name} do that you could not easily do without it?`,
    change: tool.detail?.activity ?? `Use ${tool.name} for one small task from your own project.`,
    explain: `In two sentences, explain when you would choose ${tool.name} over ${tool.alternatives[0] ?? "an alternative"}.`,
    evidence: "Add a screenshot or link to the matching PBL milestone, and an AI Usage Journal entry if you used AI.",
  };
  const inside = mode === "embedded" || mode === "browser-playground" || mode === "api-integrated";
  const steps: [string, string][] = [["Try", activity.try], ["Observe", activity.observe], ["Change", activity.change], ["Explain", activity.explain], ["Evidence", activity.evidence]];

  return (
    <article className="sv-card p-6 sm:p-8" aria-labelledby="try-heading" data-testid="try-this-tool">
      <h2 id="try-heading" className="flex items-center gap-2 text-xl font-bold"><FlaskConical size={20} className="text-terracotta" />Try this tool</h2>
      <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
        <div className="rounded-2xl bg-pale p-4"><dt className="font-bold text-navy">How you use it</dt><dd className="mt-1">{integrationModeLabels[mode]}{inside ? " — inside StackVeya" : " — outside StackVeya"}</dd></div>
        <div className="rounded-2xl bg-pale p-4"><dt className="font-bold text-navy">What happens</dt><dd className="mt-1">{main?.whatHappens ?? (anchor ? "Opens a starter in the Tool Playground." : mode === "local-install" ? "You download and install it on your own computer." : `Opens ${tool.name}'s official website in a new tab.`)}</dd></div>
        <div className="rounded-2xl bg-pale p-4"><dt className="font-bold text-navy">Account</dt><dd className="mt-1">{main ? (main.accountRequired === "no" ? "Not needed" : main.accountRequired === "optional" ? `Optional${main.providerSignIn ? ` — ${main.providerSignIn}` : ""}` : `Required${main.providerSignIn ? ` — ${main.providerSignIn}` : ""}`) : "Check the provider's sign-up page."}</dd></div>
        <div className="rounded-2xl bg-pale p-4"><dt className="font-bold text-navy">Cost</dt><dd className="mt-1">{main?.cost ?? "Not reviewed by StackVeya — check the provider's current pricing page before signing up."}</dd></div>
        <div className="rounded-2xl bg-pale p-4 sm:col-span-2"><dt className="font-bold text-navy">Where your work is saved</dt><dd className="mt-1">{main?.savedWhere ?? (anchor ? "Playground starters are temporary unless you fork/save them on StackBlitz; copy work into your Git repository." : `In ${tool.name} or on your computer — not in StackVeya. Save links or screenshots as milestone evidence.`)}</dd></div>
        {main?.privacyNotes && <div className="rounded-2xl bg-pale p-4 sm:col-span-2"><dt className="font-bold text-navy">Privacy</dt><dd className="mt-1">{main.privacyNotes}</dd></div>}
      </dl>
      <div className="mt-5 flex flex-wrap gap-3">
        {anchor && <Link href={anchor} className="primary-btn !py-2.5 text-sm">Try it in the Playground</Link>}
        {main && main.launchUrl.startsWith("/") && !anchor && <Link href={main.launchUrl} className="primary-btn !py-2.5 text-sm">Open in StackVeya</Link>}
        {(!main || !main.launchUrl.startsWith("/")) && <a href={main?.launchUrl ?? tool.url} target="_blank" rel="noopener noreferrer" className={anchor ? "btn-tertiary !py-2.5 text-sm" : "primary-btn !py-2.5 text-sm"}>{mode === "local-install" ? "Download from the official site" : `Open ${tool.name}`}<ExternalLink size={14} /><span className="sr-only">(opens in a new tab)</span></a>}
      </div>
      <h3 className="mt-6 font-bold">Guided activity</h3>
      <ol className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
        {steps.map(([label, text], i) => <li key={label} className="rounded-xl border border-sand p-3"><span className="text-xs font-bold uppercase tracking-wide text-terracotta-dark">{i + 1}. {label}</span><p className="mt-1 text-ink">{text}</p></li>)}
      </ol>
    </article>
  );
}
