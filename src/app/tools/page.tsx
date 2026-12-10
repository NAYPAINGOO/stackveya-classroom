import type { Metadata } from "next";
import Link from "next/link";
import { Bot, Table2 } from "lucide-react";
import { PageIntro, SiteShell } from "@/components/site/site-shell";
import { ToolExplorer } from "@/components/tools/tool-explorer";
import { toolCategories, toolSummaries, tools } from "@/content/tools";

export const metadata: Metadata = { title: "Tools & Technologies", description: "Search and compare the development tools used in each stage of website development, with primary tools and alternatives explained." };

export default function ToolsPage() {
  const guided = tools.filter(t => t.detail).length;
  return (
    <SiteShell>
      <PageIntro eyebrow="Tools & Technologies" title="Know what every tool is for before you use it."
        intro={<>Search {tools.length} tools across {toolCategories.length} categories. <strong className="text-navy">{guided} guided tools</strong> (every primary tool and alternative in the selection matrix) include a full explanation, beginner tutorial and practical activity. The rest have an overview so you can recognise them and know when they matter.</>}
        crumbs={[{ label: "Tools & Technologies" }]}>
        <Link href="/tools/selection" className="btn-primary"><Table2 size={18} />Tool Selection Guide</Link>
        <Link href="/ai-tools" className="btn-tertiary"><Bot size={18} />AI tools in development</Link>
      </PageIntro>
      <section className="py-10 sm:py-14">
        <div className="sv-container">
          <ToolExplorer tools={toolSummaries()} categories={toolCategories} />
        </div>
      </section>
    </SiteShell>
  );
}
