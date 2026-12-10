import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Clock, Eye, FlaskConical, Hammer, Lightbulb, Rocket, Search } from "lucide-react";
import { PageIntro, SectionHeading, SiteShell } from "@/components/site/site-shell";
import { ToolChip } from "@/components/site/rich-text";
import { learningCategories, stages } from "@/content/stages";

export const metadata: Metadata = { title: "Learning Path", description: "Ten sequential website development stages, from planning and requirements to professional software development." };

const cycle = [
  { icon: Eye, label: "Watch", text: "A short demonstration" },
  { icon: Lightbulb, label: "Understand", text: "The concept and the tool's purpose" },
  { icon: Search, label: "Explore", text: "Open the real tool" },
  { icon: FlaskConical, label: "Practise", text: "A guided activity" },
  { icon: Hammer, label: "Apply", text: "Use it in your PBL project" },
  { icon: Clock, label: "Reflect", text: "What you learned and struggled with" },
];

const tone = { planning: "bg-sage", frontend: "bg-peach", backend: "bg-navy", testing: "bg-terracotta" } as const;

export default function LearningPathPage() {
  return (
    <SiteShell>
      <PageIntro eyebrow="Learning Path" title="Ten stages from your first idea to a professional website."
        intro="Work through the stages in order the first time. You can always come back to an earlier stage. Each stage has objectives, a primary tool with alternatives, short videos, step-by-step instructions, practical activities, expected outputs and a knowledge check."
        crumbs={[{ label: "Learning Path" }]}>
        <Link href={`/learning-path/${stages[0].slug}`} className="btn-primary">Start Stage 1 <ArrowRight size={18} /></Link>
        <Link href="/tools/selection" className="btn-tertiary">Tool Selection Guide</Link>
      </PageIntro>

      <section className="py-14">
        <div className="sv-container">
          <SectionHeading eyebrow="How every stage works" title="Watch, understand, explore, practise, apply, reflect." intro="Reading is not enough. Every stage separates learning a concept, exploring a tool, practising a skill and applying it to your own PBL project." />
          <ol className="mt-8 grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {cycle.map(({ icon: Icon, label, text }, i) => (
              <li key={label} className="sv-card p-5">
                <span className="flex items-center justify-between"><span className="grid h-10 w-10 place-items-center rounded-xl bg-pale text-terracotta-dark"><Icon size={19} /></span><span className="text-xs font-bold text-muted">0{i + 1}</span></span>
                <p className="mt-4 font-bold text-navy">{label}</p>
                <p className="mt-1 text-sm leading-6 text-muted">{text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="pb-20">
        <div className="sv-container space-y-14">
          {learningCategories.map(category => (
            <div key={category.key} id={category.anchor} className="scroll-mt-28">
              <div className="flex items-center gap-3"><span className={`h-3 w-3 rounded-full ${tone[category.key]}`} /><h2 className="text-2xl font-extrabold">{category.title}</h2></div>
              <p className="mt-2 max-w-3xl text-muted">{category.description}</p>
              <ol className="relative mt-6 space-y-4 border-l-2 border-dashed border-sand pl-6 sm:pl-8">
                {stages.filter(s => category.stages.includes(s.number)).map(stage => (
                  <li key={stage.slug} className="relative">
                    <span className={`absolute -left-[2.35rem] top-6 grid h-9 w-9 place-items-center rounded-full text-sm font-extrabold sm:-left-[2.85rem] ${category.key === "frontend" ? "bg-peach text-navy" : `${category.key === "planning" ? "bg-sage text-ink" : category.key === "testing" ? "bg-terracotta-dark text-white" : `${tone[category.key]} text-white`}`}`}>{stage.number}</span>
                    <article className="sv-card sv-card-hover grid gap-6 p-6 lg:grid-cols-[1.4fr_1fr]">
                      <div>
                        <p className="sv-eyebrow">Stage {stage.number}</p>
                        <h3 className="mt-1.5 text-xl font-bold"><Link href={`/learning-path/${stage.slug}`} className="hover:text-terracotta-dark">{stage.title}</Link></h3>
                        <p className="mt-2 text-sm leading-7 text-muted">{stage.summary}</p>
                        <p className="mt-4 text-xs font-bold uppercase tracking-wide text-muted">Expected output</p>
                        <p className="mt-1 text-sm text-ink">{stage.outputs.slice(0, 3).join(" · ")}{stage.outputs.length > 3 ? ` · +${stage.outputs.length - 3} more` : ""}</p>
                      </div>
                      <div className="flex flex-col justify-between gap-4">
                        <div>
                          <p className="text-xs font-bold uppercase tracking-wide text-muted">Primary tool</p>
                          <div className="mt-2 flex flex-wrap gap-2">{stage.primaryTools.map(slug => <ToolChip key={slug} slug={slug} />)}</div>
                          {stage.alternativeTools.length > 0 && <>
                            <p className="mt-4 text-xs font-bold uppercase tracking-wide text-muted">Alternatives</p>
                            <p className="mt-1 text-sm text-muted">{stage.alternativeTools.length} options compared on the stage page</p>
                          </>}
                        </div>
                        <Link href={`/learning-path/${stage.slug}`} className="inline-flex items-center gap-2 text-sm font-bold text-terracotta-dark">Open stage <ArrowRight size={16} /></Link>
                      </div>
                    </article>
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </div>
      </section>

      <section className="pb-20">
        <div className="sv-container">
          <div className="sv-card flex flex-col items-start justify-between gap-5 p-8 md:flex-row md:items-center">
            <div className="flex items-start gap-4"><span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-terracotta-dark text-white"><Rocket size={22} /></span><div><h2 className="text-xl font-bold">Apply each stage to your own project</h2><p className="mt-1 text-sm leading-6 text-muted">The PBL Workspace turns these stages into 16 milestones with notes, evidence links and progress tracking.</p></div></div>
            <Link href="/sign-up" className="btn-primary shrink-0">Open the PBL Workspace</Link>
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
