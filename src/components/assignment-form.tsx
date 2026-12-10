import { stages } from "@/content/stages";
import { pblMilestones } from "@/content/practices";
import { DueDateInput } from "@/components/due-date-input";
import { saveAssignment } from "@/app/lecturer/assignments/actions";

export type AssignmentValues = {
  id?: string; title?: string; instructions?: string; learning_outcome?: string; required_evidence?: string; rubric?: string;
  stage_number?: number | null; milestone_key?: string | null; due_at?: string | null; audience?: string; grading_enabled?: boolean; allow_files?: boolean;
};

export function AssignmentForm({ cohortId, students, values = {}, targets = [] }: { cohortId: string; students: { user_id: string; label: string }[]; values?: AssignmentValues; targets?: string[] }) {
  const editing = !!values.id;
  return (
    <form action={saveAssignment} className="space-y-4">
      <input type="hidden" name="cohort_id" value={cohortId} />
      {editing && <input type="hidden" name="assignment_id" value={values.id} />}
      <label className="block text-sm font-semibold">Title<input name="title" required minLength={3} maxLength={150} defaultValue={values.title ?? ""} className="input-field mt-1 w-full" /></label>
      <label className="block text-sm font-semibold">Instructions<textarea name="instructions" required minLength={10} maxLength={6000} rows={5} defaultValue={values.instructions ?? ""} className="input-field mt-1 w-full font-normal" /></label>
      <div className="grid gap-4 md:grid-cols-2">
        <label className="block text-sm font-semibold">Learning outcome<textarea name="learning_outcome" maxLength={1000} rows={2} defaultValue={values.learning_outcome ?? ""} className="input-field mt-1 w-full font-normal" placeholder="Students will be able to…" /></label>
        <label className="block text-sm font-semibold">Required evidence<textarea name="required_evidence" maxLength={2000} rows={2} defaultValue={values.required_evidence ?? ""} className="input-field mt-1 w-full font-normal" placeholder="e.g. ERD image + link to SQL file" /></label>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        <label className="block text-sm font-semibold">Learning stage<select name="stage_number" defaultValue={values.stage_number ?? ""} className="input-field mt-1 w-full"><option value="">None</option>{stages.map(s => <option key={s.number} value={s.number}>{s.number}. {s.shortTitle}</option>)}</select></label>
        <label className="block text-sm font-semibold">PBL milestone<select name="milestone_key" defaultValue={values.milestone_key ?? ""} className="input-field mt-1 w-full"><option value="">None</option>{pblMilestones.map((m, i) => <option key={m.key} value={m.key}>{i + 1}. {m.title}</option>)}</select></label>
        <DueDateInput name="due_at" defaultValue={values.due_at} />
      </div>
      <label className="block text-sm font-semibold">Rubric <span className="font-normal text-slate-500">(optional)</span><textarea name="rubric" maxLength={4000} rows={3} defaultValue={values.rubric ?? ""} className="input-field mt-1 w-full font-normal" placeholder={"Criteria and levels, e.g.\nERD correctness — 40%\nNormalisation — 30%\nExplanation — 30%"} /></label>
      <fieldset className="rounded-2xl border border-slate-200 p-4">
        <legend className="px-1 text-sm font-semibold">Assign to</legend>
        <label className="mr-4 inline-flex items-center gap-2 text-sm"><input type="radio" name="audience" value="class" defaultChecked={(values.audience ?? "class") === "class"} className="accent-[#AE6F58]" />Whole class</label>
        <label className="inline-flex items-center gap-2 text-sm"><input type="radio" name="audience" value="selected" defaultChecked={values.audience === "selected"} className="accent-[#AE6F58]" />Selected students</label>
        {students.length > 0 ? <div className="mt-3 grid gap-1 sm:grid-cols-2">{students.map(s => <label key={s.user_id} className="flex items-center gap-2 text-sm"><input type="checkbox" name="targets" value={s.user_id} defaultChecked={targets.includes(s.user_id)} className="accent-[#AE6F58]" />{s.label}</label>)}</div>
          : <p className="mt-2 text-xs text-slate-500">No students have joined this class yet.</p>}
        <p className="mt-2 text-xs text-slate-500">Ticked students are used only when “Selected students” is chosen.</p>
      </fieldset>
      <div className="flex flex-wrap gap-5 text-sm">
        <label className="inline-flex items-center gap-2"><input type="checkbox" name="allow_files" defaultChecked={values.allow_files ?? true} className="accent-[#AE6F58]" />Allow file uploads</label>
        <label className="inline-flex items-center gap-2"><input type="checkbox" name="grading_enabled" defaultChecked={values.grading_enabled ?? false} className="accent-[#AE6F58]" />Record a grade when reviewing</label>
      </div>
      <div className="flex flex-wrap gap-3">
        {editing ? <button className="primary-btn">Save changes</button> : <>
          <button name="intent" value="draft" className="btn-tertiary">Save as draft</button>
          <button name="intent" value="publish" className="primary-btn">Publish to students</button>
        </>}
      </div>
    </form>
  );
}
