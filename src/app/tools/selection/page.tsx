import type { Metadata } from "next";
import Link from "next/link";
import { Info } from "lucide-react";
import { PageIntro, SiteShell } from "@/components/site/site-shell";
import { toolMatrix } from "@/content/matrix";
import { getTool } from "@/content/tools";
import { stages } from "@/content/stages";

export const metadata: Metadata = { title: "Tool Selection Guide", description: "The recommended primary tool and alternatives for each website development learning stage." };

export default function ToolSelectionPage() {
  return (
    <SiteShell>
      <PageIntro eyebrow="Tool Selection Guide" title="One primary tool per area. Alternatives when you need them."
        intro="This is the recommended tool selection for the course. Learn the primary tool first. Each alternative lists when it is the better choice, so you can justify your stack in your project report."
        crumbs={[{ label: "Tools & Technologies", href: "/tools" }, { label: "Tool Selection Guide" }]} />

      <section className="py-10">
        <div className="sv-container">
          <div className="hidden overflow-hidden rounded-3xl border border-sand bg-surface md:block">
            <table className="w-full text-left text-sm">
              <caption className="sr-only">Recommended primary tools and alternatives by learning area</caption>
              <thead className="bg-navy text-white"><tr><th className="px-5 py-4">Learning area</th><th className="px-5 py-4">Primary tool</th><th className="px-5 py-4">Alternatives</th><th className="px-5 py-4">Stage</th></tr></thead>
              <tbody>
                {toolMatrix.map(row => {
                  const stage = stages.find(s => s.number === row.stage)!;
                  return (
                    <tr key={row.area} className="border-t border-sand align-top">
                      <th scope="row" className="px-5 py-4 font-bold text-navy">{row.area}</th>
                      <td className="px-5 py-4">{row.primary.map(s => <Link key={s} href={`/tools/${s}`} className="mr-2 inline-block rounded-full bg-terracotta-dark px-3 py-1 text-xs font-bold text-white hover:bg-navy">{getTool(s)?.name}</Link>)}</td>
                      <td className="px-5 py-4">{row.alternatives.map(a => <Link key={a.tool} href={`/tools/${a.tool}`} className="mb-1 mr-2 inline-block rounded-full border border-sand px-3 py-1 text-xs font-semibold text-navy hover:border-terracotta">{getTool(a.tool)?.name}</Link>)}</td>
                      <td className="px-5 py-4"><Link href={`/learning-path/${stage.slug}`} className="font-semibold text-terracotta-dark hover:underline">{stage.number}</Link></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <h2 className="mt-14 text-2xl font-extrabold">Differences and when to choose each alternative</h2>
          <div className="mt-6 grid gap-5 lg:grid-cols-2">
            {toolMatrix.map(row => (
              <article key={row.area} className="sv-card p-6">
                <div className="flex items-center justify-between gap-3"><h3 className="text-lg font-bold">{row.area}</h3><span className="text-xs font-bold text-muted">Stage {row.stage}</span></div>
                <div className="mt-4 rounded-2xl border-2 border-terracotta bg-indigo-50/60 p-4">
                  <p className="text-[11px] font-bold uppercase tracking-wide text-terracotta-dark">Primary</p>
                  <p className="mt-1 font-bold text-navy">{row.primary.map(s => getTool(s)?.name).join(" + ")}</p>
                  <p className="mt-1 text-sm leading-6 text-ink">{row.primaryReason}</p>
                </div>
                <ul className="mt-3 space-y-2">
                  {row.alternatives.map(a => <li key={a.tool} className="rounded-2xl border border-sand p-4"><Link href={`/tools/${a.tool}`} className="font-bold text-navy hover:text-terracotta-dark">{getTool(a.tool)?.name}</Link><p className="mt-1 text-sm leading-6 text-ink"><span className="font-semibold">Choose when:</span> {a.chooseWhen}</p></li>)}
                </ul>
                <p className="mt-4 flex gap-2 text-sm leading-6 text-muted"><Info size={16} className="mt-1 shrink-0" />{row.difference}</p>
              </article>
            ))}
          </div>

          <div className="mt-12 rounded-3xl bg-navy p-8 text-white">
            <h2 className="text-xl font-bold !text-white">Don&apos;t try to learn everything at once</h2>
            <p className="mt-2 max-w-3xl leading-7 text-white/80">Beginners should master one main tool per area first. Switching tools mid-project costs time; switch only when you can explain the specific problem the alternative solves for your project.</p>
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
