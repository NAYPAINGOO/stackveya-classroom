import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AlertTriangle, ArrowLeft, ArrowRight, Bot, CheckCircle2, ClipboardCheck, Eye, FlaskConical, Hammer, Lightbulb, PlayCircle, Search, Target, Wrench } from "lucide-react";
import { SiteShell } from "@/components/site/site-shell";
import { RichText, ToolChip } from "@/components/site/rich-text";
import { StageChecklist, StageQuiz } from "@/components/learning/stage-interactive";
import { getStage, stages } from "@/content/stages";
import { getTool } from "@/content/tools";
import { getVideo } from "@/content/videos";
import { lessonVideoState } from "@/content/video-resources";
import { VideoStateBadge } from "@/components/video/video-badge";
import { toolMatrix } from "@/content/matrix";

export function generateStaticParams() { return stages.map(stage => ({ slug: stage.slug })); }

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const stage = getStage((await params).slug);
  return stage ? { title: `Stage ${stage.number}: ${stage.title}`, description: stage.summary } : {};
}

function Section({ id, icon: Icon, title, kind, children }: { id: string; icon: React.ComponentType<{ size?: number }>; title: string; kind?: string; children: React.ReactNode }) {
  return (
    <section id={id} className="sv-card scroll-mt-28 p-6 sm:p-8" aria-labelledby={`${id}-h`}>
      <div className="flex flex-wrap items-center gap-3">
        <span className="grid h-10 w-10 place-items-center rounded-xl bg-pale text-terracotta-dark"><Icon size={19} /></span>
        <h2 id={`${id}-h`} className="text-xl font-bold">{title}</h2>
        {kind && <span className="ml-auto rounded-full border border-sand px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide text-muted">{kind}</span>}
      </div>
      <div className="mt-5">{children}</div>
    </section>
  );
}

