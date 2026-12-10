import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";

export function SiteShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-cream">
      <SiteHeader />
      <main id="main" className="flex-1">{children}</main>
      <SiteFooter />
    </div>
  );
}

export type Crumb = { label: string; href?: string };

/** Header band for public sub-pages: breadcrumb, eyebrow, title, intro and optional actions. */
export function PageIntro({ eyebrow, title, intro, crumbs = [], children }: {
  eyebrow?: string; title: string; intro?: React.ReactNode; crumbs?: Crumb[]; children?: React.ReactNode;
}) {
  return (
    <section className="relative overflow-hidden border-b border-sand">
      <div className="sv-blob-peach -right-24 -top-24 h-72 w-72" aria-hidden="true" />
      <div className="sv-blob-sage -bottom-28 right-40 h-56 w-56" aria-hidden="true" />
      <div className="sv-container relative py-14 sm:py-20">
        {crumbs.length > 0 && (
          <nav aria-label="Breadcrumb" className="mb-6">
            <ol className="flex flex-wrap items-center gap-1.5 text-sm text-muted">
              <li><Link href="/" className="hover:text-navy">Home</Link></li>
              {crumbs.map(crumb => (
                <li key={crumb.label} className="flex items-center gap-1.5">
                  <ChevronRight size={14} aria-hidden="true" />
                  {crumb.href ? <Link href={crumb.href} className="hover:text-navy">{crumb.label}</Link> : <span aria-current="page" className="text-navy">{crumb.label}</span>}
                </li>
              ))}
            </ol>
          </nav>
        )}
        {eyebrow && <p className="sv-eyebrow">{eyebrow}</p>}
        <h1 className="mt-3 max-w-4xl text-4xl font-extrabold leading-[1.08] tracking-tight text-navy sm:text-5xl">{title}</h1>
        {intro && <div className="mt-5 max-w-3xl text-lg leading-8 text-muted">{intro}</div>}
        {children && <div className="mt-8 flex flex-wrap gap-3">{children}</div>}
      </div>
    </section>
  );
}

export function SectionHeading({ eyebrow, title, intro, align = "left" }: { eyebrow?: string; title: string; intro?: string; align?: "left" | "center" }) {
  return (
    <div className={align === "center" ? "mx-auto max-w-3xl text-center" : "max-w-3xl"}>
      {eyebrow && <p className="sv-eyebrow">{eyebrow}</p>}
      <h2 className="mt-3 text-3xl font-extrabold leading-tight tracking-tight text-navy sm:text-4xl">{title}</h2>
      {intro && <p className="mt-4 text-base leading-8 text-muted">{intro}</p>}
    </div>
  );
}
