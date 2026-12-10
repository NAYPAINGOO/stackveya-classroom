import type { Metadata } from "next";
import Link from "next/link";
import { CheckSquare } from "lucide-react";
import { PageIntro, SiteShell } from "@/components/site/site-shell";
import { habitGroups, projectChecklist } from "@/content/practices";
import { stages } from "@/content/stages";

export const metadata: Metadata = { title: "Software Engineering Habits", description: "Professional habits reinforced through every development stage, plus a project checklist." };

export default function SoftwareEngineeringPage() {
  return (
    <SiteShell>
      <PageIntro eyebrow="Software engineering habits" title="Good habits from day one, not just at the end."
        intro="These habits are reinforced in every stage of the Learning Path. Use the checklist below to review your project before each milestone and before submission."
        crumbs={[{ label: "Resources", href: "/resources" }, { label: "Software Engineering Habits" }]}>
        <a href="#checklist" className="btn-primary"><CheckSquare size={18} />Project checklist</a>
      </PageIntro>
      <section className="py-12">
        <div className="sv-container grid gap-6 lg:grid-cols-2">
          {habitGroups.map(group => (
            <article key={group.title} className="sv-card p-6 sm:p-7">
              <h2 className="text-xl font-bold">{group.title}</h2>
              <p className="mt-1 text-sm text-muted">Practised in stages {group.stages.map(n => { const s = stages.find(x => x.number === n)!; return <Link key={n} href={`/learning-path/${s.slug}`} className="mr-1 font-semibold text-terracotta-dark hover:underline">{n}</Link>; })}</p>
              <dl className="mt-5 space-y-3">{group.habits.map(h => <div key={h.name} className="rounded-2xl bg-pale p-4"><dt className="font-bold text-navy">{h.name}</dt><dd className="mt-1 text-sm leading-6 text-ink">{h.why}</dd></div>)}</dl>
            </article>
          ))}
        </div>
      </section>
      <section id="checklist" className="scroll-mt-24 bg-surface py-14">
        <div className="sv-container">
          <h2 className="text-3xl font-extrabold">Project checklist</h2>
          <p className="mt-2 max-w-3xl text-muted">Print it, copy it into your README, or tick it off in your PBL Workspace milestones. Ticking boxes here is not saved; it is a self-review aid.</p>
          <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {projectChecklist.map(group => (
              <fieldset key={group.group} className="rounded-3xl border border-sand p-6">
                <legend className="px-1 text-lg font-bold text-navy">{group.group}</legend>
                <ul className="mt-2 space-y-2">{group.items.map(item => <li key={item}><label className="flex cursor-pointer gap-3 text-sm leading-6 text-ink"><input type="checkbox" className="mt-1 h-4 w-4 accent-[#AE6F58]" />{item}</label></li>)}</ul>
              </fieldset>
            ))}
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
