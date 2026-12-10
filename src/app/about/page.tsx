import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Mail } from "lucide-react";
import { PageIntro, SiteShell } from "@/components/site/site-shell";
import { WorkspaceVisual } from "@/components/site/hero-visual";

export const metadata: Metadata = { title: "About", description: "Why StackVeya exists and how it helps students learn website development with AI as a learning assistant." };

const problems = [
  "Relying on AI to generate whole websites",
  "Not knowing which tools exist or what each one is for",
  "Submitting code without understanding its structure",
  "Struggling to connect frontend, backend and database",
  "Difficulty debugging and solving technical problems",
  "Skipping planning, version control and testing",
];

export default function AboutPage() {
  const contact = process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim();
  return (
    <SiteShell>
      <PageIntro eyebrow="About StackVeya" title="Don't just generate a website. Learn the tools, understand the code, and build it yourself."
        crumbs={[{ label: "About" }]} />
      <section className="py-14">
        <div className="sv-container grid items-center gap-12 lg:grid-cols-2">
          <div className="space-y-5 text-lg leading-8 text-ink">
            <p>StackVeya is a learning platform for second-year Computer Science and Information Technology students building a website for a Project-Based Learning (PBL) assignment.</p>
            <p>It guides you through the complete website development lifecycle in ten stages, explains the purpose of each development tool, and connects every lesson to your own project through practical activities and evidence.</p>
            <p>AI is part of modern development, so StackVeya treats it as a learning assistant: you are encouraged to use it, to question it and to record how you used it.</p>
          </div>
          <WorkspaceVisual />
        </div>
      </section>
      <section className="bg-surface py-14">
        <div className="sv-container">
          <h2 className="text-3xl font-extrabold">The problems StackVeya is designed to solve</h2>
          <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{problems.map(p => <li key={p} className="rounded-2xl border border-sand bg-cream p-5 font-semibold text-navy">{p}</li>)}</ul>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {[["For students", "Understand what you build, practise with real tools and complete your PBL project with evidence you can explain."], ["For lecturers", "Students join your class with a code. You can see their milestone progress and evidence and give feedback."], ["For developers", "The curriculum follows professional practice: requirements, version control, testing, CI/CD and documentation."]].map(([title, text]) => (
              <article key={title} className="sv-card p-6"><h3 className="text-lg font-bold">{title}</h3><p className="mt-2 text-sm leading-7 text-muted">{text}</p></article>
            ))}
          </div>
        </div>
      </section>
      <section id="contact" className="scroll-mt-24 py-14">
        <div className="sv-container">
          <div className="sv-card flex flex-col items-start gap-5 p-8 md:flex-row md:items-center md:justify-between">
            <div className="flex items-start gap-4">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-sage text-white"><Mail size={22} /></span>
              <div>
                <h2 className="text-xl font-bold">Contact</h2>
                <p className="mt-1 max-w-xl text-sm leading-6 text-muted">
                  {contact ? <>Questions about StackVeya or your course access? Email <a href={`mailto:${contact}`} className="font-semibold text-terracotta-dark underline">{contact}</a>.</> : "For course questions, contact your module lecturer. Platform administrators can publish a contact address by setting NEXT_PUBLIC_CONTACT_EMAIL."}
                </p>
              </div>
            </div>
            <Link href="/learning-path" className="btn-primary">Explore the Learning Path <ArrowRight size={18} /></Link>
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
