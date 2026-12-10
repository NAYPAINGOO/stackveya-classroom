"use client";

import { useRef, useState } from "react";
import { Database, Play, RotateCcw } from "lucide-react";
import { MAX_ROWS_SHOWN, SAMPLE_SCHEMA, sqlExercises, validateSandboxSql } from "@/lib/sql-sandbox";

type Result = { rows: Record<string, unknown>[]; fields?: { name: string }[]; affectedRows?: number };
type PGliteInstance = { exec(sql: string): Promise<Result[]>; close(): Promise<void> };

/**
 * Creates a fresh in-memory PGlite database. The package is code-split (dynamic import), so its
 * WebAssembly (~3 MB) downloads from StackVeya's own origin only when the learner presses Start.
 * Runs only in the browser: this component is a client component and is never executed on the server.
 */
async function createDatabase(): Promise<PGliteInstance> {
  const { PGlite } = await import("@electric-sql/pglite");
  return (await PGlite.create()) as unknown as PGliteInstance; // no dataDir => in memory, private to this tab
}

export function SqlSandbox() {
  const db = useRef<PGliteInstance | null>(null);
  const [status, setStatus] = useState<"idle" | "loading" | "ready" | "failed">("idle");
  const [loadError, setLoadError] = useState<string | null>(null);
  const [sql, setSql] = useState("SELECT * FROM students ORDER BY id;");
  const [result, setResult] = useState<Result | null>(null);
  const [message, setMessage] = useState<{ kind: "ok" | "error" | "info"; text: string } | null>(null);
  const [exercise, setExercise] = useState<string>("");
  const [running, setRunning] = useState(false);

  async function start() {
    setStatus("loading"); setLoadError(null); setMessage(null); setResult(null);
    try {
      await db.current?.close().catch(() => undefined);
      const instance = await createDatabase();
      await instance.exec(SAMPLE_SCHEMA);
      db.current = instance;
      setStatus("ready");
      setMessage({ kind: "info", text: "Sandbox ready with sample tables students, courses and enrollments." });
    } catch (error) {
      db.current = null;
      setStatus("failed");
      setLoadError(error instanceof Error ? error.message : String(error));
    }
  }

  async function run() {
    const problem = validateSandboxSql(sql);
    if (problem) { setMessage({ kind: "error", text: problem }); return; }
    if (!db.current) return;
    setRunning(true); setMessage(null);
    try {
      const results = await db.current.exec(sql);
      const last = results.at(-1) ?? { rows: [] };
      setResult(last);
      const chosen = sqlExercises.find(e => e.id === exercise);
      if (chosen) {
        const feedback = chosen.check(last.rows ?? []);
        setMessage(feedback ? { kind: "error", text: `Not yet: ${feedback}` } : { kind: "ok", text: `Correct — ${chosen.title} solved.` });
      } else {
        setMessage({ kind: "ok", text: `${results.length} statement(s) ran.${last.affectedRows ? ` ${last.affectedRows} row(s) affected.` : ""}` });
      }
    } catch (error) {
      setResult(null);
      setMessage({ kind: "error", text: error instanceof Error ? error.message : String(error) });
    } finally { setRunning(false); }
  }

  const columns = result?.fields?.map(f => f.name) ?? (result?.rows?.[0] ? Object.keys(result.rows[0]) : []);
  const rows = result?.rows?.slice(0, MAX_ROWS_SHOWN) ?? [];

  return (
    <div className="sv-card p-5" data-testid="sql-sandbox">
      <div className="rounded-2xl bg-pale p-4 text-sm text-ink">
        <p><strong>Practice database only.</strong> This is PostgreSQL running inside your browser tab (PGlite, served by StackVeya). It is <strong>not</strong> your Supabase project, is never connected to it, and is cleared when you reset or reload. Nothing you type is sent to StackVeya.</p>
      </div>
      {status === "idle" || status === "failed" ? (
        <div className="mt-4">
          <button type="button" onClick={start} className="primary-btn !py-2.5 text-sm"><Database size={15} />Start SQL sandbox</button>
          <p className="mt-2 text-xs text-muted">Downloads roughly 3–4 MB from StackVeya the first time. Each tab gets its own private database; it is deleted when you reset, reload or close the tab.</p>
          {status === "failed" && <p role="alert" className="mt-3 rounded-xl bg-rose-50 p-3 text-sm text-rose-800">The sandbox could not start ({loadError}). Your browser may lack WebAssembly support, or the download was interrupted — reload and try again. You can still practise with a local PostgreSQL install or the SQL editor in your own Supabase project.</p>}
        </div>
      ) : status === "loading" ? <p role="status" className="mt-4 text-sm">Starting PostgreSQL in your browser…</p> : (
        <div className="mt-4 space-y-3">
          <div className="flex flex-wrap items-end gap-2">
            <label className="text-sm font-semibold">Exercise
              <select value={exercise} onChange={e => { const id = e.target.value; setExercise(id); const ex = sqlExercises.find(x => x.id === id); if (ex) setSql(ex.starter); setMessage(null); setResult(null); }} className="input-field mt-1 block text-sm">
                <option value="">Free practice</option>
                {sqlExercises.map(e => <option key={e.id} value={e.id}>{e.title}</option>)}
              </select>
            </label>
            <button type="button" onClick={start} className="btn-tertiary !py-2 text-sm"><RotateCcw size={14} />Reset sample data</button>
          </div>
          {exercise && (() => { const ex = sqlExercises.find(x => x.id === exercise)!; return <div className="rounded-xl border border-sand p-3 text-sm"><p className="font-semibold text-navy">{ex.task}</p><details className="mt-1"><summary className="cursor-pointer text-xs font-semibold text-terracotta-dark">Hint</summary><p className="mt-1 text-xs">{ex.hint}</p></details></div>; })()}
          <label htmlFor="sql-input" className="sr-only">SQL</label>
          <textarea id="sql-input" value={sql} onChange={e => setSql(e.target.value)} rows={7} spellCheck={false} maxLength={5000} className="input-field w-full font-mono text-sm" />
          <button type="button" onClick={run} disabled={running} className="primary-btn !py-2 text-sm"><Play size={15} />{running ? "Running…" : "Run SQL"}</button>
          {message && <p role={message.kind === "error" ? "alert" : "status"} className={`rounded-xl p-3 text-sm ${message.kind === "error" ? "bg-rose-50 text-rose-800" : message.kind === "ok" ? "bg-teal-50 text-teal-900" : "bg-pale text-ink"}`}>{message.text}</p>}
          {columns.length > 0 && (
            <div className="overflow-auto rounded-xl border border-sand">
              <table className="w-full text-left text-sm">
                <thead className="bg-pale"><tr>{columns.map(c => <th key={c} scope="col" className="px-3 py-2 font-semibold">{c}</th>)}</tr></thead>
                <tbody>{rows.map((r, i) => <tr key={i} className="border-t border-sand">{columns.map(c => <td key={c} className="px-3 py-1.5">{r[c] === null ? <span className="text-muted">NULL</span> : String(r[c])}</td>)}</tr>)}</tbody>
              </table>
              {(result?.rows?.length ?? 0) > MAX_ROWS_SHOWN && <p className="px-3 py-2 text-xs text-muted">Showing the first {MAX_ROWS_SHOWN} rows.</p>}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
