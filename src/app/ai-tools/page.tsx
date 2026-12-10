import type { Metadata } from "next";
import Link from "next/link";
import { AlertTriangle, ArrowUpRight, BookMarked, Bot } from "lucide-react";
import { PageIntro, SiteShell } from "@/components/site/site-shell";
import { aiKinds, aiTools } from "@/content/ai-tools";
import { getTool } from "@/content/tools";
import { stages } from "@/content/stages";

export const metadata: Metadata = { title: "AI in Website Development", description: "How AI coding assistants, development agents, website generators and model platforms can support each stage of development responsibly." };

const rules = [
  "Try first, then ask. Write down what you attempted before asking AI.",
  "Ask for explanations and hints before complete solutions.",
  "Never paste passwords, API keys or other people's personal data into an AI tool.",
  "Check AI claims against official documentation.",
  "Run and test everything AI produces. Untested code is not finished code.",
  "Record significant AI use in your AI Usage Journal: prompt, output, what you changed and how you tested it.",
];

export default function AiToolsPage() {
  return (
    <SiteShell>
      <PageIntro eyebrow="AI in development" title="AI as a learning assistant, not a replacement for your thinking."
        intro="AI tools can help at every stage of website development. They are most useful when you already understand the problem well enough to judge their answers."
        crumbs={[{ label: "Resources", href: "/resources" }, { label: "AI in Development" }]}>
        <Link href="/assistant" className="btn-primary"><Bot size={18} />Open the AI Learning Assistant</Link>
        <Link href="/journal" className="btn-tertiary"><BookMarked size={18} />AI Usage Journal</Link>
      </PageIntro>

      <section className="py-12">
        <div className="sv-container">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {aiKinds.map(kind => (
              <a key={kind.key} href={`#${kind.key}`} className="sv-card sv-card-hover p-6">
                <h2 className="text-lg font-bold">{kind.label}</h2>
                <p className="mt-2 text-sm leading-6 text-muted">{kind.description}</p>
                <p className="mt-4 text-sm font-bold text-terracotta-dark">{aiTools.filter(t => t.kind === kind.key).length} tools ↓</p>
              </a>
            ))}
          </div>

          <div className="mt-10 rounded-3xl border border-peach bg-amber-50 p-6 sm:p-8">
            <h2 className="flex items-center gap-2 text-xl font-bold"><AlertTriangle size={20} className="text-terracotta-dark" />Six rules for responsible AI use</h2>
            <ol className="mt-4 grid gap-3 md:grid-cols-2">{rules.map((rule, i) => <li key={rule} className="flex gap-3 text-sm leading-6 text-ink"><span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-terracotta-dark text-xs font-bold text-white">{i + 1}</span>{rule}</li>)}</ol>
          </div>

          {aiKinds.map(kind => (
            <div key={kind.key} id={kind.key} className="mt-14 scroll-mt-28">
              <h2 className="text-2xl font-extrabold">{kind.label}</h2>
              <p className="mt-2 max-w-3xl text-muted">{kind.description}</p>
              <div className="mt-6 grid gap-5 lg:grid-cols-2">
                {aiTools.filter(t => t.kind === kind.key).map(ai => {
                  const tool = getTool(ai.slug)!;
                  return (
                    <article key={ai.slug} className="sv-card flex flex-col p-6">
                      <div className="flex items-start justify-between gap-3">
                        <div><h3 className="text-lg font-bold">{tool.name}</h3><p className="mt-1 text-sm text-muted">{tool.summary}</p></div>
                        <Link href={`/tools/${tool.slug}`} className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-sand text-navy hover:border-terracotta" aria-label={`${tool.name} details`}><ArrowUpRight size={16} /></Link>
                      </div>
                      <dl className="mt-4 space-y-3 text-sm leading-6">
                        <div><dt className="font-bold text-navy">Main capabilities</dt><dd className="text-ink">{ai.capabilities.join(" · ")}</dd></div>
                        <div><dt className="font-bold text-navy">Supports stages</dt><dd className="flex flex-wrap gap-1.5 pt-1">{ai.stages.map(n => { const s = stages.find(x => x.number === n)!; return <Link key={n} href={`/learning-path/${s.slug}`} className="rounded-full bg-pale px-2.5 py-0.5 text-xs font-semibold text-navy hover:text-terracotta-dark">{n}. {s.shortTitle}</Link>; })}</dd></div>
                        <div><dt className="font-bold text-navy">How students can use it</dt><dd className="text-ink">{ai.howStudentsUse}</dd></div>
                        <div className="grid gap-3 sm:grid-cols-2">
                          <div><dt className="font-bold text-teal-700">Advantages</dt><dd className="text-ink">{tool.advantages.join(" · ")}</dd></div>
                          <div><dt className="font-bold text-terracotta-dark">Limitations</dt><dd className="text-ink">{tool.limitations.join(" · ")}</dd></div>
                        </div>
                        <div className="rounded-xl bg-pale p-3"><dt className="font-bold text-navy">When it is appropriate</dt><dd className="text-ink">{ai.appropriateWhen}</dd></div>
                      </dl>
                    </article>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </section>
    </SiteShell>
  );
}
