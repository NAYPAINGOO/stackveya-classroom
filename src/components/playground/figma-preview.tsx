"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { useFrameFocus } from "@/lib/use-frame-focus";
import Link from "next/link";
import { Copy, ExternalLink, Eye, Save } from "lucide-react";
import { parseFigmaUrl, type FigmaLink } from "@/lib/figma";
import { isAllowedFrameUrl } from "@/content/tool-integrations";
import { pblMilestones } from "@/content/practices";
import { saveFigmaEvidence, type SaveEvidenceState } from "@/app/playground/actions";

type ProjectsResponse = { signedIn: boolean; configured?: boolean; projects: { id: string; name: string }[]; error?: string };
const DEFAULT_MILESTONE = "wireframes";
const kindLabel = { design: "design file (view-only)", proto: "interactive prototype", board: "FigJam board (view-only)" } as const;
const kindArticle = { design: "a", proto: "an", board: "a" } as const;

export function FigmaPreview() {
  const [value, setValue] = useState("");
  const [link, setLink] = useState<FigmaLink | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [context, setContext] = useState<{ project: string; milestone: string }>({ project: "", milestone: DEFAULT_MILESTONE });
  const frameBox = useRef<HTMLDivElement>(null);
  const frameFocused = useFrameFocus(frameBox);

  // Context from the PBL Workspace link (/playground?project=<id>&milestone=<key>#figma). Read on the client so the page stays static.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const project = params.get("project") ?? "";
    const milestone = params.get("milestone") ?? "";
    setContext({
      project: /^[a-f\d-]{36}$/i.test(project) ? project : "",
      milestone: pblMilestones.some(m => m.key === milestone) ? milestone : DEFAULT_MILESTONE,
    });
  }, []);

  function preview(event: React.FormEvent) {
    event.preventDefault();
    const result = parseFigmaUrl(value);
    if (!result.ok || !isAllowedFrameUrl(result.link.embedUrl)) { setLink(null); setError(result.ok ? "This link cannot be embedded." : result.error); return; }
    setError(null); setCopied(false); setLink(result.link);
  }

  return (
    <div className="sv-card p-5">
      <form onSubmit={preview} className="flex flex-col gap-2 sm:flex-row sm:items-end">
        <label className="flex-1 text-sm font-semibold">Figma file, prototype or FigJam link
          <input value={value} onChange={e => setValue(e.target.value)} inputMode="url" placeholder="https://www.figma.com/design/…" className="input-field mt-1 w-full text-sm" aria-describedby="figma-help" />
        </label>
        <button className="primary-btn !py-2.5 text-sm"><Eye size={15} aria-hidden="true" />Preview</button>
      </form>
      <p id="figma-help" className="mt-2 text-xs text-muted">Only figma.com links are accepted. In Figma, use Share → set “Anyone with the link can view”. The preview loads from embed.figma.com when you press Preview. Design files and FigJam boards are view-only here; prototypes can be clicked through.</p>
      {error && <p role="alert" className="mt-3 rounded-xl bg-rose-50 p-3 text-sm text-rose-800">{error}</p>}
      {link && (
        <div className="mt-4">
          <p className="mb-2 text-xs font-bold uppercase tracking-wide text-muted">Previewing {kindArticle[link.kind]} {kindLabel[link.kind]}</p>
          <div ref={frameBox} className={`overflow-hidden rounded-2xl border border-sand ${frameFocused ? "outline outline-3 outline-offset-2 outline-navy" : ""}`}>
            <iframe key={link.embedUrl} src={link.embedUrl} title={`Figma ${kindLabel[link.kind]}`} className="h-[360px] w-full bg-white sm:h-[480px]" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />
          </div>
          <p className="mt-2 text-xs text-muted">Blank or “file not found”? The file is private or the link is wrong — check its share setting in Figma, or use Open in Figma.</p>
          <div className="mt-3 flex flex-wrap gap-3 text-sm">
            <a href={link.fileUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-semibold text-terracotta-dark underline">Open in Figma<ExternalLink size={13} aria-hidden="true" /><span className="sr-only">(opens in a new tab)</span></a>
            <button type="button" onClick={async () => { try { await navigator.clipboard.writeText(link.fileUrl); setCopied(true); } catch { setCopied(false); } }} className="inline-flex items-center gap-1 font-semibold text-terracotta-dark"><Copy size={13} aria-hidden="true" />{copied ? "Link copied" : "Copy link"}</button>
          </div>
          <SaveAsEvidence key={link.fileUrl} link={link} defaultProject={context.project} defaultMilestone={context.milestone} />
        </div>
      )}
    </div>
  );
}

