import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AlertTriangle, ArrowLeft, Database, Layout, Server, Target, Users } from "lucide-react";
import { SiteShell } from "@/components/site/site-shell";
import { ToolChip } from "@/components/site/rich-text";
import { getPblProject, pblProjects } from "@/content/pbl-projects";
import { stages } from "@/content/stages";

export function generateStaticParams() { return pblProjects.map(p => ({ slug: p.slug })); }

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const project = getPblProject((await params).slug);
  return project ? { title: project.title, description: project.description } : {};
}

function List({ items }: { items: string[] }) { return <ul className="space-y-2">{items.map(i => <li key={i} className="flex gap-2 text-sm leading-6 text-ink"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-terracotta" />{i}</li>)}</ul>; }

export default async function PblProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const project = getPblProject((await params).slug);
  if (!project) notFound();
  return (
    <SiteShell>
      <section className="border-b border-sand">
        <div className="sv-container py-12">
          <Link href="/pbl-projects" className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-navy"><ArrowLeft size={15} />All PBL projects</Link>
          <p className="mt-6 sv-eyebrow">Project {project.number} · {project.level}</p>
          <h1 className="mt-2 text-4xl font-extrabold tracking-tight sm:text-5xl">{project.title}</h1>
          <p className="mt-3 max-w-3xl text-lg leading-8 text-muted">{project.description}</p>
          <p className="mt-4 inline-flex rounded-full bg-surface px-4 py-2 text-sm font-semibold text-navy ring-1 ring-sand">Focus: {project.focus}</p>
        </div>
      </section>
      <div className="sv-container grid gap-6 py-10 lg:grid-cols-2">
        <section className="sv-card p-6 lg:col-span-2"><h2 className="flex items-center gap-2 text-lg font-bold"><Target size={19} className="text-terracotta" />Problem statement</h2><p className="mt-3 leading-8 text-ink">{project.problem}</p></section>
        <section className="sv-card p-6"><h2 className="flex items-center gap-2 text-lg font-bold"><Users size={19} className="text-sage" />Target users</h2><div className="mt-3"><List items={project.users} /></div></section>
        <section className="sv-card p-6"><h2 className="text-lg font-bold">Suggested features</h2><div className="mt-3"><List items={project.features} /></div></section>
        <section className="sv-card p-6 lg:col-span-2">
          <h2 className="text-lg font-bold">Recommended technology stack</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{project.stack.map(layer => <div key={layer.layer} className="rounded-2xl bg-pale p-4"><p className="text-xs font-bold uppercase tracking-wide text-muted">{layer.layer}</p><div className="mt-2 flex flex-wrap gap-2">{layer.tools.map(t => <ToolChip key={t} slug={t} />)}</div></div>)}</div>
          <p className="mt-4 text-sm text-muted">Compare alternatives in the <Link href="/tools/selection" className="font-semibold text-terracotta-dark underline">Tool Selection Guide</Link> and justify your final choice.</p>
        </section>
        <section className="sv-card p-6"><h2 className="flex items-center gap-2 text-lg font-bold"><Database size={19} className="text-navy" />Database requirements</h2><div className="mt-3"><List items={project.database} /></div></section>
        <section className="sv-card p-6"><h2 className="flex items-center gap-2 text-lg font-bold"><Layout size={19} className="text-terracotta" />Frontend requirements</h2><div className="mt-3"><List items={project.frontend} /></div></section>
        <section className="sv-card p-6"><h2 className="flex items-center gap-2 text-lg font-bold"><Server size={19} className="text-sage" />Backend requirements</h2><div className="mt-3"><List items={project.backend} /></div></section>
        <section className="sv-card p-6"><h2 className="flex items-center gap-2 text-lg font-bold"><AlertTriangle size={19} className="text-terracotta-dark" />Possible challenges</h2><div className="mt-3"><List items={project.challenges} /></div></section>
        <section className="sv-card p-6 lg:col-span-2">
          <h2 className="text-lg font-bold">Suggested development stages</h2>
          <ol className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{project.stagePlan.map(step => { const stage = stages.find(s => s.number === step.stage)!; return <li key={step.stage + step.focus}><Link href={`/learning-path/${stage.slug}`} className="block rounded-2xl border border-sand p-4 hover:border-terracotta"><span className="text-xs font-bold uppercase tracking-wide text-muted">Stage {stage.number} · {stage.shortTitle}</span><span className="mt-1 block font-semibold text-navy">{step.focus}</span></Link></li>; })}</ol>
        </section>
        <div className="rounded-3xl bg-navy p-8 text-white lg:col-span-2">
          <h2 className="text-xl font-bold !text-white">Make it yours</h2>
          <p className="mt-2 max-w-3xl leading-7 text-white/80">Change the context, users or features to fit a real problem you understand. Then create the project in your workspace and work through the 16 PBL milestones.</p>
          <Link href="/projects/new" className="btn-primary mt-5">Create a project</Link>
        </div>
      </div>
    </SiteShell>
  );
}
