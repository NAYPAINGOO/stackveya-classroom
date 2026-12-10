import { saveChecklistItem } from "@/app/projects/[id]/launch/actions";
import { checklistProgress, type ChecklistItem, type ChecklistRow } from "@/lib/deployment";

export function LaunchChecklist({ items, rows, projectId, editable = true }: {
  items: readonly ChecklistItem[]; rows: ChecklistRow[]; projectId: string; editable?: boolean;
}) {
  const progress = checklistProgress(items, rows);
  const saved = new Map(rows.map(row => [row.item_key, row]));
  return <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
    <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-xl font-bold">Your progress checklist</h2><span className="rounded-full bg-indigo-50 px-3 py-1 text-sm font-bold text-indigo-700">{progress.completed}/{progress.total} complete</span></div>
    <div role="progressbar" aria-label="Checklist completion" aria-valuenow={progress.percentage} aria-valuemin={0} aria-valuemax={100} className="mt-5 h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-teal-500 transition-all" style={{ width: `${progress.percentage}%` }}/></div>
    <p className="mt-3 text-xs text-slate-500">Checks are self-reported. Mark an item only after you have actually tested or completed it.</p>
    <div className="mt-6 space-y-4">{items.map((item, index) => {
      const row = saved.get(item.key);
      return <form key={item.key} action={saveChecklistItem} className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4 sm:p-5">
        <input type="hidden" name="project_id" value={projectId}/><input type="hidden" name="item_key" value={item.key}/>
        <div className="flex items-start gap-3"><input aria-label={`Completed: ${item.title}`} id={`check-${item.key}`} name="completed" type="checkbox" defaultChecked={row?.completed ?? false} disabled={!editable} className="mt-1 size-4 accent-teal-600"/><div className="min-w-0 flex-1"><label htmlFor={`check-${item.key}`} className="font-semibold text-slate-800">{index + 1}. {item.title}</label><p className="mt-1 text-sm leading-6 text-slate-600">{item.guidance}</p><label className="mt-3 block text-xs font-semibold text-slate-600" htmlFor={`notes-${item.key}`}>Test evidence / notes (optional)</label><textarea id={`notes-${item.key}`} name="notes" rows={2} maxLength={1000} defaultValue={row?.notes ?? ""} disabled={!editable} className="input-field mt-1 w-full text-sm" placeholder="What did you test or learn?"/></div></div>
        {editable && <div className="mt-3 flex justify-end"><button type="submit" className="rounded-lg border border-indigo-200 bg-white px-4 py-2 text-xs font-bold text-indigo-700 hover:bg-indigo-50">Save this item</button></div>}
      </form>;
    })}</div>
  </section>;
}
