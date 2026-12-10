import type { Metadata } from "next";
import Link from "next/link";
import { PlayCircle } from "lucide-react";
import { PageIntro, SiteShell } from "@/components/site/site-shell";
import { VideoStateBadge } from "@/components/video/video-badge";
import { videos } from "@/content/videos";
import { getExternalVideo, lessonCandidates, lessonVideoState } from "@/content/video-resources";
import { stages } from "@/content/stages";

export const metadata: Metadata = { title: "Video Lessons", description: "Written lessons with curated, verified third-party YouTube videos for each development stage." };

export default function VideosPage() {
  const withVideo = videos.filter(v => lessonVideoState(v.videoIds) === "video").length;
  const shownVideos = new Set(videos.flatMap(v => lessonCandidates(v.videoIds).map(c => c.id))).size;
  const withAlternates = videos.filter(v => lessonCandidates(v.videoIds).length > 1).length;
  return (
    <SiteShell>
      <PageIntro eyebrow="Video lessons" title="Written lessons, with curated videos where a good one exists."
        intro={<>{withVideo} of {videos.length} lessons include a verified third-party video ({shownVideos} videos, each checked for public availability and embedding); {withAlternates} lessons also offer an alternate video if the main one will not play. Every lesson also has complete written steps and official resources. Videos belong to their creators and load in privacy-enhanced mode only when you press play.</>}
        crumbs={[{ label: "Resources", href: "/resources" }, { label: "Video Lessons" }]} />
      <section className="py-12">
        <div className="sv-container grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[...videos].sort((a, b) => a.stage - b.stage).map(lesson => {
            const stage = stages.find(s => s.number === lesson.stage)!;
            const state = lessonVideoState(lesson.videoIds);
            const creators = [...new Set(lessonCandidates(lesson.videoIds).map(v => v.creator))];
            const extended = lesson.videoIds.some(id => getExternalVideo(id)?.format === "extended");
            return (
              <Link key={lesson.slug} href={`/videos/${lesson.slug}`} className="sv-card sv-card-hover group overflow-hidden">
                <div className="relative grid aspect-video place-items-center bg-navy">
                  <PlayCircle size={46} className="text-peach transition group-hover:scale-110" aria-hidden="true" />
                  <VideoStateBadge state={state} className="absolute left-3 top-3" />
                  {extended && <span className="absolute bottom-3 right-3 rounded-md bg-peach px-2 py-0.5 text-[11px] font-bold text-navy">Extended tutorial</span>}
                </div>
                <div className="p-5">
                  <p className="text-xs font-bold uppercase tracking-wide text-muted">Stage {stage.number} · {stage.shortTitle}</p>
                  <h2 className="mt-1.5 font-bold text-navy group-hover:text-terracotta-dark">{lesson.title}</h2>
                  <p className="mt-2 line-clamp-2 text-sm leading-6 text-muted">{lesson.description}</p>
                  {creators.length > 0 && <p className="mt-2 text-xs text-muted">Video by {[...new Set(creators)].join(", ")}</p>}
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </SiteShell>
  );
}
