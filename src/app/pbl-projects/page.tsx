import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { PageIntro, SiteShell } from "@/components/site/site-shell";
import { pblProjects } from "@/content/pbl-projects";

export const metadata: Metadata = { title: "PBL Project Ideas", description: "Ten real-world website project briefs for project-based learning, from a portfolio to a hospital appointment system." };

const levelStyle = { Starter: "bg-sage text-ink", Intermediate: "bg-peach text-navy", Advanced: "bg-navy text-white" } as const;

export default function PblProjectsPage() {
  return (
    <SiteShell>
      <PageIntro eyebrow="PBL Projects" title="Ten real-world projects to learn from."
        intro="Each brief describes a problem, users, features, a recommended stack and the challenges you are likely to meet. They are learning examples, not finished solutions to copy: use them to shape your own project and requirements."
        crumbs={[{ label: "PBL Projects" }]}>
        <Link href="/sign-up" className="btn-primary">Start your project in the workspace</Link>
      </PageIntro>
      <section className="py-12">
        <div className="sv-container grid gap-5 md:grid-cols-2">
          {pblProjects.map(project => (
            <Link key={project.slug} href={`/pbl-projects/${project.slug}`} className="sv-card sv-card-hover group flex flex-col p-6">
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm font-extrabold text-muted">{String(project.number).padStart(2, "0")}</span>
                <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide ${levelStyle[project.level]}`}>{project.level}</span>
              </div>
              <h2 className="mt-3 text-xl font-bold group-hover:text-terracotta-dark">{project.title}</h2>
              <p className="mt-1 text-sm font-semibold text-terracotta-dark">{project.focus}</p>
              <p className="mt-3 flex-1 text-sm leading-7 text-muted">{project.description}</p>
              <span className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-navy">Read the brief <ArrowUpRight size={15} /></span>
            </Link>
          ))}
        </div>
      </section>
    </SiteShell>
  );
}
