"use client";

import dynamic from "next/dynamic";
import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { html } from "@codemirror/lang-html";
import { css } from "@codemirror/lang-css";
import { saveWebsiteFile, restoreWebsiteFile, explainWebsiteFile, type ExplainResult } from "@/app/projects/[id]/lab/actions";
import { makeIsolatedPreview, type SavedFile } from "@/lib/website";

const Editor = dynamic(() => import("@uiw/react-codemirror"), { ssr: false });
type FileVersion = { site_file_id: string; version: number; created_at: string; source: string };
type Path = "index.html" | "styles.css";

export function CodeLab({ projectId, files, versions }: { projectId: string; files: SavedFile[]; versions: FileVersion[] }) {
  const router = useRouter();
  const [selected, setSelected] = useState<Path>("index.html");
  const [drafts, setDrafts] = useState<Record<Path,string>>({
    "index.html": files.find(f => f.path === "index.html")?.current_content ?? "",
    "styles.css": files.find(f => f.path === "styles.css")?.current_content ?? "",
  });
  const [notice, setNotice] = useState("");
  const [explanation, setExplanation] = useState<ExplainResult | null>(null);
  const [viewport, setViewport] = useState<"desktop" | "tablet" | "mobile">("desktop");
  const [pending, startTransition] = useTransition();
  const language = useMemo(() => selected === "index.html" ? [html()] : [css()], [selected]);
  const preview = useMemo(() => {
    try { return { src: makeIsolatedPreview(drafts["index.html"], drafts["styles.css"]), error: "" }; }
    catch (error) { return { src: "", error: error instanceof Error ? error.message : "Preview failed validation." }; }
  }, [drafts]);
  const currentFile = files.find(f => f.path === selected);
  const currentHistory = versions.filter(v => v.site_file_id === currentFile?.id).sort((a,b) => b.version - a.version).slice(0, 12);

  function save() {
    setNotice("");
    startTransition(async () => {
      const outcome = await saveWebsiteFile(projectId, selected, drafts[selected]);
      if (outcome.error) { setNotice(`Error: ${outcome.error}`); return; }
      if (outcome.saved !== undefined) setDrafts(prev => ({ ...prev, [selected]: outcome.saved! }));
      setNotice(`${outcome.note ?? "File saved."} Version ${outcome.version ?? "new"}.`);
      router.refresh();
    });
  }
  function restore(version: number) {
    if (!window.confirm(`Restore ${selected} version ${version}? Your current saved file will remain in revision history.`)) return;
    setNotice("");
    startTransition(async () => {
      const outcome = await restoreWebsiteFile(projectId, selected, version);
      if (outcome.error) { setNotice(`Error: ${outcome.error}`); return; }
      if (outcome.saved !== undefined) setDrafts(prev => ({ ...prev, [selected]: outcome.saved! }));
      setNotice(`Version ${version} restored as a new revision.`);
      router.refresh();
    });
  }
  function explain() {
    setExplanation(null);
    startTransition(async () => setExplanation(await explainWebsiteFile(projectId, selected)));
  }
  const widths = { desktop: "100%", tablet: "768px", mobile: "390px" };
  return <div className="space-y-6"><section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm"><div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4"><div><p className="text-xs font-bold uppercase tracking-widest text-indigo-700">Beginner Frontend Practice — HTML/CSS</p><h2 className="mt-1 text-xl font-bold">Edit your practice website files</h2></div><a href={`/api/projects/${projectId}/export`} className="primary-btn text-sm">↓ Download working ZIP</a></div>
      <div className="grid min-h-[540px] xl:grid-cols-[160px_minmax(0,1fr)]"><aside className="border-b border-slate-100 bg-slate-50 p-4 xl:border-b-0 xl:border-r"><h3 className="mb-4 text-xs font-bold uppercase tracking-widest text-slate-500">Files</h3>{(["index.html","styles.css"] as const).map(path => <button key={path} onClick={() => {setSelected(path);setExplanation(null);setNotice("");}} className={`mb-2 block w-full rounded-lg p-2 text-left font-mono text-xs ${selected===path ? "bg-indigo-100 font-bold text-indigo-800" : "text-slate-700 hover:bg-slate-100"}`}>{path}</button>)}<div className="mt-5 border-t border-slate-200 pt-4 text-xs leading-5 text-slate-500">HTML describes page structure. CSS controls its appearance. No JavaScript is run in the preview.</div></aside>
        <div className="min-w-0"><div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-4 py-3"><span className="font-mono text-sm font-bold">{selected}</span><div className="flex flex-wrap gap-2"><button onClick={explain} disabled={pending} className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold hover:bg-slate-50">Explain saved code</button><button onClick={save} disabled={pending} className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50">{pending ? "Working…" : "Save revision"}</button></div></div>
          <Editor value={drafts[selected]} extensions={language} onChange={value => setDrafts(prev => ({...prev,[selected]:value}))} height="470px" theme="light" basicSetup={{ lineNumbers:true, foldGutter:true, highlightActiveLine:true, autocompletion:true }}/>
        </div></div></section>
      {notice && <p role={notice.startsWith("Error") ? "alert" : "status"} className={`rounded-xl p-4 text-sm ${notice.startsWith("Error") ? "bg-rose-50 text-rose-800" : "bg-emerald-50 text-emerald-800"}`}>{notice}</p>}
      <div className="grid gap-6 2xl:grid-cols-[minmax(0,1fr)_280px]">
        <section className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-7"><div className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-widest text-indigo-700">Step 3 · Preview</p><h2 className="mt-1 text-xl font-bold">Safe responsive preview</h2></div><div className="flex flex-wrap gap-1 rounded-xl bg-slate-100 p-1">{(["desktop","tablet","mobile"] as const).map(size => <button key={size} onClick={() => setViewport(size)} className={`rounded-lg px-3 py-2 text-xs font-semibold capitalize ${viewport===size ? "bg-white text-indigo-700 shadow-sm" : "text-slate-600"}`}>{size}</button>)}</div></div><p className="mt-3 text-xs leading-5 text-slate-500">Live local edits are previewed without executing scripts, forms or external requests. This iframe has no script or same-origin permissions.</p>
          {preview.error ? <p role="alert" className="mt-4 rounded-xl bg-rose-50 p-4 text-sm text-rose-700">{preview.error}</p> : <div className="mt-5 overflow-auto rounded-2xl border border-slate-200 bg-slate-100 p-3"><iframe key={viewport} title="Isolated website preview" sandbox="" referrerPolicy="no-referrer" srcDoc={preview.src} className="mx-auto block h-[500px] rounded-lg bg-white" style={{ width: widths[viewport], maxWidth: "100%", border: 0 }}/></div>}
        </section><aside className="space-y-5"><section className="rounded-3xl border border-slate-200 bg-white p-5"><h2 className="font-bold">File history</h2>{currentHistory.length ? <ul className="mt-4 space-y-2">{currentHistory.map(row => <li key={row.version} className="flex items-center justify-between gap-2 border-b border-slate-100 py-2 text-xs"><span>v{row.version} · {row.source}</span><button onClick={() => restore(row.version)} disabled={pending} className="font-semibold text-indigo-700 disabled:opacity-50">Restore</button></li>)}</ul> : <p className="mt-3 text-sm text-slate-500">No saved history.</p>}</section>
          <section className="rounded-3xl bg-[#213147] p-5 text-white"><h2 className="font-bold">Understand the code</h2>{explanation ? explanation.error ? <p className="mt-3 text-sm text-rose-200">{explanation.error}</p> : <><p className="mt-2 text-xs text-indigo-300">{explanation.source === "ai" ? "AI explanation" : "Rule-based explanation"}</p><p className="mt-3 text-sm leading-6 text-slate-200">{explanation.explanation}</p><h3 className="mt-4 text-sm font-semibold">Key concepts</h3><ul className="mt-2 list-inside list-disc space-y-1 text-xs text-slate-300">{explanation.concepts?.map(x => <li key={x}>{x}</li>)}</ul><h3 className="mt-4 text-sm font-semibold">Try next</h3><ul className="mt-2 list-inside list-disc space-y-1 text-xs text-slate-300">{explanation.next_steps?.map(x => <li key={x}>{x}</li>)}</ul></> : <p className="mt-3 text-sm leading-6 text-slate-300">Click “Explain saved code” for an educational explanation of the file you saved.</p>}</section>
        </aside></div>
    </div>;
}
