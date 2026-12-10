"use client";

import { useActionState } from "react";
import { saveDeploymentRecord } from "@/app/projects/[id]/launch/actions";

export function DeploymentForm({ projectId, editable }: { projectId: string; editable: boolean }) {
  const [state, action, pending] = useActionState(saveDeploymentRecord, {});
  return <form action={action} className="space-y-4 rounded-3xl border border-teal-200 bg-teal-50 p-6">
    <input type="hidden" name="project_id" value={projectId}/>
    <h2 className="text-xl font-bold text-slate-900">Record your published website</h2><p className="text-sm leading-6 text-slate-600">Only add a URL after publishing it yourself. StackVeya records your link; it does not deploy or automatically verify the website.</p>
    <div><label className="block text-sm font-semibold" htmlFor="provider">Hosting platform</label><select id="provider" name="provider" disabled={!editable} className="input-field mt-1 w-full" defaultValue="netlify"><option value="netlify">Netlify</option><option value="github_pages">GitHub Pages</option><option value="vercel">Vercel</option><option value="other">Other static host</option></select></div>
    <div><label className="block text-sm font-semibold" htmlFor="deployed_url">Public HTTPS website URL</label><input id="deployed_url" name="deployed_url" type="url" required maxLength={2048} placeholder="https://your-site.netlify.app" disabled={!editable} className="input-field mt-1 w-full"/></div>
    {state.error && <p role="alert" className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{state.error}</p>}
    <button disabled={pending || !editable} className="primary-btn disabled:opacity-50">{pending ? "Saving…" : "Save published URL"}</button>
  </form>;
}
