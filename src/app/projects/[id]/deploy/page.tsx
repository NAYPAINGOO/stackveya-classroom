import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { WorkspaceShell } from "@/components/workspace-shell";
import { LaunchChecklist } from "@/components/launch-checklist";
import { DeploymentForm } from "@/components/deployment-form";
import { DEPLOY_CHECKLIST } from "@/lib/deployment";

const hosts = [
  { title: "Netlify Drop", tag: "Beginner-friendly", steps: ["Download and unzip your StackVeya website.", "Open Netlify Drop and drag the extracted folder containing index.html and styles.css.", "Open the URL Netlify gives you and test every page element."], href: "https://docs.netlify.com/start/quickstarts/netlify-drop-quickstart/", action: "Official Netlify guide" },
  { title: "GitHub Pages", tag: "Portfolio-friendly", steps: ["Create a separate repository for the exported website files.", "Upload index.html and styles.css to the repository root.", "In repository Settings → Pages, select the branch and root folder as publishing source; wait for the URL."], href: "https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site", action: "Official GitHub Pages guide" },
  { title: "Vercel", tag: "Developer workflow", steps: ["Put the extracted website files in their own folder.", "Follow Vercel's project deployment guide to connect a repository or deploy from the CLI.", "Check the generated HTTPS URL after deployment."], href: "https://vercel.com/docs/projects/deploy-from-cli", action: "Official Vercel CLI guide" },
];

export default async function DeployPage({ params, searchParams }: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ message?: string; error?: string }>;
}) {
  const { id } = await params;
  const notice = await searchParams;
  const { supabase, user } = await requireUser();
  const [{ data: project }, { data: checks, error: checksError }, { data: records, error: recordsError }] = await Promise.all([
    supabase.from("projects").select("id,name,status").eq("id", id).eq("user_id", user.id).maybeSingle(),
    supabase.from("deployment_checklists").select("item_key,completed,notes").eq("project_id", id).eq("user_id", user.id).like("item_key", "deploy.%"),
    supabase.from("deployment_records").select("id,provider,deployed_url,created_at").eq("project_id", id).eq("user_id", user.id).order("created_at", { ascending: false }).limit(5),
  ]);
  if (!project) notFound();
  if (checksError || recordsError) throw new Error("Could not load deployment records. Check your Supabase setup.");
  return <WorkspaceShell title="Launch your website" subtitle={`Project: ${project.name}. Download, publish and record your deployment.`}>
    <Link href={`/projects/${id}`} className="mb-6 inline-block text-sm font-semibold text-indigo-700">← Back to project</Link>
    {notice.message && <p role="status" className="mb-5 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-800">{notice.message}</p>}
    {notice.error && <p role="alert" className="mb-5 rounded-xl bg-rose-50 p-4 text-sm text-rose-800">{notice.error}</p>}
    <section className="mb-7 rounded-3xl bg-[#213147] p-6 text-white sm:p-8"><p className="text-xs font-bold uppercase tracking-widest text-teal-300">Step 1 · Get your files</p><h2 className="mt-2 text-2xl font-bold">Your website is a portable static site</h2><p className="mt-3 max-w-2xl text-sm leading-7 text-slate-200">Export your saved Code Lab website, unzip it and keep both files together. StackVeya cannot publish to your hosting account without authorization.</p><a className="mt-5 inline-block rounded-xl bg-white px-5 py-3 text-sm font-bold text-indigo-800" href={`/api/projects/${id}/export`}>↓ Download website ZIP</a></section>
    <h2 className="mb-4 text-xl font-bold">Step 2 · Choose a hosting route</h2><div className="mb-7 grid gap-4 lg:grid-cols-3">{hosts.map(host => <section key={host.title} className="rounded-3xl border border-slate-200 bg-white p-6"><span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">{host.tag}</span><h3 className="mt-4 text-xl font-bold">{host.title}</h3><ol className="mt-4 list-inside list-decimal space-y-3 text-sm leading-6 text-slate-600">{host.steps.map(step => <li key={step}>{step}</li>)}</ol><a target="_blank" rel="noopener noreferrer" href={host.href} className="mt-5 inline-block text-sm font-bold text-indigo-700 underline">{host.action} ↗</a></section>)}</div>
    <div className="mb-7 grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]"><DeploymentForm projectId={id} editable={project.status !== "archived"}/><aside className="rounded-3xl border border-slate-200 bg-white p-6"><h2 className="text-lg font-bold">Saved URLs</h2><p className="mt-2 text-xs leading-5 text-slate-500">These are learner-submitted links, not automatically verified live deployments.</p>{records?.length ? <ul className="mt-4 space-y-3">{records.map(row => <li key={row.id} className="border-b border-slate-100 pb-3 text-sm"><p className="font-semibold capitalize">{row.provider.replaceAll("_", " ")}</p><a href={row.deployed_url ?? "#"} target="_blank" rel="noopener noreferrer" className="mt-1 block break-all text-indigo-700 underline">{row.deployed_url}</a><p className="mt-1 text-xs text-slate-400">Recorded {new Date(row.created_at).toLocaleDateString("en-US")}</p></li>)}</ul> : <p className="mt-4 text-sm text-slate-500">No published link recorded yet.</p>}<Link className="mt-5 inline-block text-sm font-bold text-indigo-700 underline" href={`/projects/${id}/portfolio`}>Continue to portfolio reflection →</Link></aside></div>
    <LaunchChecklist projectId={id} items={DEPLOY_CHECKLIST} rows={checks ?? []} editable={project.status !== "archived"}/>
  </WorkspaceShell>;
}
