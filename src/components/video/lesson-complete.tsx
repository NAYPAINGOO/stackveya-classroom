"use client";

import Link from "next/link";
import { useEffect, useState, useTransition } from "react";
import { CheckCircle2, Circle } from "lucide-react";
import { setLessonComplete } from "@/app/videos/actions";

/** Learner-declared completion. YouTube watch time is NOT observed or claimed. */
export function LessonComplete({ lesson }: { lesson: string }) {
  const [state, setState] = useState<{ status: "loading" | "guest" | "ready" | "error"; done?: boolean; message?: string }>({ status: "loading" });
  const [pending, start] = useTransition();
  useEffect(() => {
    let live = true;
    fetch(`/api/lesson-progress?lesson=${encodeURIComponent(lesson)}`, { cache: "no-store" }).then(r => r.json()).then(d => {
      if (!live) return;
      if (!d.signedIn) setState({ status: "guest" });
      else if (d.error) setState({ status: "error", message: d.error });
      else setState({ status: "ready", done: !!d.completed });
    }).catch(() => live && setState({ status: "error", message: "Could not load lesson status." }));
    return () => { live = false; };
  }, [lesson]);

  if (state.status === "loading") return <p className="text-sm text-muted">Loading lesson status…</p>;
  if (state.status === "guest") return <p className="text-sm text-muted"><Link href="/sign-in" className="font-semibold text-terracotta-dark underline">Sign in</Link> to mark this lesson complete.</p>;
  if (state.status === "error") return <p role="alert" className="text-sm text-rose-800">{state.message}</p>;
  return (
    <div>
      <button type="button" disabled={pending} aria-pressed={state.done}
        onClick={() => start(async () => { const r = await setLessonComplete({ lesson, done: !state.done }); setState(r.ok ? { status: "ready", done: !state.done } : { status: "error", message: r.error }); })}
        className={state.done ? "btn-secondary" : "btn-primary"}>
        {state.done ? <CheckCircle2 size={18} /> : <Circle size={18} />}{state.done ? "Lesson completed" : "Mark lesson complete"}
      </button>
      <p className="mt-2 text-xs text-muted">This records that you finished the written steps and activity. StackVeya does not track how much of a YouTube video you watched.</p>
    </div>
  );
}
