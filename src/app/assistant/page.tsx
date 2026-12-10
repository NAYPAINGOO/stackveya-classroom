import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { aiConfigured } from "@/lib/ai/provider";
import { WorkspaceShell } from "@/components/workspace-shell";
import { AssistantForm } from "@/components/assistant-form";

export const metadata: Metadata = { title: "AI Learning Assistant" };

export default async function AssistantPage() {
  const { supabase, user } = await requireUser();
  const { data: projects } = await supabase.from("projects").select("id,name").eq("user_id", user.id).eq("status", "active").order("updated_at", { ascending: false });
  return (
    <WorkspaceShell title="AI Learning Assistant" subtitle="Get help understanding terms, tools, code and bugs. The assistant starts from what you have tried, gives hints before answers, and helps you check the result yourself.">
      {projects?.length ? <AssistantForm projects={projects} aiAvailable={aiConfigured()} /> : (
        <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-10 text-center"><p className="font-semibold">Create an active project first</p><p className="mt-1 text-sm text-slate-500">The assistant links help to a project so your AI allowance and journal stay organised.</p><Link href="/projects/new" className="primary-btn mt-5">Create a project</Link></div>
      )}
    </WorkspaceShell>
  );
}
