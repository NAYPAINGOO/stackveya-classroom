import { notFound } from "next/navigation";
import Link from "next/link";
import { WorkspaceShell } from "@/components/workspace-shell";
import { PromptWorkbench, type ReviewRecord } from "@/components/prompt-workbench";
import { requireUser } from "@/lib/auth";
import { aiConfigured } from "@/lib/ai/provider";
import { evaluatePrompt, type PromptRubric } from "@/lib/prompt-coach";

export default async function PromptCoachPage({ params, searchParams }: {
  params: Promise<{ id: string }>; searchParams: Promise<{ message?: string }>;
}) {
  const { id } = await params;
  const qs = await searchParams;
  const { supabase, user } = await requireUser();
  const { data: project } = await supabase.from("projects").select("id,name,status")
    .eq("id", id).eq("user_id", user.id).maybeSingle();
  if (!project) notFound();
  const { data: iterations } = await supabase.from("prompt_iterations")
    .select("id,version,prompt_text,created_at").eq("project_id", id).eq("user_id", user.id)
    .order("version", { ascending: false }).limit(15);
  const { data: feedback } = iterations?.length
    ? await supabase.from("prompt_feedback").select("iteration_id,rubric,feedback,improved_prompt,source")
      .in("iteration_id", iterations.map(row => row.id)).eq("user_id", user.id)
    : { data: [] };
  const history: ReviewRecord[] = (iterations ?? []).flatMap(row => {
    const review = feedback?.find(f => f.iteration_id === row.id);
    if (!review) return [];
    const rubric = review.rubric as PromptRubric;
    return [{ version: row.version, prompt_text: row.prompt_text, created_at: row.created_at,
      feedback: review.feedback, improved_prompt: review.improved_prompt, source: review.source,
      rubric: rubric?.dimensions?.length === 5 ? rubric : evaluatePrompt(row.prompt_text) }];
  });
  return <WorkspaceShell title="AI Prompt Coach" subtitle={`Project: ${project.name}. Learn to request clearer, safer and more testable website code.`}>
    <Link href={`/projects/${id}`} className="mb-6 inline-block text-sm font-semibold text-indigo-700">← Back to project</Link>
    {project.status === "active" ? <PromptWorkbench projectId={id} history={history} aiEnabled={aiConfigured()} notice={qs.message}/>
      : <p className="rounded-2xl bg-amber-50 p-6 text-amber-900">Restore this project to edit its prompts.</p>}
  </WorkspaceShell>;
}
