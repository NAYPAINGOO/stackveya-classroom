import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, BookMarked, Bot, CheckSquare, FlaskConical, GraduationCap, PlayCircle, Table2, Wrench } from "lucide-react";
import { PageIntro, SiteShell } from "@/components/site/site-shell";

export const metadata: Metadata = { title: "Resources", description: "Video lessons, tool guides, AI guidance, software engineering checklists and lessons for StackVeya learners." };

const resources = [
  { href: "/getting-started", icon: Wrench, title: "Set up your real project", text: "Starter setup for the recommended stack in VS Code, GitHub, Supabase, Render and Vercel." },
  { href: "/videos", icon: PlayCircle, title: "Video lessons", text: "Written lessons, each with verified third-party videos and alternates." },
  { href: "/playground", icon: FlaskConical, title: "Tool Playground", text: "Code starters in StackBlitz, an in-browser PostgreSQL sandbox, Figma previews and honest launchers for every tool." },
  { href: "/tools/selection", icon: Table2, title: "Tool Selection Guide", text: "The recommended primary tool and alternatives for each learning area." },
  { href: "/tools", icon: Wrench, title: "Tool Library", text: "Search, filter and compare tools across fifteen categories." },
  { href: "/ai-tools", icon: Bot, title: "AI in development", text: "Coding assistants, agents, website generators and model platforms explained." },
  { href: "/software-engineering", icon: CheckSquare, title: "Software engineering habits", text: "Professional habits and a printable project checklist." },
  { href: "/learn", icon: GraduationCap, title: "Lesson library", text: "Short lessons with database-graded quizzes for your active project (sign in required)." },
  { href: "/journal", icon: BookMarked, title: "AI Usage Journal", text: "Record how you used AI, what you changed and how you tested it (sign in required)." },
  { href: "/assistant", icon: Bot, title: "AI Learning Assistant", text: "Hints and explanations that help you think, not finished answers (sign in required)." },
];

const external = [
  { href: "https://developer.mozilla.org", title: "MDN Web Docs", text: "The reference for HTML, CSS and JavaScript." },
  { href: "https://react.dev/learn", title: "React — Learn", text: "Official interactive React tutorial." },
  { href: "https://www.postgresql.org/docs/current/tutorial.html", title: "PostgreSQL Tutorial", text: "Official introduction to SQL and PostgreSQL." },
  { href: "https://owasp.org/www-project-top-ten/", title: "OWASP Top 10", text: "The most critical web application security risks." },
  { href: "https://www.w3.org/WAI/standards-guidelines/wcag/", title: "WCAG overview", text: "Web accessibility guidelines from the W3C." },
  { href: "https://docs.github.com/en/get-started", title: "GitHub Docs — Get started", text: "Official Git and GitHub guides." },
];

export default function ResourcesPage() {
  return (
    <SiteShell>
      <PageIntro eyebrow="Resources" title="Everything you need alongside the Learning Path." crumbs={[{ label: "Resources" }]} />
      <section className="py-12">
        <div className="sv-container">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {resources.map(({ href, icon: Icon, title, text }) => (
              <Link key={href} href={href} className="sv-card sv-card-hover p-6">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-pale text-terracotta-dark"><Icon size={20} /></span>
                <h2 className="mt-4 font-bold">{title}</h2>
                <p className="mt-1.5 text-sm leading-6 text-muted">{text}</p>
              </Link>
            ))}
          </div>
          <h2 className="mt-14 text-2xl font-extrabold">Trusted official documentation</h2>
          <p className="mt-2 text-muted">When AI and documentation disagree, the documentation wins.</p>
          <ul className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {external.map(r => (
              <li key={r.href}><a href={r.href} target="_blank" rel="noopener noreferrer" className="sv-card sv-card-hover flex items-start justify-between gap-3 p-5"><span><span className="block font-bold text-navy">{r.title}</span><span className="mt-1 block text-sm text-muted">{r.text}</span></span><ArrowUpRight size={17} className="shrink-0 text-terracotta-dark" /><span className="sr-only">(opens in a new tab)</span></a></li>
            ))}
          </ul>
        </div>
      </section>
    </SiteShell>
  );
}
