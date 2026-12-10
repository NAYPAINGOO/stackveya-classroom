import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink, Link2, ListChecks, Minus, Plus } from "lucide-react";
import { SiteShell } from "@/components/site/site-shell";
import { RichText, RoleBadge, ToolChip } from "@/components/site/rich-text";
import { categoryLabel, getTool, stagesForTool, toolRole, tools } from "@/content/tools";
import { aiKinds, aiTools } from "@/content/ai-tools";
import { toolMatrix } from "@/content/matrix";
import { videos } from "@/content/videos";
import { toolLevel, toolProfiles } from "@/content/tool-profiles";
import { SelfCheckQuiz } from "@/components/tools/self-check-quiz";
import { ToolTryCard, toolAccess } from "@/components/tools/tool-try-card";

export function generateStaticParams() { return tools.map(tool => ({ slug: tool.slug })); }

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const tool = getTool((await params).slug);
  return tool ? { title: tool.name, description: tool.summary } : {};
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <div className="border-t border-sand py-5 first:border-t-0 first:pt-0"><h2 className="text-sm font-bold uppercase tracking-wide text-muted">{label}</h2><div className="mt-2 leading-7 text-ink">{children}</div></div>;
}

export default async function ToolPage({ params }: { params: Promise<{ slug: string }> }) {
  const tool = getTool((await params).slug);
  if (!tool) notFound();
  const role = toolRole(tool.slug);
  const stageList = stagesForTool(tool.slug);
  const ai = aiTools.find(a => a.slug === tool.slug);
  const matrixRows = toolMatrix.filter(r => r.primary.includes(tool.slug) || r.alternatives.some(a => a.tool === tool.slug));
  const relatedVideos = videos.filter(v => v.relatedTools.includes(tool.slug));
  const profile = toolProfiles[tool.slug];
  const level = toolLevel(tool.slug);
  const access = toolAccess(tool);
  const beginnerVideo = relatedVideos[0];
  const usedWith = tools.filter(t => t.alternatives.includes(tool.slug) && !tool.alternatives.includes(t.slug)).slice(0, 6);

  return (
    <SiteShell>
      <section className="border-b border-sand">
        <div className="sv-container py-12">
          <Link href="/tools" className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-navy"><ArrowLeft size={15} />Tool Library</Link>
          <div className="mt-6 flex flex-wrap items-start gap-5">
            <span className="grid h-16 w-16 place-items-center rounded-2xl bg-navy text-2xl font-extrabold text-peach" aria-hidden="true">{tool.name.replace(/[^A-Za-z0-9]/g, "").slice(0, 2)}</span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2"><RoleBadge role={role} /><span className="text-sm font-semibold text-muted">{categoryLabel(tool.category)}</span><span className="rounded-full bg-pale px-2.5 py-0.5 text-xs font-semibold capitalize text-navy">{level}</span>{tool.tags?.map(tag => <span key={tag} className="rounded-full border border-sand px-2.5 py-0.5 text-xs font-semibold text-navy">{tag}</span>)}</div>
              <h1 className="mt-2 text-4xl font-extrabold tracking-tight">{tool.name}</h1>
              <p className="mt-2 max-w-3xl text-lg leading-8 text-muted">{tool.summary}</p>
            </div>
            <a href={tool.url} target="_blank" rel="noopener noreferrer" className="btn-tertiary">Official website <ExternalLink size={16} /><span className="sr-only">(opens in a new tab)</span></a>
          </div>
        </div>
      </section>

      <div className="sv-container grid gap-8 py-10 lg:grid-cols-[1fr_320px]">
        <div className="min-w-0 space-y-6">
          <article className="sv-card p-6 sm:p-8">
            {tool.detail && <Field label="What is this tool?">{tool.detail.whatIs}</Field>}
            <Field label="What is it used for?">{tool.usedFor}</Field>
            {tool.detail && <Field label="Why do developers use it?">{tool.detail.whyDevelopers}</Field>}
            <Field label="When should students use it?">{tool.whenToUse}</Field>
            {tool.detail && <Field label="How does it work with other technologies?">{tool.detail.worksWith}</Field>}
            <Field label="Beginner video">{beginnerVideo ? <Link href={`/videos/${beginnerVideo.slug}`} className="font-semibold text-terracotta-dark underline">{beginnerVideo.title}</Link> : <>No StackVeya video lesson for this tool yet — start with the {profile ? <a href={profile.docsUrl} target="_blank" rel="noopener noreferrer" className="text-terracotta-dark underline">official documentation</a> : "official documentation"}.</>}</Field>
            <Field label="Access and cost">{access.main ? <>{access.main.cost} {access.main.accountRequired === "no" ? "No account needed." : access.main.accountRequired === "optional" ? "An account is optional." : "An account is required."}</> : <>Not reviewed by StackVeya. Check {tool.name}&apos;s official pricing page; prefer free or education plans for coursework.</>}</Field>
            <div className="grid gap-5 border-t border-sand pt-5 md:grid-cols-2">
              <div><h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-teal-700"><Plus size={16} />Advantages</h2><ul className="mt-2 space-y-2">{tool.advantages.map(a => <li key={a} className="rounded-xl bg-teal-50 px-3.5 py-2.5 text-sm text-ink">{a}</li>)}</ul></div>
              <div><h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-terracotta-dark"><Minus size={16} />Limitations</h2><ul className="mt-2 space-y-2">{tool.limitations.map(l => <li key={l} className="rounded-xl bg-indigo-50 px-3.5 py-2.5 text-sm text-ink">{l}</li>)}</ul></div>
            </div>
          </article>

          <ToolTryCard tool={tool} />

          {profile && (
            <article className="sv-card p-6 sm:p-8">
              <h2 className="text-xl font-bold">Core concepts for beginners</h2>
              <dl className="mt-4 grid gap-3 sm:grid-cols-2">{profile.concepts.map(c => <div key={c.term} className="rounded-2xl bg-pale p-4"><dt className="font-bold text-navy">{c.term}</dt><dd className="mt-1 text-sm leading-6 text-ink">{c.explanation}</dd></div>)}</dl>
              <p className="mt-5 text-sm leading-7 text-ink"><strong className="text-navy">Official documentation:</strong> <a href={profile.docsUrl} target="_blank" rel="noopener noreferrer" className="text-terracotta-dark underline">{profile.docsLabel}</a><span className="sr-only"> (opens in a new tab)</span></p>
            </article>
          )}

          {ai && (
            <article className="sv-card p-6 sm:p-8">
              <p className="sv-eyebrow">{aiKinds.find(k => k.key === ai.kind)?.label}</p>
              <h2 className="mt-2 text-xl font-bold">Using {tool.name} in your development journey</h2>
              <p className="mt-3 text-sm font-bold text-navy">Main capabilities</p>
              <ul className="mt-2 flex flex-wrap gap-2">{ai.capabilities.map(c => <li key={c} className="rounded-full bg-pale px-3 py-1 text-sm text-ink">{c}</li>)}</ul>
              <p className="mt-4 leading-7 text-ink"><strong className="text-navy">How students can use it:</strong> {ai.howStudentsUse}</p>
              <p className="mt-2 leading-7 text-ink"><strong className="text-navy">Appropriate when:</strong> {ai.appropriateWhen}</p>
            </article>
          )}

          {tool.detail ? (
            <article className="sv-card p-6 sm:p-8">
              <h2 className="flex items-center gap-2 text-xl font-bold"><ListChecks size={20} className="text-terracotta" />Beginner tutorial</h2>
              <ol className="mt-5 space-y-4">{tool.detail.tutorial.map((step, i) => <li key={step} className="flex gap-4"><span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-navy text-sm font-bold text-white">{i + 1}</span><p className="pt-1 text-sm leading-7 text-ink"><RichText text={step} /></p></li>)}</ol>
              <div className="mt-6 rounded-2xl bg-pale p-5"><h3 className="font-bold">Practical activity</h3><p className="mt-2 text-sm leading-7 text-ink"><RichText text={tool.detail.activity} /></p>{profile && <p className="mt-3 text-sm leading-7 text-ink"><strong>Expected output:</strong> {profile.expectedOutput}</p>}</div>
            </article>
          ) : (
            <p className="rounded-2xl border border-dashed border-sand p-5 text-sm leading-6 text-muted"><strong className="text-navy">Overview entry.</strong> This tool does not have a full StackVeya tutorial. Beginner resource: start with the getting-started guide on its <a href={tool.url} target="_blank" rel="noopener noreferrer" className="text-terracotta-dark underline">official website</a>, and learn the primary tool for its stage first.</p>
          )}

          {profile && (
            <article className="sv-card p-6 sm:p-8">
              <h2 className="text-xl font-bold">Knowledge check</h2>
              <p className="mt-1 text-sm text-muted">A quick self-check. Answers are shown after you submit and are not saved.</p>
              <div className="mt-5"><SelfCheckQuiz questions={profile.quiz} /></div>
            </article>
          )}

          {matrixRows.length > 0 && (
            <article className="sv-card p-6 sm:p-8">
              <h2 className="text-xl font-bold">In the Tool Selection Guide</h2>
              {matrixRows.map(row => {
                const alt = row.alternatives.find(a => a.tool === tool.slug);
                return <div key={row.area} className="mt-4 rounded-2xl border border-sand p-4"><p className="font-bold text-navy">{row.area} (Stage {row.stage})</p><p className="mt-1 text-sm leading-6 text-ink">{alt ? <>Alternative. <strong>Choose it when:</strong> {alt.chooseWhen}</> : <>Primary tool. {row.primaryReason}</>}</p><p className="mt-2 text-sm leading-6 text-muted">{row.difference}</p></div>;
              })}
            </article>
          )}
        </div>

        <aside className="space-y-5">
          {tool.alternatives.length > 0 && <div className="sv-card p-5"><h2 className="font-bold">Alternative tools</h2><div className="mt-3 flex flex-wrap gap-2">{tool.alternatives.map(a => <ToolChip key={a} slug={a} />)}</div></div>}
          {usedWith.length > 0 && <div className="sv-card p-5"><h2 className="font-bold">Often compared with</h2><div className="mt-3 flex flex-wrap gap-2">{usedWith.map(t => <ToolChip key={t.slug} slug={t.slug} />)}</div></div>}
          {stageList.length > 0 && <div className="sv-card p-5"><h2 className="font-bold">Learning stages</h2><ul className="mt-3 space-y-2">{stageList.map(s => <li key={s.slug}><Link href={`/learning-path/${s.slug}`} className="text-sm font-semibold text-navy hover:text-terracotta-dark">{s.number}. {s.title}</Link></li>)}</ul></div>}
          {relatedVideos.length > 0 && <div className="sv-card p-5"><h2 className="font-bold">Video lessons</h2><ul className="mt-3 space-y-2">{relatedVideos.map(v => <li key={v.slug}><Link href={`/videos/${v.slug}`} className="text-sm font-semibold text-navy hover:text-terracotta-dark">{v.title}</Link></li>)}</ul></div>}
          <div className="sv-card p-5"><h2 className="flex items-center gap-2 font-bold"><Link2 size={16} />Official website</h2><a href={tool.url} target="_blank" rel="noopener noreferrer" className="mt-2 block break-all text-sm text-terracotta-dark underline">{tool.url}</a></div>
        </aside>
      </div>
    </SiteShell>
  );
}
