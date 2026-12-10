"use client";

import { useRef, useState } from "react";
import { CheckCircle2, FileText, Loader2, RotateCcw, Trash2, Upload } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { deleteEvidence, finalizeEvidenceUpload, prepareEvidenceUpload, type EvidenceFile, type EvidenceTarget } from "@/app/evidence/actions";
import { EVIDENCE_BUCKET, evidenceAccept, evidenceMaxBytes, formatBytes, validateEvidenceMeta } from "@/lib/evidence";

type Step = { phase: "idle" } | { phase: "checking" | "uploading" | "verifying"; name: string } | { phase: "error"; name: string; message: string } | { phase: "done"; name: string };

const phaseLabel = { checking: "Checking file…", uploading: "Uploading securely…", verifying: "Verifying file contents…" } as const;

export function EvidenceUploader({ target, initialFiles, editable, label = "Evidence files" }: { target: EvidenceTarget; initialFiles: EvidenceFile[]; editable: boolean; label?: string }) {
  const [files, setFiles] = useState(initialFiles);
  const [step, setStep] = useState<Step>({ phase: "idle" });
  const [last, setLast] = useState<File | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const limit = evidenceMaxBytes();
  const busy = step.phase === "checking" || step.phase === "uploading" || step.phase === "verifying";

  async function upload(file: File) {
    setLast(file);
    setStep({ phase: "checking", name: file.name });
    const local = validateEvidenceMeta(file.name, file.size, file.type, limit);
    if (!local.ok) return setStep({ phase: "error", name: file.name, message: local.error });
    const prep = await prepareEvidenceUpload(target, { name: file.name, size: file.size, type: file.type });
    if (!prep.ok) return setStep({ phase: "error", name: file.name, message: prep.error });
    setStep({ phase: "uploading", name: file.name });
    try {
      const { error } = await createClient().storage.from(EVIDENCE_BUCKET).uploadToSignedUrl(prep.path, prep.token, file, { contentType: prep.mime });
      if (error) throw error;
    } catch {
      return setStep({ phase: "error", name: file.name, message: "Upload failed. Check your connection and retry." });
    }
    setStep({ phase: "verifying", name: file.name });
    const done = await finalizeEvidenceUpload(target, prep.path, file.name);
    if (!done.ok) return setStep({ phase: "error", name: file.name, message: done.error });
    setFiles(f => [done.file, ...f]);
    setStep({ phase: "done", name: file.name });
    if (input.current) input.current.value = "";
  }

  async function remove(id: string) {
    const result = await deleteEvidence(id);
    if (result.ok) setFiles(f => f.filter(x => x.id !== id));
    else setStep({ phase: "error", name: "", message: result.error });
  }

  return (
    <div className="space-y-3">
      <p className="text-sm font-semibold">{label}</p>
      {files.length > 0 ? (
        <ul className="space-y-2">{files.map(f => (
          <li key={f.id} className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm">
            <a href={`/api/evidence/${f.id}`} className="flex min-w-0 items-center gap-2 text-indigo-700 underline"><FileText size={16} className="shrink-0" /><span className="truncate">{f.original_name}</span></a>
            <span className="flex shrink-0 items-center gap-3 text-xs text-slate-500">{formatBytes(f.size_bytes)}
              {editable && <button type="button" onClick={() => remove(f.id)} aria-label={`Remove ${f.original_name}`} className="text-rose-700 hover:underline"><Trash2 size={15} /></button>}</span>
          </li>
        ))}</ul>
      ) : <p className="text-sm text-slate-500">No files attached.</p>}
      {editable && (
        <div className="rounded-2xl border border-dashed border-slate-300 p-4">
          <label className="flex cursor-pointer flex-wrap items-center gap-3 text-sm">
            <span className="inline-flex items-center gap-2 rounded-full bg-navy px-4 py-2 font-semibold text-white"><Upload size={15} />Choose a file</span>
            <span className="text-slate-600">PDF, Word, Excel, PowerPoint, PNG, JPG, ZIP or text · max {formatBytes(limit)} · private to you{target.kind === "a" ? " and your lecturer once submitted" : " and your class lecturer"}</span>
            <input ref={input} type="file" accept={evidenceAccept} className="sr-only" disabled={busy} onChange={e => { const f = e.target.files?.[0]; if (f) void upload(f); }} />
          </label>
          <div aria-live="polite" className="mt-3 text-sm">
            {busy && "name" in step && <p className="flex items-center gap-2 text-slate-700"><Loader2 size={15} className="animate-spin" />{phaseLabel[step.phase as keyof typeof phaseLabel]} <span className="truncate text-slate-500">{step.name}</span></p>}
            {step.phase === "done" && <p className="flex items-center gap-2 text-teal-800"><CheckCircle2 size={15} />Uploaded {step.name}</p>}
            {step.phase === "error" && <p role="alert" className="flex flex-wrap items-center gap-2 text-rose-800">{step.message}{last && step.name && <button type="button" onClick={() => void upload(last)} className="inline-flex items-center gap-1 font-semibold underline"><RotateCcw size={13} />Retry</button>}</p>}
          </div>
          <p className="mt-2 text-xs text-slate-500">To replace a file, remove it and upload the new version. Files are checked for type and size on the server.</p>
        </div>
      )}
    </div>
  );
}
