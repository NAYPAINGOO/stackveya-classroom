import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, BookOpen, CheckCircle2, ExternalLink, Target } from "lucide-react";
import { SiteShell } from "@/components/site/site-shell";
import { RichText, ToolChip } from "@/components/site/rich-text";
import { LessonVideoPlayer } from "@/components/video/video-embed";
import { LessonComplete } from "@/components/video/lesson-complete";
import { VideoStateBadge } from "@/components/video/video-badge";
import { getVideo, videos } from "@/content/videos";
import { lessonCandidates, lessonVideoState, toEmbed } from "@/content/video-resources";
import { stages } from "@/content/stages";

export function generateStaticParams() { return videos.map(v => ({ slug: v.slug })); }

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const video = getVideo((await params).slug);
  return video ? { title: video.title, description: video.description } : {};
}

export default async function VideoPage({ params }: { params: Promise<{ slug: string }> }) {
  const lesson = getVideo((await params).slug);
  if (!lesson) notFound();
  const stage = stages.find(s => s.number === lesson.stage)!;
  const next = lesson.next ? getVideo(lesson.next) : undefined;
  const candidates = lessonCandidates(lesson.videoIds).map(toEmbed);
  const state = lessonVideoState(lesson.videoIds);
  const contact = process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim() || undefined;

  return (
    <SiteShell>
      <div className="sv-container py-10">
        <Link href="/videos" className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-navy"><ArrowLeft size={15} />All video lessons</Link>
        <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_340px]">
          <div className="min-w-0">
            <p className="flex flex-wrap items-center gap-2"><span className="sv-eyebrow">Stage {stage.number} · {stage.shortTitle}</span><VideoStateBadge state={state} /></p>
            <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">{lesson.title}</h1>
            <p className="mt-3 max-w-3xl text-lg leading-8 text-muted">{lesson.description}</p>

            <div className="mt-8 space-y-6">
              <LessonVideoPlayer lessonSlug={lesson.slug} candidates={candidates} contactEmail={contact} />
            </div>

            <section className="sv-card mt-8 p-6">
              <h2 className="flex items-center gap-2 text-lg font-bold"><BookOpen size={19} className="text-sage" />Official written resources</h2>
              <ul className="mt-3 space-y-2">{lesson.officialResources.map(r => <li key={r.url}><a href={r.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-semibold text-terracotta-dark underline">{r.label}<ExternalLink size={13} /><span className="sr-only">(opens in a new tab)</span></a></li>)}</ul>
            </section>

            <section className="sv-card mt-6 p-6 sm:p-8">
              <h2 className="text-xl font-bold">Step-by-step instructions</h2>
              <ol className="mt-5 space-y-3">{lesson.steps.map((step, i) => <li key={step} className="flex gap-3"><span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-navy text-xs font-bold text-white">{i + 1}</span><p className="pt-0.5 text-sm leading-7 text-ink"><RichText text={step} /></p></li>)}</ol>
            </section>
            <section className="mt-6 grid gap-6 md:grid-cols-2">
              <div className="sv-card p-6"><h2 className="text-lg font-bold">Key takeaways</h2><ul className="mt-3 space-y-2">{lesson.takeaways.map(t => <li key={t} className="flex gap-2 text-sm leading-6 text-ink"><CheckCircle2 size={17} className="mt-0.5 shrink-0 text-sage" />{t}</li>)}</ul></div>
              <div className="rounded-3xl bg-navy p-6 text-white"><h2 className="text-lg font-bold !text-white">Practical activity</h2><p className="mt-3 text-sm leading-7 text-white/85">{lesson.activity}</p><Link href={`/learning-path/${stage.slug}#activities`} className="mt-4 inline-block text-sm font-bold text-peach">Stage {stage.number} activities →</Link></div>
            </section>
            <section className="sv-card mt-6 p-6"><LessonComplete lesson={lesson.slug} /></section>
          </div>
          <aside className="space-y-5">
            <div className="sv-card p-5"><h2 className="flex items-center gap-2 font-bold"><Target size={17} className="text-terracotta" />Learning objectives</h2><ul className="mt-3 space-y-2">{lesson.objectives.map(o => <li key={o} className="text-sm leading-6 text-ink">• {o}</li>)}</ul></div>
            <div className="sv-card p-5"><h2 className="font-bold">Related tools</h2><div className="mt-3 flex flex-wrap gap-2">{lesson.relatedTools.map(t => <ToolChip key={t} slug={t} />)}</div></div>
            {next ? <Link href={`/videos/${next.slug}`} className="sv-card sv-card-hover block p-5"><span className="flex items-center gap-1.5 text-sm text-muted">Next recommended lesson<ArrowRight size={15} /></span><span className="mt-1 block font-bold text-navy">{next.title}</span></Link>
              : <Link href="/dashboard" className="sv-card sv-card-hover block p-5"><span className="flex items-center gap-1.5 text-sm text-muted">You finished the last lesson<ArrowRight size={15} /></span><span className="mt-1 block font-bold text-navy">Apply it in your PBL Workspace</span></Link>}
          </aside>
        </div>
      </div>
    </SiteShell>
  );
}
