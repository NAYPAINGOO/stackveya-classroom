import Link from "next/link";
import { cache } from "react";
import { signOut } from "@/app/auth/actions";
import { ClipboardList, BookMarked, BookOpen, Bot, Compass, FolderPlus, GraduationCap, LayoutDashboard, Map, ShieldCheck, Users, Wrench } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { BrandMark } from "@/components/site/brand";

/** Roles for the signed-in user, fetched once per request. */
const currentRoles = cache(async (): Promise<string[]> => {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return [];
    const { data } = await supabase.from("user_roles").select("role").eq("user_id", user.id);
    return (data ?? []).map(r => r.role as string);
  } catch { return []; }
});

export async function WorkspaceShell({ children, title, subtitle, admin }: {
  children: React.ReactNode; title: string; subtitle?: string; admin?: boolean;
}) {
  const roles = await currentRoles();
  const isAdmin = admin ?? roles.includes("admin");
  const isLecturer = roles.includes("lecturer");
  return <div className="min-h-screen bg-cream lg:flex">
    <aside className="border-b border-sand bg-surface px-5 py-5 lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-64 lg:shrink-0 lg:flex-col lg:overflow-y-auto lg:border-b-0 lg:border-r lg:px-5 lg:py-7">
      <BrandMark href="/dashboard" />
      <nav aria-label="Workspace navigation" className="mt-5 flex flex-wrap gap-1 text-sm lg:mt-10 lg:flex-col">
        <NavLink href="/dashboard" icon={<LayoutDashboard size={17}/>} label="Dashboard"/>
        <NavLink href="/learning-path" icon={<Map size={17}/>} label="Learning Path"/>
        <NavLink href="/projects/new" icon={<FolderPlus size={17}/>} label="New project"/>
        <NavLink href="/assignments" icon={<ClipboardList size={17}/>} label="Assignments"/>
        <NavLink href="/assistant" icon={<Bot size={17}/>} label="AI Assistant"/>
        <NavLink href="/journal" icon={<BookMarked size={17}/>} label="AI Usage Journal"/>
        <NavLink href="/tools" icon={<Wrench size={17}/>} label="Tool Library"/>
        <NavLink href="/learn" icon={<BookOpen size={17}/>} label="Lesson library"/>
        <NavLink href="/onboarding" icon={<Compass size={17}/>} label="Preferences"/>
        {isLecturer && <><p className="mt-4 hidden px-3 text-[11px] font-bold uppercase tracking-wider text-slate-500 lg:block">Teaching</p><NavLink href="/lecturer" icon={<Users size={17}/>} label="My classes"/></>}
        {isAdmin && <NavLink href="/admin" icon={<ShieldCheck size={17}/>} label="Admin console"/>}
      </nav>
      <div className="mt-5 flex items-center gap-2 lg:mt-auto lg:flex-col lg:items-stretch lg:pt-6">
        <Link href="/" className="inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-slate-600 hover:bg-pale"><GraduationCap size={16}/>Public site</Link>
        <form action={signOut}><button className="w-full rounded-xl border border-sand px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-pale">Sign out</button></form>
      </div>
    </aside>
    <main id="main" className="min-w-0 flex-1 px-5 py-10 sm:px-9 lg:px-12 lg:py-12"><div className="mx-auto max-w-6xl"><p className="sv-eyebrow">Your development workspace</p><h1 className="mt-3 text-3xl font-extrabold tracking-tight text-navy sm:text-4xl">{title}</h1>{subtitle && <p className="mt-3 max-w-3xl leading-7 text-slate-600">{subtitle}</p>}<div className="mt-9">{children}</div></div></main>
  </div>;
}

function NavLink({ href, icon, label }: { href: string; icon: React.ReactNode; label: string }) {
  return <Link href={href} className="inline-flex items-center gap-2.5 rounded-xl px-3 py-2.5 font-medium text-slate-700 hover:bg-pale hover:text-navy">{icon}{label}</Link>;
}
