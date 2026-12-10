"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import { milestoneKeys } from "@/lib/pbl";
import { EVIDENCE_BUCKET, buildEvidencePath, evidenceMaxBytes, evidencePathPattern, extensionOf, matchesSignature, validateEvidenceMeta } from "@/lib/evidence";

export type EvidenceTarget = { kind: "a"; assignmentId: string } | { kind: "m"; projectId: string; milestoneKey: string };
export type EvidenceFile = { id: string; original_name: string; mime_type: string; size_bytes: number; created_at: string };
type Result<T> = ({ ok: true } & T) | { ok: false; error: string };

const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Confirms the signed-in user may add files to this target; returns ids needed for the path and metadata. */
async function authorise(target: EvidenceTarget) {
  const { supabase, user } = await requireUser();
  if (target.kind === "a") {
    if (!uuid.test(target.assignmentId)) return { error: "Invalid assignment." } as const;
    const { data: sub } = await supabase.from("assignment_submissions").select("id,status").eq("assignment_id", target.assignmentId).eq("student_id", user.id).maybeSingle();
    if (!sub) return { error: "Save a draft before attaching files." } as const;
    if (!["draft", "returned"].includes(sub.status)) return { error: "Files can only be changed while your work is a draft or returned for revision." } as const;
    const { data: asg } = await supabase.from("assignments").select("id,status,allow_files").eq("id", target.assignmentId).maybeSingle();
    if (!asg || asg.status !== "published") return { error: "This assignment is not open for submissions." } as const;
    if (!asg.allow_files) return { error: "This assignment does not accept file uploads." } as const;
    return { supabase, user, parentId: target.assignmentId, submissionId: sub.id as string } as const;
  }
  if (!uuid.test(target.projectId) || !milestoneKeys.includes(target.milestoneKey)) return { error: "Invalid milestone." } as const;
  const { data: project } = await supabase.from("projects").select("id").eq("id", target.projectId).eq("user_id", user.id).maybeSingle();
  if (!project) return { error: "Project not found." } as const;
  return { supabase, user, parentId: target.projectId, submissionId: null } as const;
}

export async function prepareEvidenceUpload(target: EvidenceTarget, file: { name: string; size: number; type: string }): Promise<Result<{ path: string; token: string; mime: string }>> {
  const check = validateEvidenceMeta(file.name, file.size, file.type);
  if (!check.ok) return { ok: false, error: check.error };
  const ctx = await authorise(target);
  if ("error" in ctx) return { ok: false, error: ctx.error ?? "Not allowed." };
  const path = buildEvidencePath(target.kind, ctx.parentId, ctx.user.id, randomUUID(), file.name);
  const { data, error } = await ctx.supabase.storage.from(EVIDENCE_BUCKET).createSignedUploadUrl(path);
  if (error || !data) return { ok: false, error: "Upload could not start. Check that the pbl-evidence bucket exists (migration 0006) and Storage is enabled." };
  return { ok: true, path, token: data.token, mime: check.mime };
}

/** Verifies the uploaded object (size + file signature) and records its metadata. Removes the object if it fails. */
export async function finalizeEvidenceUpload(target: EvidenceTarget, path: string, originalName: string): Promise<Result<{ file: EvidenceFile }>> {
  const ctx = await authorise(target);
  if ("error" in ctx) return { ok: false, error: ctx.error ?? "Not allowed." };
  const expectedPrefix = `${target.kind}/${ctx.parentId}/${ctx.user.id}/`;
  if (!evidencePathPattern.test(path) || !path.startsWith(expectedPrefix)) return { ok: false, error: "Invalid upload path." };
  const bucket = ctx.supabase.storage.from(EVIDENCE_BUCKET);
  const reject = async (message: string) => { await bucket.remove([path]); return { ok: false as const, error: message }; };
  const { data: blob, error } = await bucket.download(path);
  if (error || !blob) return { ok: false, error: "The upload did not complete. Please retry." };
  const ext = extensionOf(originalName);
  const meta = validateEvidenceMeta(originalName, blob.size, (blob.type || "").split(";")[0].trim());
  if (!meta.ok) return reject(meta.error);
  const head = new Uint8Array(await blob.slice(0, 4096).arrayBuffer());
  if (!matchesSignature(ext, head)) return reject("The file's contents do not match its type, so it was removed.");
  if (blob.size > evidenceMaxBytes()) return reject("The file is larger than the allowed limit.");
  const row = {
    owner_id: ctx.user.id, storage_path: path, original_name: originalName.slice(0, 255), mime_type: meta.mime, size_bytes: blob.size,
    submission_id: ctx.submissionId, project_id: target.kind === "m" ? target.projectId : null, milestone_key: target.kind === "m" ? target.milestoneKey : null,
  };
  const { data: inserted, error: insertError } = await ctx.supabase.from("evidence_files").insert(row).select("id,original_name,mime_type,size_bytes,created_at").single();
  if (insertError || !inserted) return reject("Could not save the file record.");
  revalidatePath(target.kind === "a" ? `/assignments/${target.assignmentId}` : `/projects/${target.projectId}/workspace`);
  return { ok: true, file: inserted as EvidenceFile };
}

export async function deleteEvidence(fileId: string): Promise<Result<object>> {
  if (!uuid.test(fileId)) return { ok: false, error: "Invalid file." };
  const { supabase, user } = await requireUser();
  const { data: file } = await supabase.from("evidence_files").select("id,storage_path,owner_id").eq("id", fileId).eq("owner_id", user.id).maybeSingle();
  if (!file) return { ok: false, error: "File not found." };
  const { error: rowError } = await supabase.from("evidence_files").delete().eq("id", fileId).eq("owner_id", user.id);
  if (rowError) return { ok: false, error: "This file can no longer be removed (work already submitted)." };
  await supabase.storage.from(EVIDENCE_BUCKET).remove([file.storage_path]);
  return { ok: true };
}
