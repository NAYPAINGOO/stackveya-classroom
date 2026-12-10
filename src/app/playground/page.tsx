import type { Metadata } from "next";
import Link from "next/link";
import { PageIntro, SiteShell } from "@/components/site/site-shell";
import { StarterCard } from "@/components/playground/stackblitz-starters";
import { FigmaPreview } from "@/components/playground/figma-preview";
import { SqlSandbox } from "@/components/playground/sql-sandbox";
import { IntegrationExplorer, type ExplorerItem } from "@/components/playground/integration-explorer";
import { playgroundStarters } from "@/content/playground-starters";
import { toolIntegrations } from "@/content/tool-integrations";
import { stages } from "@/content/stages";
import { pblMilestones } from "@/content/practices";

export const metadata: Metadata = {
  title: "Tool Playground",
  description: "Try code starters, a PostgreSQL sandbox and Figma previews from StackVeya, and see honestly how every other tool is accessed.",
};

const milestoneLabel = (key: string) => {
  const i = pblMilestones.findIndex(m => m.key === key);
  return i < 0 ? key : `${i + 1}. ${pblMilestones[i].title}`;
};

export default function PlaygroundPage() {
  const items: ExplorerItem[] = toolIntegrations.map(i => ({
    ...i,
    stageLabels: i.stages.map(n => { const s = stages.find(x => x.number === n); return s ? `Stage ${n}: ${s.shortTitle}` : `Stage ${n}`; }),
    milestoneLabels: i.milestones.map(milestoneLabel),
  }));
  const inside = toolIntegrations.filter(i => ["embedded", "browser-playground", "api-integrated"].includes(i.mode)).length;

  return (
    <SiteShell>
      <PageIntro eyebrow="Tool Playground" title="Try tools safely, and know exactly where your work goes."
        intro={<>Practise with real tools before using them in your project. {inside} options work from inside StackVeya; the rest open the official website or need installing, and each card says which. Nothing loads from a third party until you press a button, and no student code ever runs on the StackVeya server.</>}
        crumbs={[{ label: "Resources", href: "/resources" }, { label: "Tool Playground" }]} />

      <nav aria-label="Playground sections" className="sv-container mt-8 flex flex-wrap gap-2 text-sm">
        {[["#code", "Code starters (StackBlitz)"], ["#sql", "SQL sandbox (PostgreSQL)"], ["#figma", "Figma preview"], ["#all-tools", "All tools & launchers"], ["#compatibility", "Browser compatibility"]].map(([href, label]) =>
          <a key={href} href={href} className="rounded-full border border-sand px-3 py-1.5 font-semibold text-navy hover:bg-pale">{label}</a>)}
      </nav>

      <section id="code" className="sv-container scroll-mt-24 py-10">
        <h2 className="text-2xl font-extrabold">Code starters</h2>
        <p className="mt-2 max-w-3xl text-muted">Curated starters that open in StackBlitz, a browser-based editor. HTML and JavaScript starters run in any modern browser; React and Node.js starters use WebContainers (best in current Chrome, Edge or Firefox). Related stages: 3 (environment), 4 (frontend) and 6 (backend).</p>
        <div className="mt-6 grid gap-5 xl:grid-cols-2">{playgroundStarters.map(s => <StarterCard key={s.slug} starter={s} />)}</div>
      </section>

      <section id="sql" className="sv-container scroll-mt-24 py-10">
        <h2 className="text-2xl font-extrabold">SQL sandbox — Stage 5</h2>
        <p className="mt-2 max-w-3xl text-muted">A temporary PostgreSQL database that runs in your browser, with sample students, courses and enrollments tables and four exercises. Supports Milestone 12 (Database). <Link href="/learning-path" className="font-semibold text-terracotta-dark underline">Stage 5 lessons</Link></p>
        <div className="mt-6"><SqlSandbox /></div>
      </section>

      <section id="figma" className="sv-container scroll-mt-24 py-10">
        <h2 className="text-2xl font-extrabold">Figma preview — Stage 1</h2>
        <p className="mt-2 max-w-3xl text-muted">Preview a shared Figma design, prototype or FigJam board with Figma&apos;s official view-only embed. Editing happens in Figma. Supports Milestones 6 (User flows) and 7 (Wireframes).</p>
        <div className="mt-6"><FigmaPreview /></div>
      </section>

      <section id="all-tools" className="sv-container scroll-mt-24 py-10">
        <h2 className="text-2xl font-extrabold">All tools and launchers</h2>
        <p className="mt-2 max-w-3xl text-muted">Google AI Studio, ChatGPT, Postman, Supabase, Vercel and Render are not embedded: they open on the provider&apos;s own website, where you sign in with your own account. StackVeya never asks for your passwords or service keys.</p>
        <div className="mt-6"><IntegrationExplorer items={items} /></div>
      </section>

      <section id="compatibility" className="sv-container scroll-mt-24 pb-16 pt-6">
        <div className="sv-card p-6 text-sm leading-6">
          <h2 className="text-xl font-bold">Browser compatibility and privacy</h2>
          <ul className="mt-3 list-disc space-y-1 pl-5">
            <li><strong>StackBlitz Node.js/React starters</strong> need WebContainers: current desktop Chrome, Edge or Firefox work best; Safari and mobile browsers may not run them. Use “Open in StackBlitz” or copy the files into VS Code instead.</li>
            <li>If an embedded editor stays blank, allow third-party cookies/storage for stackblitz.com or use the new-tab button.</li>
            <li><strong>SQL sandbox</strong> needs WebAssembly (all current browsers) and downloads about 3–4 MB from StackVeya itself the first time. Each tab has its own temporary database.</li>
            <li><strong>Figma</strong> previews load from embed.figma.com and only show files shared with “anyone with the link”.</li>
            <li>StackVeya only allows frames from YouTube (privacy-enhanced), StackBlitz and Figma&apos;s embed domain. Other links are never embedded.</li>
          </ul>
        </div>
      </section>
    </SiteShell>
  );
}
