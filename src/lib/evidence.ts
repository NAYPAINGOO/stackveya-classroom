/**
 * Evidence file rules shared by the uploader (client) and server actions.
 * The server re-validates everything; the client checks are only for fast feedback.
 */
export const EVIDENCE_BUCKET = "pbl-evidence";
/** Hard cap enforced by the bucket (migration 0006). */
export const EVIDENCE_HARD_LIMIT_BYTES = 25 * 1024 * 1024;

/** Configurable with NEXT_PUBLIC_EVIDENCE_MAX_MB (1–25, default 10). Public because the limit is shown before upload. */
export function evidenceMaxBytes(env: string | undefined = process.env.NEXT_PUBLIC_EVIDENCE_MAX_MB): number {
  const mb = Number(env);
  const value = Number.isFinite(mb) && mb >= 1 ? Math.min(mb, 25) : 10;
  return Math.floor(value * 1024 * 1024);
}

export const allowedEvidence: Record<string, { mimes: string[]; label: string; signature: "pdf" | "png" | "jpg" | "zip" | "text" }> = {
  pdf: { mimes: ["application/pdf"], label: "PDF", signature: "pdf" },
  png: { mimes: ["image/png"], label: "PNG", signature: "png" },
  jpg: { mimes: ["image/jpeg"], label: "JPG", signature: "jpg" },
  jpeg: { mimes: ["image/jpeg"], label: "JPEG", signature: "jpg" },
  docx: { mimes: ["application/vnd.openxmlformats-officedocument.wordprocessingml.document"], label: "Word", signature: "zip" },
  xlsx: { mimes: ["application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"], label: "Excel", signature: "zip" },
  pptx: { mimes: ["application/vnd.openxmlformats-officedocument.presentationml.presentation"], label: "PowerPoint", signature: "zip" },
  zip: { mimes: ["application/zip", "application/x-zip-compressed"], label: "ZIP", signature: "zip" },
  txt: { mimes: ["text/plain"], label: "Text", signature: "text" },
  md: { mimes: ["text/markdown", "text/plain"], label: "Markdown", signature: "text" },
  csv: { mimes: ["text/csv", "text/plain"], label: "CSV", signature: "text" },
};
export const evidenceAccept = Object.keys(allowedEvidence).map(e => `.${e}`).join(",");

export function extensionOf(name: string): string {
  const match = /\.([A-Za-z0-9]{1,8})$/.exec(name.trim());
  return match ? match[1].toLowerCase() : "";
}

/** Safe storage file name: ASCII letters, digits, dot, dash, underscore; no leading dot; max 120 chars. */
export function safeFileName(name: string): string {
  const ext = extensionOf(name);
  const base = name.replace(/\.[^.]*$/, "").normalize("NFKD").replace(/[^A-Za-z0-9_-]+/g, "-").replace(/-+/g, "-").replace(/^[-_.]+|[-_.]+$/g, "").slice(0, 100) || "file";
  return ext ? `${base}.${ext}` : base;
}

/** Browsers send an empty or generic type for some files (e.g. .md); fall back to the extension's first MIME type. */
export function resolveMime(name: string, browserType: string): string | null {
  const rule = allowedEvidence[extensionOf(name)];
  if (!rule) return null;
  if (browserType && rule.mimes.includes(browserType)) return browserType;
  if (!browserType || browserType === "application/octet-stream") return rule.mimes[0];
  return null;
}

export type EvidenceCheck = { ok: true; mime: string; ext: string } | { ok: false; error: string };

export function validateEvidenceMeta(name: string, size: number, browserType: string, maxBytes = evidenceMaxBytes()): EvidenceCheck {
  const ext = extensionOf(name);
  if (!name || name.length > 255) return { ok: false, error: "File name is missing or too long." };
  if (!allowedEvidence[ext]) return { ok: false, error: `.${ext || "?"} files are not accepted. Use PDF, Word, Excel, PowerPoint, PNG, JPG, ZIP or text files.` };
  if (!Number.isFinite(size) || size <= 0) return { ok: false, error: "The file is empty." };
  if (size > maxBytes) return { ok: false, error: `The file is ${(size / 1048576).toFixed(1)} MB. The limit is ${(maxBytes / 1048576).toFixed(0)} MB.` };
  const mime = resolveMime(name, browserType);
  if (!mime) return { ok: false, error: "The file type does not match its extension." };
  return { ok: true, mime, ext };
}

/** Checks the first bytes match the claimed type (server-side, after upload). */
export function matchesSignature(ext: string, bytes: Uint8Array): boolean {
  const rule = allowedEvidence[ext];
  if (!rule || bytes.length === 0) return false;
  const starts = (...sig: number[]) => sig.every((b, i) => bytes[i] === b);
  switch (rule.signature) {
    case "pdf": return starts(0x25, 0x50, 0x44, 0x46);
    case "png": return starts(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a);
    case "jpg": return starts(0xff, 0xd8, 0xff);
    case "zip": return starts(0x50, 0x4b, 0x03, 0x04);
    case "text": return !bytes.slice(0, 4096).includes(0);
  }
}

const UUID = "[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}";
export const evidencePathPattern = new RegExp(`^(a|m)/${UUID}/${UUID}/${UUID}/[A-Za-z0-9._-]{1,120}$`);

export function buildEvidencePath(kind: "a" | "m", parentId: string, ownerId: string, fileId: string, name: string): string {
  const path = `${kind}/${parentId}/${ownerId}/${fileId}/${safeFileName(name)}`;
  if (!evidencePathPattern.test(path)) throw new Error("Invalid evidence path");
  return path;
}

export function formatBytes(n: number) {
  return n < 1024 ? `${n} B` : n < 1048576 ? `${(n / 1024).toFixed(0)} KB` : `${(n / 1048576).toFixed(1)} MB`;
}