export default async function StagePage({ params }: { params: Promise<{ slug: string }> }) {
  const stage = getStage((await params).slug);
  if (!stage) notFound();
  const prev = stages.find(s => s.number === stage.number - 1);
  const next = stages.find(s => s.number === stage.number + 1);
  const matrixRows = toolMatrix.filter(row => row.stage === stage.number);
  const checklistItems = [
    ...stage.learn.map((label, i) => ({ key: `learn-${i}`, label, kind: "learn" as const })),
    ...stage.activities.map((a, i) => ({ key: `activity-${i}`, label: a.title, kind: "activity" as const })),
  ];
  const cycle = [
    { icon: Eye, label: "Watch", text: stage.practice.watch, kind: "Video" },
    { icon: Lightbulb, label: "Understand", text: stage.practice.understand, kind: "Concept" },
    { icon: Search, label: "Explore", text: stage.practice.explore, kind: "Tool" },
    { icon: FlaskConical, label: "Practise", text: stage.practice.practise, kind: "Skill" },
    { icon: Hammer, label: "Apply", text: stage.practice.apply, kind: "PBL project" },
    { icon: Lightbulb, label: "Reflect", text: stage.practice.reflect, kind: "Reflection" },
  ];
  const toc = [["objectives", "Objectives"], ["introduction", "Introduction"], ["tools", "Tools"], ["videos", "Videos"], ["practice", "Learning cycle"], ["steps", "Step by step"], ["activities", "Activities"], ["outputs", "Expected output"], ["quiz", "Knowledge check"]];

  return (
    <SiteShell>
      <section className="relative overflow-hidden border-b border-sand">
        <div className="sv-blob-peach -right-20 -top-20 h-64 w-64" aria-hidden="true" />
        <div className="sv-container relative py-12 sm:py-16">
          <nav aria-label="Breadcrumb" className="text-sm text-muted"><Link href="/learning-path" className="inline-flex items-center gap-1.5 hover:text-navy"><ArrowLeft size={15} />Learning Path</Link></nav>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-navy text-lg font-extrabold text-white">{stage.number}</span>
            <span className="sv-eyebrow">Stage {stage.number} of {stages.length} · {stage.shortTitle}</span>
          </div>
          <h1 className="mt-4 max-w-4xl text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">{stage.title}</h1>
          <p className="mt-4 max-w-3xl text-lg leading-8 text-muted">{stage.summary}</p>
          <div className="mt-6 flex flex-wrap items-center gap-2"><span className="text-sm font-semibold text-navy">Primary tool:</span>{stage.primaryTools.map(s => <ToolChip key={s} slug={s} />)}</div>
        </div>
      </section>

      <div className="sv-container grid gap-8 py-10 lg:grid-cols-[1fr_330px]">
        <div className="min-w-0 space-y-6">
          <Section id="objectives" icon={Target} title="Learning objectives" kind="Concept">
            <ul className="space-y-2.5">{stage.objectives.map(o => <li key={o} className="flex gap-3 text-ink"><CheckCircle2 size={19} className="mt-0.5 shrink-0 text-sage" />{o}</li>)}</ul>
          </Section>

          <Section id="introduction" icon={Lightbulb} title="Introduction" kind="Concept">
            <div className="space-y-4 leading-8 text-ink">{stage.intro.map(p => <p key={p}>{p}</p>)}</div>
            <div className="mt-6 rounded-2xl bg-pale p-5"><h3 className="font-bold">Why this stage is important</h3><p className="mt-2 leading-7 text-ink">{stage.whyItMatters}</p></div>
            <h3 className="mt-6 font-bold">What you must learn</h3>
            <ul className="mt-3 grid gap-2 sm:grid-cols-2">{stage.learn.map(item => <li key={item} className="rounded-xl border border-sand px-3.5 py-2.5 text-sm text-ink">{item}</li>)}</ul>
          </Section>

          <Section id="tools" icon={Wrench} title="Tools for this stage" kind="Tool">
            <p className="text-sm leading-6 text-muted">Learn the primary tool first. Explore an alternative only when you have a reason to.</p>
            <div className="mt-5 grid gap-4 md:grid-cols-2">
              {stage.primaryTools.map(slug => {
                const tool = getTool(slug)!;
                return (
                  <Link key={slug} href={`/tools/${slug}`} className="group rounded-2xl border-2 border-terracotta bg-indigo-50/60 p-5">
                    <span className="rounded-full bg-terracotta-dark px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide text-white">Primary</span>
                    <h3 className="mt-3 text-lg font-bold group-hover:text-terracotta-dark">{tool.name}</h3>
                    <p className="mt-1 text-sm leading-6 text-ink">{tool.usedFor}</p>
                  </Link>
                );
              })}
            </div>
            {stage.alternativeTools.length > 0 && (
              <>
                <h3 className="mt-7 font-bold">Alternatives compared</h3>
                <div className="mt-3 overflow-x-auto rounded-2xl border border-sand">
                  <table className="w-full min-w-[560px] text-left text-sm">
                    <thead className="bg-pale text-xs uppercase tracking-wide text-muted"><tr><th className="px-4 py-3">Tool</th><th className="px-4 py-3">Choose it when</th><th className="px-4 py-3">Limitation</th></tr></thead>
                    <tbody>
                      {stage.alternativeTools.map(slug => {
                        const tool = getTool(slug)!;
                        const reason = matrixRows.flatMap(r => r.alternatives).find(a => a.tool === slug)?.chooseWhen ?? tool.whenToUse;
                        return <tr key={slug} className="border-t border-sand align-top"><td className="px-4 py-3 font-semibold"><Link href={`/tools/${slug}`} className="text-navy hover:text-terracotta-dark">{tool.name}</Link></td><td className="px-4 py-3 text-ink">{reason}</td><td className="px-4 py-3 text-muted">{tool.limitations[0]}</td></tr>;
                      })}
                    </tbody>
                  </table>
                </div>
              </>
            )}
            {matrixRows.length > 0 && <div className="mt-4 space-y-2">{matrixRows.map(row => <p key={row.area} className="text-sm leading-6 text-muted"><strong className="text-navy">{row.area}:</strong> {row.difference}</p>)}</div>}
            <h3 className="mt-7 font-bold">How these tools help</h3>
            <ul className="mt-3 space-y-3">{stage.toolNotes.map(n => <li key={n.tool} className="rounded-xl bg-pale p-4 text-sm leading-6"><Link href={`/tools/${n.tool}`} className="font-bold text-navy hover:text-terracotta-dark">{getTool(n.tool)?.name}</Link> <span className="text-ink">— {n.note}</span></li>)}</ul>
            <h3 className="mt-7 font-bold">Other supporting tools</h3>
            <div className="mt-3 space-y-4">{stage.supportingTools.map(group => (
              <div key={group.group}><p className="text-xs font-bold uppercase tracking-wide text-muted">{group.group}</p><div className="mt-2 flex flex-wrap gap-2">{group.tools.map(slug => <ToolChip key={slug} slug={slug} />)}</div></div>
            ))}</div>
          </Section>

          <Section id="videos" icon={PlayCircle} title="Short video tutorials" kind="Video">
            <div className="grid gap-4 sm:grid-cols-2">
              {stage.videos.map(slug => {
                const video = getVideo(slug)!;
                return (
                  <Link key={slug} href={`/videos/${slug}`} className="group overflow-hidden rounded-2xl border border-sand">
                    <div className="relative grid aspect-video place-items-center bg-navy">
                      <PlayCircle size={42} className="text-peach transition group-hover:scale-110" />
                      <VideoStateBadge state={lessonVideoState(video.videoIds)} className="absolute left-2 top-2" />
                    </div>
                    <p className="p-4 text-sm font-bold text-navy group-hover:text-terracotta-dark">{video.title}</p>
                  </Link>
                );
              })}
            </div>
          </Section>

          <Section id="practice" icon={FlaskConical} title="The learning cycle for this stage">
            <ol className="grid gap-3 sm:grid-cols-2">
              {cycle.map(({ icon: Icon, label, text, kind }, i) => (
                <li key={label} className="rounded-2xl border border-sand p-4">
                  <div className="flex items-center gap-2"><span className="grid h-8 w-8 place-items-center rounded-lg bg-pale text-terracotta-dark"><Icon size={16} /></span><span className="font-bold text-navy">{i + 1}. {label}</span><span className="ml-auto text-[11px] font-bold uppercase tracking-wide text-muted">{kind}</span></div>
                  <p className="mt-2 text-sm leading-6 text-ink">{text}</p>
                </li>
              ))}
            </ol>
          </Section>

          <Section id="steps" icon={ClipboardCheck} title="Step-by-step instructions" kind="Skill">
            <ol className="space-y-4">{stage.steps.map((step, i) => (
              <li key={step.title} className="flex gap-4"><span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-navy text-sm font-bold text-white">{i + 1}</span><div><h3 className="font-bold">{step.title}</h3><p className="mt-1 text-sm leading-7 text-ink"><RichText text={step.detail} /></p></div></li>
            ))}</ol>
          </Section>

          <Section id="activities" icon={Hammer} title="Practical activities" kind="Practise & apply">
            <div className="space-y-4">{stage.activities.map((activity, i) => (
              <article key={activity.title} className="rounded-2xl border border-sand p-5">
                <p className="text-xs font-bold uppercase tracking-wide text-muted">Activity {i + 1}</p>
                <h3 className="mt-1 text-lg font-bold">{activity.title}</h3>
                <p className="mt-2 text-sm leading-7 text-ink"><RichText text={activity.task} /></p>
                <p className="mt-3 rounded-xl bg-teal-50 p-3 text-sm leading-6 text-teal-900"><strong>Expected result:</strong> <RichText text={activity.expectedResult} /></p>
              </article>
            ))}</div>
          </Section>

          <Section id="outputs" icon={CheckCircle2} title="Expected student output">
            <ul className="grid gap-2 sm:grid-cols-2">{stage.outputs.map(o => <li key={o} className="flex gap-2.5 rounded-xl bg-pale px-4 py-3 text-sm font-semibold text-navy"><CheckCircle2 size={17} className="mt-0.5 shrink-0 text-terracotta" />{o}</li>)}</ul>
            <p className="mt-4 text-sm text-muted">Upload or link this evidence in your <Link href="/dashboard" className="font-semibold text-terracotta-dark underline">PBL Workspace</Link>.</p>
          </Section>

          <div className="grid gap-6 md:grid-cols-2">
            <div className="sv-card p-6"><h2 className="flex items-center gap-2 text-lg font-bold"><ClipboardCheck size={19} className="text-sage" />Software engineering habits</h2><ul className="mt-3 space-y-2">{stage.habits.map(h => <li key={h} className="text-sm leading-6 text-ink">• {h}</li>)}</ul><Link href="/software-engineering" className="mt-3 inline-block text-sm font-semibold text-terracotta-dark">All habits and checklist →</Link></div>
            <div className="sv-card p-6"><h2 className="flex items-center gap-2 text-lg font-bold"><Bot size={19} className="text-terracotta" />Using AI responsibly here</h2><p className="mt-3 text-sm leading-7 text-ink">{stage.responsibleAI}</p><Link href="/ai-tools" className="mt-3 inline-block text-sm font-semibold text-terracotta-dark">AI in development →</Link></div>
          </div>

          <Section id="quiz" icon={AlertTriangle} title="Knowledge check" kind="Self-check">
            <StageQuiz stage={stage.slug} questions={stage.quiz} />
          </Section>

          <nav aria-label="Stage navigation" className="grid gap-4 sm:grid-cols-2">
            {prev ? <Link href={`/learning-path/${prev.slug}`} className="sv-card sv-card-hover p-5"><span className="flex items-center gap-1.5 text-sm text-muted"><ArrowLeft size={15} />Previous stage</span><span className="mt-1 block font-bold text-navy">{prev.number}. {prev.title}</span></Link> : <span />}
            {next && <Link href={`/learning-path/${next.slug}`} className="sv-card sv-card-hover p-5 text-right"><span className="flex items-center justify-end gap-1.5 text-sm text-muted">Next stage<ArrowRight size={15} /></span><span className="mt-1 block font-bold text-navy">{next.number}. {next.title}</span></Link>}
          </nav>
        </div>

        <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
          <div className="sv-card p-5"><StageChecklist stage={stage.slug} items={checklistItems} /></div>
          <nav aria-label="On this page" className="sv-card hidden p-5 lg:block">
            <p className="text-xs font-bold uppercase tracking-wide text-muted">On this page</p>
            <ul className="mt-3 space-y-1.5">{toc.map(([id, label]) => <li key={id}><a href={`#${id}`} className="text-sm text-ink hover:text-terracotta-dark">{label}</a></li>)}</ul>
          </nav>
        </aside>
      </div>
    </SiteShell>
  );
}
