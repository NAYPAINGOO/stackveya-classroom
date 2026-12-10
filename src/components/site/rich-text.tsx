import Link from "next/link";
import { getTool } from "@/content/tools";
import { toolRole } from "@/content/tools";

/** Renders text where `backticks` become inline code. */
export function RichText({ text }: { text: string }) {
  const parts = text.split(/(`[^`]+`)/g);
  return <>{parts.map((part, i) => part.startsWith("`") && part.endsWith("`")
    ? <code key={i} className="rounded-md bg-pale px-1.5 py-0.5 font-mono text-[0.85em] text-navy">{part.slice(1, -1)}</code>
    : <span key={i}>{part}</span>)}</>;
}

export function ToolChip({ slug, showRole = false }: { slug: string; showRole?: boolean }) {
  const tool = getTool(slug);
  if (!tool) return null;
  const role = toolRole(slug);
  return (
    <Link href={`/tools/${slug}`} className="inline-flex items-center gap-1.5 rounded-full border border-sand bg-surface px-3 py-1.5 text-sm font-semibold text-navy transition hover:border-terracotta hover:text-terracotta-dark">
      {tool.name}
      {showRole && role === "primary" && <span className="rounded-full bg-terracotta-dark px-1.5 text-[10px] font-bold uppercase text-white">Primary</span>}
    </Link>
  );
}

export function RoleBadge({ role }: { role: "primary" | "alternative" | "supporting" }) {
  const styles = { primary: "bg-terracotta-dark text-white", alternative: "bg-sage text-ink", supporting: "bg-pale text-navy border border-sand" };
  const labels = { primary: "Primary", alternative: "Alternative", supporting: "Supporting" };
  return <span className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide ${styles[role]}`}>{labels[role]}</span>;
}
