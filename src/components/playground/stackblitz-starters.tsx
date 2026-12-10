"use client";

import { useRef, useState } from "react";
import { useFrameFocus } from "@/lib/use-frame-focus";
import { Code2, Copy, ExternalLink, Play } from "lucide-react";
import type { PlaygroundStarter } from "@/content/playground-starters";
import { buildStackblitzForm } from "@/lib/stackblitz";

function submitForm(starter: PlaygroundStarter, target: "new-tab" | "embed", frameName?: string) {
  const { action, fields } = buildStackblitzForm(starter, target);
  const form = document.createElement("form");
  form.method = "POST";
  form.action = action;
  form.target = target === "embed" && frameName ? frameName : "_blank";
  form.rel = "noopener";
  form.style.display = "none";
  for (const [name, value] of fields) {
    const input = document.createElement("input");
    input.type = "hidden"; input.name = name; input.value = value;
    form.appendChild(input);
  }
  document.body.appendChild(form);
  form.submit();
  form.remove();
}

export function StarterCard({ starter }: { starter: PlaygroundStarter }) {
  const [embedded, setEmbedded] = useState(false);
  const [showFiles, setShowFiles] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);
  const frameName = `stackblitz-${starter.slug}`;
  const frame = useRef<HTMLIFrameElement>(null);
  const frameBox = useRef<HTMLDivElement>(null);
  const frameFocused = useFrameFocus(frameBox);

  function loadHere() {
    setEmbedded(true);
    // Wait one frame so the named iframe exists before the form targets it.
    requestAnimationFrame(() => submitForm(starter, "embed", frameName));
  }
  async function copy(path: string) {
    try { await navigator.clipboard.writeText(starter.files[path]); setCopied(path); setTimeout(() => setCopied(null), 1500); } catch { setCopied(null); }
  }

  return (
    <article className="sv-card p-5" data-testid={`starter-${starter.slug}`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold text-navy">{starter.title}</h3>
          <p className="mt-1 text-sm text-muted">{starter.summary}</p>
        </div>
        <span className="rounded-full bg-pale px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-navy">{starter.template === "node" ? "Node.js (WebContainers)" : "Runs in any browser"}</span>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <button type="button" onClick={loadHere} className="primary-btn !py-2 text-sm"><Play size={15} />Load editor here</button>
        <button type="button" onClick={() => submitForm(starter, "new-tab")} className="btn-tertiary !py-2 text-sm">Open in StackBlitz<ExternalLink size={14} /><span className="sr-only">(opens in a new tab)</span></button>
        <button type="button" onClick={() => setShowFiles(v => !v)} aria-expanded={showFiles} className="btn-tertiary !py-2 text-sm"><Code2 size={15} />{showFiles ? "Hide files" : "View files"}</button>
      </div>
      <p className="mt-2 text-xs text-muted">Both buttons send only this starter&apos;s files to stackblitz.com (third party). Your work is saved only if you sign in to StackBlitz and fork the project.</p>
      {embedded && (
        <div ref={frameBox} className={`mt-4 overflow-hidden rounded-2xl border border-sand ${frameFocused ? "outline outline-3 outline-offset-2 outline-navy" : ""}`}>
          <iframe ref={frame} name={frameName} title={`StackBlitz editor: ${starter.title}`} className="h-[520px] w-full bg-white" allow="clipboard-read; clipboard-write" />
          <p className="bg-pale px-3 py-2 text-xs text-muted">Editor not loading? Your browser may block third-party storage for stackblitz.com, or not support WebContainers. Use “Open in StackBlitz” or copy the files.</p>
        </div>
      )}
      {showFiles && (
        <div className="mt-4 space-y-3">
          {Object.entries(starter.files).map(([path, content]) => (
            <details key={path} className="rounded-xl border border-sand">
              <summary className="flex cursor-pointer items-center justify-between px-3 py-2 text-sm font-semibold"><code>{path}</code>
                <button type="button" onClick={e => { e.preventDefault(); void copy(path); }} className="inline-flex items-center gap-1 text-xs font-semibold text-terracotta-dark"><Copy size={12} />{copied === path ? "Copied" : "Copy"}</button>
              </summary>
              <pre className="max-h-72 overflow-auto bg-ink p-3 text-xs leading-5 text-white"><code>{content}</code></pre>
            </details>
          ))}
        </div>
      )}
      <ActivityList activity={starter.activity} />
    </article>
  );
}

export function ActivityList({ activity }: { activity: PlaygroundStarter["activity"] }) {
  const items: [string, string][] = [["Try", activity.try], ["Observe", activity.observe], ["Change", activity.change], ["Explain", activity.explain], ["Evidence", activity.evidence]];
  return (
    <ol className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
      {items.map(([label, text], i) => <li key={label} className="rounded-xl bg-pale p-3"><span className="text-xs font-bold uppercase tracking-wide text-terracotta-dark">{i + 1}. {label}</span><p className="mt-1 text-ink">{text}</p></li>)}
    </ol>
  );
}
