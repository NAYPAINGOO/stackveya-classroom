"use client";

import { useState } from "react";

/** datetime-local in the user's time zone, submitted as an ISO string with offset so the server stores the right instant. */
export function DueDateInput({ name, defaultValue }: { name: string; defaultValue?: string | null }) {
  const toLocal = (iso?: string | null) => {
    if (!iso) return "";
    const d = new Date(iso);
    const pad = (n: number) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  };
  const [local, setLocal] = useState(toLocal(defaultValue));
  const iso = local ? new Date(local).toISOString() : "";
  return (
    <label className="block text-sm font-semibold">Due date <span className="font-normal text-slate-500">(optional, your local time)</span>
      <input type="datetime-local" value={local} onChange={e => setLocal(e.target.value)} className="input-field mt-1 w-full" />
      <input type="hidden" name={name} value={iso} />
    </label>
  );
}
