import Link from "next/link";
import { BrandMark } from "@/components/site/brand";

const columns = [
  { title: "Learn", links: [["Learning Path", "/learning-path"], ["Tools & Technologies", "/tools"], ["Tool Selection Guide", "/tools/selection"], ["Video Lessons", "/videos"], ["Tool Playground", "/playground"], ["Project Setup Guide", "/getting-started"]] },
  { title: "Build", links: [["PBL Projects", "/pbl-projects"], ["AI in Development", "/ai-tools"], ["Software Engineering Habits", "/software-engineering"], ["Resources", "/resources"]] },
  { title: "StackVeya", links: [["About", "/about"], ["Contact", "/about#contact"], ["Sign In", "/sign-in"], ["Get Started", "/sign-up"]] },
] as const;

export function SiteFooter() {
  return (
    <footer className="border-t border-sand bg-surface">
      <div className="sv-container grid gap-10 py-14 md:grid-cols-[1.4fr_repeat(3,1fr)]">
        <div>
          <BrandMark />
          <p className="mt-4 max-w-sm text-sm leading-7 text-muted">
            A guided learning platform for university students building their first full-stack website.
            Learn the tools, understand the code and build it yourself, with AI as a learning assistant.
          </p>
        </div>
        {columns.map(column => (
          <div key={column.title}>
            <h2 className="text-sm font-bold text-navy">{column.title}</h2>
            <ul className="mt-4 space-y-2.5">
              {column.links.map(([label, href]) => (
                <li key={href}><Link href={href} className="text-sm text-muted hover:text-terracotta-dark">{label}</Link></li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-sand">
        <div className="sv-container flex flex-col gap-2 py-6 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
          <span>© {new Date().getFullYear()} StackVeya. Built for project-based learning.</span>
          <span>Don&apos;t just generate a website. Learn how to build one.</span>
        </div>
      </div>
    </footer>
  );
}
