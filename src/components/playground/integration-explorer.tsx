"use client";

import { useMemo, useState } from "react";
import { ExternalLink, Search } from "lucide-react";
import Link from "next/link";
import type { IntegrationMode, PlaygroundArea, ToolIntegration } from "@/content/tool-integrations";
import { ActivityList } from "@/components/playground/stackblitz-starters";

export type ExplorerItem = ToolIntegration & { stageLabels: string[]; milestoneLabels: string[] };

const areaLabels: Record<PlaygroundArea, string> = { code: "Code", design: "Design", database: "Database", versioning: "Editors & version control", ai: "AI tools", services: "APIs, databases & hosting" };
const modeLabels: Record<IntegrationMode, string> = {
  "embedded": "Inside StackVeya (embed)", "browser-playground": "Inside StackVeya (playground)", "api-integrated": "Built in (API)",
  "external-launch": "Opens official site", "local-install": "Install locally", "not-supported": "Not integrated",
};
const modeStyle: Record<IntegrationMode, string> = {
  "embedded": "bg-teal-100 text-teal-800", "browser-playground": "bg-teal-100 text-teal-800", "api-integrated": "bg-indigo-50 text-indigo-700",
  "external-launch": "bg-pale text-navy", "local-install": "bg-amber-100 text-amber-900", "not-supported": "bg-slate-100 text-slate-600",
};

export function IntegrationExplorer({ items }: { items: ExplorerItem[] }) {
  const [query, setQuery] = useState("");
  const [area, setArea] = useState<"" | PlaygroundArea>("");
  const [mode, setMode] = useState<"" | IntegrationMode>("");
  const [account, setAccount] = useState<"" | "no" | "needed">("");
  const shown = useMemo(() => items.filter(i =>
    (!area || i.area === area) && (!mode || i.mode === mode) &&
    (!account || (account === "no" ? i.accountRequired === "no" : i.accountRequired !== "no")) &&
    (!query || `${i.name} ${i.whatHappens} ${i.limitations}`.toLowerCase().includes(query.toLowerCase()))), [items, query, area, mode, account]);

  return (
    <div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <label className="text-sm font-semibold">Search<span className="relative mt-1 block"><Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" aria-hidden="true" /><input value={query} onChange={e => setQuery(e.target.value)} className="input-field w-full !pl-9 text-sm" placeholder="e.g. Postman" /></span></label>
        <label className="text-sm font-semibold">Category<select value={area} onChange={e => setArea(e.target.value as PlaygroundArea | "")} className="input-field mt-1 w-full text-sm"><option value="">All</option>{Object.entries(areaLabels).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
        <label className="text-sm font-semibold">How you use it<select value={mode} onChange={e => setMode(e.target.value as IntegrationMode | "")} className="input-field mt-1 w-full text-sm"><option value="">All</option>{Object.entries(modeLabels).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
        <label className="text-sm font-semibold">Account<select value={account} onChange={e => setAccount(e.target.value as "" | "no" | "needed")} className="input-field mt-1 w-full text-sm"><option value="">Any</option><option value="no">No account needed</option><option value="needed">Account needed or optional</option></select></label>
      </div>
      <p className="mt-3 text-sm text-muted" aria-live="polite">{shown.length} of {items.length} options</p>
      <ul className="mt-4 grid gap-4 lg:grid-cols-2">
        {shown.map(i => {
          const internal = i.launchUrl.startsWith("/");
          return (
            <li key={i.slug} className="sv-card p-5" data-testid={`integration-${i.slug}`}>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-lg font-bold text-navy">{i.name}</h3>
                <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide ${modeStyle[i.mode]}`}>{modeLabels[i.mode]}</span>
              </div>
              <p className="mt-2 text-sm text-ink">{i.whatHappens}</p>
              <dl className="mt-3 grid gap-x-4 gap-y-1 text-xs sm:grid-cols-2">
                <div><dt className="inline font-bold">Account: </dt><dd className="inline">{i.accountRequired === "no" ? "Not needed" : i.accountRequired === "optional" ? "Optional" : "Required"}{i.providerSignIn ? ` (${i.providerSignIn})` : ""}</dd></div>
                <div><dt className="inline font-bold">Cost: </dt><dd className="inline">{i.cost}</dd></div>
                <div><dt className="inline font-bold">Editing: </dt><dd className="inline">{i.access === "view-only" ? "View-only" : i.access === "editable" ? "Editable" : "—"}</dd></div>
                <div><dt className="inline font-bold">Saved: </dt><dd className="inline">{i.savedWhere}</dd></div>
                <div className="sm:col-span-2"><dt className="inline font-bold">Browser: </dt><dd className="inline">{i.browserRequirements}</dd></div>
                <div className="sm:col-span-2"><dt className="inline font-bold">Privacy: </dt><dd className="inline">{i.privacyNotes}</dd></div>
                <div className="sm:col-span-2"><dt className="inline font-bold">Limits: </dt><dd className="inline">{i.limitations}</dd></div>
                {i.stageLabels.length > 0 && <div className="sm:col-span-2"><dt className="inline font-bold">Stages: </dt><dd className="inline">{i.stageLabels.join(" · ")}</dd></div>}
                {i.milestoneLabels.length > 0 && <div className="sm:col-span-2"><dt className="inline font-bold">PBL milestones: </dt><dd className="inline">{i.milestoneLabels.join(" · ")}</dd></div>}
              </dl>
              {i.mode !== "not-supported" && <div className="mt-4 flex flex-wrap gap-3 text-sm">
                {internal ? <Link href={i.launchUrl} className="primary-btn !py-2 text-sm">{i.mode === "api-integrated" ? "Open in StackVeya" : "Go to it on this page"}</Link>
                  : <a href={i.launchUrl} target="_blank" rel="noopener noreferrer" className="primary-btn !py-2 text-sm">{i.mode === "local-install" ? "Download" : `Open ${i.name}`}<ExternalLink size={14} /><span className="sr-only">(opens in a new tab)</span></a>}
                <a href={i.docsUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-semibold text-terracotta-dark underline">Official docs<ExternalLink size={13} /><span className="sr-only">(opens in a new tab)</span></a>
              </div>}
              {i.mode !== "not-supported" && <details className="mt-3"><summary className="cursor-pointer text-sm font-semibold text-navy">Guided activity</summary><ActivityList activity={i.activity} /></details>}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
