"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { BrandMark } from "@/components/site/brand";

export const mainNav = [
  { href: "/", label: "Home" },
  { href: "/learning-path", label: "Learning Path" },
  { href: "/tools", label: "Tools & Technologies" },
  { href: "/playground", label: "Playground" },
  { href: "/pbl-projects", label: "PBL Projects" },
  { href: "/resources", label: "Resources" },
  { href: "/about", label: "About" },
] as const;

function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}

export function SiteHeader() {
  const pathname = usePathname() ?? "/";
  const [open, setOpen] = useState(false);
  useEffect(() => { setOpen(false); }, [pathname]);
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className="sticky top-0 z-40 border-b border-sand/80 bg-cream/90 backdrop-blur">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:rounded-full focus:bg-navy focus:px-4 focus:py-2 focus:text-white">Skip to content</a>
      <div className="sv-container flex h-[76px] items-center justify-between gap-6">
        <BrandMark />
        <nav aria-label="Main navigation" className="hidden items-center gap-1 xl:flex">
          {mainNav.map(item => (
            <Link key={item.href} href={item.href} aria-current={isActive(pathname, item.href) ? "page" : undefined}
              className={`whitespace-nowrap rounded-full px-3.5 py-2 text-sm font-semibold transition-colors ${isActive(pathname, item.href) ? "bg-surface text-navy shadow-sm" : "text-[#4A4E57] hover:text-navy"}`}>
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="hidden items-center gap-3 xl:flex">
          <Link href="/sign-in" className="px-2 text-sm font-semibold text-navy hover:text-terracotta-dark">Sign In</Link>
          <Link href="/sign-up" className="btn-primary !py-2.5 text-sm">Get Started</Link>
        </div>
        <button type="button" className="grid h-11 w-11 place-items-center rounded-full border border-sand bg-surface text-navy xl:hidden"
          aria-expanded={open} aria-controls="mobile-menu" aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen(v => !v)}>
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>
      {open && (
        <div id="mobile-menu" className="border-t border-sand bg-cream xl:hidden">
          <nav aria-label="Mobile navigation" className="sv-container flex flex-col gap-1 py-4">
            {mainNav.map(item => (
              <Link key={item.href} href={item.href} aria-current={isActive(pathname, item.href) ? "page" : undefined}
                className={`rounded-2xl px-4 py-3 text-base font-semibold ${isActive(pathname, item.href) ? "bg-surface text-navy" : "text-[#4A4E57]"}`}>
                {item.label}
              </Link>
            ))}
            <div className="mt-3 grid grid-cols-2 gap-3 border-t border-sand pt-4">
              <Link href="/sign-in" className="btn-tertiary">Sign In</Link>
              <Link href="/sign-up" className="btn-primary">Get Started</Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
