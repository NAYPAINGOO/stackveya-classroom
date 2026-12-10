"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowUpRight, GitCompare, Search, X } from "lucide-react";
import type { ToolSummary } from "@/content/tools";

type Category = { key: string; label: string };
const roleStyle = { primary: "bg-terracotta-dark text-white", alternative: "bg-sage text-ink", supporting: "border border-sand bg-pale text-navy" } as const;
const MAX_COMPARE = 3;

export function ToolExplorer({ tools, categories, initialCategory = "all" }: { tools: ToolSummary[]; categories: Category[]; initialCategory?: string }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState(initialCategory);
  const [role, setRole] = useState<"all" | ToolSummary["role"]>("all");
  const [level, setLevel] = useState<"all" | ToolSummary["level"]>("all");
  const [access, setAccess] = useState<"all" | ToolSummary["access"]>("all");
  const [compare, setCompare] = useState<string[]>([]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return tools.filter(t =>
      (category === "all" || t.category === category) &&
      (role === "all" || t.role === role) &&
      (level === "all" || t.level === level) &&
      (access === "all" || t.access === access) &&
      (!q || [t.name, t.summary, t.usedFor, ...(t.tags ?? [])].join(" ").toLowerCase().includes(q)));
  }, [tools, query, category, role, level, access]);

  const accessCounts = useMemo(() => ({
    inside: tools.filter(t => t.access === "inside").length, external: tools.filter(t => t.access === "external").length,
    install: tools.filter(t => t.access === "install").length, api: tools.filter(t => t.access === "api").length,
  }), [tools]);
  const counts = useMemo(() => Object.fromEntries(categories.map(c => [c.key, tools.filter(t => t.category === c.key).length])), [tools, categories]);
  const labelFor = (key: string) => categories.find(c => c.key === key)?.label ?? key;
  const compared = compare.map(slug => tools.find(t => t.slug === slug)!).filter(Boolean);

  function toggleCompare(slug: string) {
    setCompare(prev => prev.includes(slug) ? prev.filter(s => s !== slug) : prev.length >= MAX_COMPARE ? prev : [...prev, slug]);
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[260px_1fr]">
      <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
        <div>
          <label htmlFor="tool-search" className="text-sm font-bold text-navy">Search tools</label>
          <div className="relative mt-2"><Search size={17} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" /><input id="tool-search" type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder="e.g. database, testing, React" className="input-field w-full !rounded-full !pl-10" /></div>
        </div>
        <fieldset>
          <legend className="text-sm font-bold text-navy">Role</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {(["all", "primary", "alternative", "supporting"] as const).map(r => (
              <button key={r} type="button" onClick={() => setRole(r)} aria-pressed={role === r} className={`rounded-full px-3 py-1.5 text-xs font-bold capitalize ${role === r ? "bg-navy text-white" : "border border-sand bg-surface text-navy hover:border-[#C9BFB5]"}`}>{r}</button>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend className="text-sm font-bold text-navy">Level</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {(["all", "beginner", "intermediate", "advanced"] as const).map(l => (
              <button key={l} type="button" onClick={() => setLevel(l)} aria-pressed={level === l} className={`rounded-full px-3 py-1.5 text-xs font-bold capitalize ${level === l ? "bg-navy text-white" : "border border-sand bg-surface text-navy hover:border-[#C9BFB5]"}`}>{l}</button>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend className="text-sm font-bold text-navy">How you can try it</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {([["all", "All", tools.length], ["inside", "Try inside StackVeya", accessCounts.inside], ["external", "Open external", accessCounts.external], ["install", "Requires installation", accessCounts.install], ["api", "API integration", accessCounts.api]] as const).map(([key, label, n]) => (
              <button key={key} type="button" onClick={() => setAccess(key)} aria-pressed={access === key} className={`rounded-full px-3 py-1.5 text-xs font-bold ${access === key ? "bg-navy text-white" : "border border-sand bg-surface text-navy hover:border-[#C9BFB5]"}`}>{label} ({n})</button>
            ))}
          </div>
          {access === "api" && <p className="mt-2 text-xs leading-5 text-muted">StackVeya&apos;s own <Link href="/assistant" className="underline">AI Learning Assistant</Link> calls an AI model through a server-side API. No Tool Library entry is connected to your accounts by API.</p>}
          {access === "inside" && <p className="mt-2 text-xs leading-5 text-muted">These run as starters, a sandbox or a view-only embed in the <Link href="/playground" className="underline">Tool Playground</Link>.</p>}
        </fieldset>
        <div>
          <label htmlFor="tool-category" className="text-sm font-bold text-navy lg:sr-only">Category</label>
          <select id="tool-category" value={category} onChange={e => setCategory(e.target.value)} className="input-field mt-2 w-full lg:hidden">
            <option value="all">All categories ({tools.length})</option>
            {categories.map(c => <option key={c.key} value={c.key}>{c.label} ({counts[c.key]})</option>)}
          </select>
          <nav aria-label="Tool categories" className="hidden lg:block">
            <p className="text-sm font-bold text-navy">Category</p>
            <ul className="mt-2 space-y-0.5">
              {[{ key: "all", label: "All categories" }, ...categories].map(c => (
                <li key={c.key}><button type="button" onClick={() => setCategory(c.key)} aria-current={category === c.key ? "true" : undefined}
                  className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm ${category === c.key ? "bg-surface font-bold text-navy shadow-sm" : "text-ink hover:bg-surface/60"}`}>
                  {c.label}<span className="text-xs text-muted">{c.key === "all" ? tools.length : counts[c.key]}</span></button></li>
              ))}
            </ul>
          </nav>
        </div>
      </aside>

      <div className="min-w-0">
        <p className="text-sm text-muted" role="status" aria-live="polite">{filtered.length} tool{filtered.length === 1 ? "" : "s"}{category !== "all" ? ` in ${labelFor(category)}` : ""}. Select up to {MAX_COMPARE} to compare.</p>
        <h2 className="sr-only">Tools</h2>
        {filtered.length === 0 ? (
          <div className="sv-card mt-4 p-10 text-center"><p className="font-bold text-navy">No tools match your filters.</p><button type="button" className="btn-tertiary mt-4" onClick={() => { setQuery(""); setCategory("all"); setRole("all"); setLevel("all"); setAccess("all"); }}>Clear filters</button></div>
        ) : (
          <ul className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {filtered.map(tool => {
              const selected = compare.includes(tool.slug);
              return (
                <li key={tool.slug} className={`sv-card flex flex-col p-5 ${selected ? "ring-2 ring-terracotta" : ""}`}>
                  <div className="flex items-start justify-between gap-2">
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-navy text-base font-extrabold text-peach" aria-hidden="true">{tool.name.replace(/[^A-Za-z0-9]/g, "").slice(0, 2)}</span>
                    <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide ${roleStyle[tool.role]}`}>{tool.role}</span>
                  </div>
                  <h3 className="mt-4 text-lg font-bold"><Link href={`/tools/${tool.slug}`} className="hover:text-terracotta-dark">{tool.name}</Link></h3>
                  <p className="text-xs font-semibold text-muted">{labelFor(tool.category)}</p>
                  <p className="mt-2 flex-1 text-sm leading-6 text-ink">{tool.summary}</p>
                  <p className="mt-3 text-xs text-muted"><span className="capitalize">{tool.level}</span> · {({ inside: "Try inside StackVeya", external: "Opens official site", install: "Install locally", api: "API integration" } as const)[tool.access]}{tool.stageNumbers.length > 0 && <> · Stages {tool.stageNumbers.join(", ")}</>}</p>
                  <div className="mt-4 flex items-center justify-between gap-2 border-t border-sand pt-4">
                    <Link href={`/tools/${tool.slug}`} className="inline-flex items-center gap-1 text-sm font-bold text-terracotta-dark">{tool.profile ? "Complete profile" : tool.guided ? "Full guide" : "Overview"}<ArrowUpRight size={15} /></Link>
                    <button type="button" onClick={() => toggleCompare(tool.slug)} disabled={!selected && compare.length >= MAX_COMPARE} aria-pressed={selected}
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold disabled:opacity-40 ${selected ? "bg-terracotta-dark text-white" : "border border-sand text-navy hover:border-terracotta"}`}><GitCompare size={13} />{selected ? "Comparing" : "Compare"}</button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
        {compared.length > 0 && <div className="h-28" aria-hidden="true" />}
      </div>

      {compared.length > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-sand bg-surface/95 shadow-[0_-12px_30px_-18px_rgba(33,49,71,.35)] backdrop-blur lg:col-span-2">
          <details className="sv-container py-3" open={compared.length > 1}>
            <summary className="flex cursor-pointer items-center justify-between gap-3 font-bold text-navy">
              <span className="flex items-center gap-2"><GitCompare size={18} />Compare {compared.length} tool{compared.length > 1 ? "s" : ""}: {compared.map(t => t.name).join(", ")}</span>
              <button type="button" onClick={e => { e.preventDefault(); setCompare([]); }} className="inline-flex items-center gap-1 rounded-full border border-sand px-3 py-1 text-xs"><X size={13} />Clear</button>
            </summary>
            <div className="mt-3 max-h-[55vh] overflow-auto rounded-2xl border border-sand">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead className="sticky top-0 bg-pale"><tr><th className="w-36 px-4 py-3 text-xs uppercase tracking-wide text-muted">Aspect</th>{compared.map(t => <th key={t.slug} className="px-4 py-3"><Link href={`/tools/${t.slug}`} className="font-bold text-navy hover:text-terracotta-dark">{t.name}</Link></th>)}</tr></thead>
                <tbody>
                  {([
                    ["Category", (t: ToolSummary) => labelFor(t.category)],
                    ["Role", (t: ToolSummary) => t.role],
                    ["Level", (t: ToolSummary) => t.level],
                    ["Summary", (t: ToolSummary) => t.summary],
                    ["Used for", (t: ToolSummary) => t.usedFor],
                    ["When to use", (t: ToolSummary) => t.whenToUse],
                    ["Advantages", (t: ToolSummary) => t.advantages.join(" · ")],
                    ["Limitations", (t: ToolSummary) => t.limitations.join(" · ")],
                    ["Stages", (t: ToolSummary) => t.stageNumbers.join(", ") || "—"],
                  ] as const).map(([label, get]) => (
                    <tr key={label} className="border-t border-sand align-top"><th scope="row" className="px-4 py-3 text-xs font-bold uppercase tracking-wide text-muted">{label}</th>{compared.map(t => <td key={t.slug} className="px-4 py-3 text-ink">{get(t)}</td>)}</tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>
        </div>
      )}
    </div>
  );
}