function SaveAsEvidence({ link, defaultProject, defaultMilestone }: { link: FigmaLink; defaultProject: string; defaultMilestone: string }) {
  const [projects, setProjects] = useState<ProjectsResponse | null>(null);
  const [state, action, pending] = useActionState<SaveEvidenceState, FormData>(saveFigmaEvidence, {});

  useEffect(() => {
    let cancelled = false;
    fetch("/api/my-projects", { cache: "no-store" })
      .then(r => r.json() as Promise<ProjectsResponse>)
      .then(data => { if (!cancelled) setProjects(data); })
      .catch(() => { if (!cancelled) setProjects({ signedIn: false, projects: [], error: "Could not check your sign-in." }); });
    return () => { cancelled = true; };
  }, []);

  return (
    <section aria-labelledby="save-evidence-heading" className="mt-5 rounded-2xl border border-sand bg-pale p-4">
      <h3 id="save-evidence-heading" className="font-bold text-navy">Save as PBL Evidence</h3>
      {!projects ? <p role="status" className="mt-2 text-sm text-muted">Checking your projects…</p>
        : !projects.signedIn ? (
          <p className="mt-2 text-sm">
            <Link href="/sign-in" className="font-semibold text-terracotta-dark underline">Sign in</Link> to save this link to a project milestone.{projects.configured === false ? " (Saving is not available on this deployment.)" : ""}
          </p>
        ) : projects.projects.length === 0 ? (
          <p className="mt-2 text-sm">{projects.error ?? "You have no projects yet."} <Link href="/projects/new" className="font-semibold text-terracotta-dark underline">Create a project</Link> first.</p>
        ) : (
          <form action={action} className="mt-3 grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
            <input type="hidden" name="figma_url" value={link.fileUrl} />
            <div><label htmlFor="evidence-project" className="text-sm font-semibold">Project</label>
              <select id="evidence-project" name="project_id" defaultValue={projects.projects.some(p => p.id === defaultProject) ? defaultProject : projects.projects[0].id} className="input-field mt-1 w-full text-sm">
                {projects.projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select></div>
            <div><label htmlFor="evidence-milestone" className="text-sm font-semibold">Milestone</label>
              <select id="evidence-milestone" name="milestone_key" defaultValue={defaultMilestone} className="input-field mt-1 w-full text-sm">
                {pblMilestones.map((m, i) => <option key={m.key} value={m.key}>{i + 1}. {m.title}</option>)}
              </select></div>
            <button disabled={pending || state.ok} className="primary-btn !py-2.5 text-sm"><Save size={15} aria-hidden="true" />{pending ? "Saving…" : state.ok ? "Saved" : "Save link"}</button>
          </form>
        )}
      <p className="mt-2 text-xs text-muted">Saves only the Figma link ({link.fileUrl.replace("https://", "")}), its type and the time — not the file itself. Your lecturer can open it if the file is shared.</p>
      {state.error && <p role="alert" className="mt-2 rounded-xl bg-rose-50 p-3 text-sm text-rose-800">{state.error}</p>}
      {state.ok && <p role="status" className="mt-2 rounded-xl bg-teal-50 p-3 text-sm text-teal-900">{state.message} {state.workspaceUrl && <Link href={state.workspaceUrl} className="font-semibold underline">View it in the milestone</Link>}</p>}
    </section>
  );
}
