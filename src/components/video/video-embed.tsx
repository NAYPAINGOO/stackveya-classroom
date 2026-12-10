"use client";

import { useEffect, useRef, useState } from "react";
import { useFrameFocus } from "@/lib/use-frame-focus";
import { AlertTriangle, ExternalLink, Flag, PlayCircle, RefreshCw } from "lucide-react";
import { reportVideo } from "@/app/videos/actions";
import {
  allFailed, describePlayerError, initialCandidate, isUnplayableError, nextCandidate,
  parseStoredState, storageKey, type StoredVideoState,
} from "@/lib/video-candidates";

export type EmbedVideo = {
  id: string; youtubeId: string | null; title: string; creator: string; channelUrl: string; url: string; embed: string | null;
  status: "verified" | "needs-review"; checkedOn: string; format: "short" | "extended"; note?: string; focus?: string; objective: string; followUp: string;
};

/* Minimal typing for the YouTube IFrame Player API (https://developers.google.com/youtube/iframe_api_reference). */
type YTPlayer = { destroy(): void };
type YTNamespace = { Player: new (el: HTMLElement, opts: Record<string, unknown>) => YTPlayer };
declare global { interface Window { YT?: YTNamespace; onYouTubeIframeAPIReady?: () => void } }

const API_SRC = "https://www.youtube.com/iframe_api";
let apiPromise: Promise<YTNamespace> | null = null;
/** Loads the official IFrame Player API once, only after the learner presses Play. */
function loadYouTubeApi(): Promise<YTNamespace> {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  if (apiPromise) return apiPromise;
  apiPromise = new Promise<YTNamespace>((resolve, reject) => {
    const previous = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => { previous?.(); if (window.YT?.Player) resolve(window.YT); };
    const script = document.createElement("script");
    script.src = API_SRC; script.async = true;
    script.onerror = () => { apiPromise = null; reject(new Error("api-blocked")); };
    document.head.appendChild(script);
    window.setTimeout(() => { if (!window.YT?.Player) { apiPromise = null; reject(new Error("api-timeout")); } }, 10000);
  });
  return apiPromise;
}

function readState(slug: string, ids: string[]): StoredVideoState {
  try { return parseStoredState(window.sessionStorage.getItem(storageKey(slug)), ids); } catch { return { selected: null, failed: [] }; }
}
function writeState(slug: string, state: StoredVideoState) {
  try { window.sessionStorage.setItem(storageKey(slug), JSON.stringify(state)); } catch { /* storage unavailable: selection is not remembered */ }
}

/**
 * Lesson-level player with an ordered list of verified candidates.
 * - Click-to-load: nothing is requested from YouTube until the learner presses Play.
 * - Uses the IFrame Player API (privacy-enhanced youtube-nocookie host) so that
 *   unplayable videos raise onError; the learner is told and chooses "Try another video".
 *   There is no automatic rotation.
 * - If the API script cannot load, a plain iframe is used and the learner is told
 *   that problems cannot be detected automatically.
 * - The chosen candidate and any failures are remembered for this browser session.
 */
export function LessonVideoPlayer({ lessonSlug, candidates, contactEmail }: { lessonSlug: string; candidates: EmbedVideo[]; contactEmail?: string }) {
  const playable = candidates.filter(c => c.embed && c.youtubeId);
  const ids = playable.map(c => c.id);
  const idsKey = ids.join("|");
  const [state, setState] = useState<StoredVideoState>({ selected: null, failed: [] });
  const [hydrated, setHydrated] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [mode, setMode] = useState<"api" | "plain">("api");
  const [error, setError] = useState<string | null>(null);
  const holder = useRef<HTMLDivElement>(null);
  const player = useRef<YTPlayer | null>(null);
  const frameBox = useRef<HTMLDivElement>(null);
  const frameFocused = useFrameFocus(frameBox);

  useEffect(() => { setState(readState(lessonSlug, idsKey ? idsKey.split("|") : [])); setHydrated(true); }, [lessonSlug, idsKey]);

  // Within a session an explicitly selected video stays selected even after it fails, so the
  // learner sees the error and chooses what to do; we never switch videos on their behalf.
  const currentId = state.selected && ids.includes(state.selected) && !allFailed(ids, state.failed)
    ? state.selected : initialCandidate(ids, state.selected, state.failed);
  const current = playable.find(c => c.id === currentId) ?? null;
  const exhausted = hydrated && allFailed(ids, state.failed);

  // Functional updates: the onError callback is created once per player and must not see stale state.
  function update(fn: (prev: StoredVideoState) => StoredVideoState) {
    setState(prev => { const next = fn(prev); writeState(lessonSlug, next); return next; });
  }
  function select(id: string) { setError(null); setLoaded(false); update(prev => ({ ...prev, selected: id })); }
  function markFailed(id: string, message: string) {
    setError(message);
    update(prev => ({ selected: id, failed: prev.failed.includes(id) ? prev.failed : [...prev.failed, id] }));
  }
  function tryAnother() {
    if (!current) return;
    const from = current.id;
    setError(null); setLoaded(false);
    update(prev => {
      const failed = prev.failed.includes(from) ? prev.failed : [...prev.failed, from];
      return { selected: nextCandidate(ids, from, failed), failed };
    });
  }
  function resetChoices() { setError(null); setLoaded(false); update(() => ({ selected: null, failed: [] })); }

  useEffect(() => {
    if (!loaded || !current || mode !== "api" || !holder.current) return;
    let cancelled = false;
    const target = document.createElement("div");
    holder.current.replaceChildren(target);
    loadYouTubeApi().then(YT => {
      if (cancelled) return;
      player.current = new YT.Player(target, {
        host: "https://www.youtube-nocookie.com",
        videoId: current.youtubeId,
        width: "100%", height: "100%",
        playerVars: { rel: 0, playsinline: 1, origin: window.location.origin },
        events: {
          onError: (event: { data: number }) => {
            if (isUnplayableError(event.data)) markFailed(current.id, describePlayerError(event.data));
            else setError(describePlayerError(event.data));
          },
        },
      });
    }).catch(() => { if (!cancelled) setMode("plain"); });
    return () => { cancelled = true; try { player.current?.destroy(); } catch { /* already gone */ } player.current = null; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loaded, current?.id, mode]);

  if (!playable.length || exhausted) {
    return (
      <div role="status" className="rounded-3xl border-2 border-dashed border-[#C9BFB5] bg-pale p-6 text-center" data-testid="no-video">
        <AlertTriangle size={40} className="mx-auto text-terracotta" aria-hidden="true" />
        <p className="mt-3 text-lg font-bold text-navy">No currently verified embeddable video</p>
        <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-muted">
          {playable.length ? "None of this lesson's videos would play in this browser session. " : ""}
          The written steps and official resources on this page cover the lesson. The lesson is not marked complete automatically.
        </p>
        {playable.length > 0 && <div className="mt-4 flex flex-wrap justify-center gap-3">
          {playable.map(c => <a key={c.id} href={c.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-sm font-semibold text-terracotta-dark underline">Watch “{c.title}” on YouTube<ExternalLink size={13} /><span className="sr-only">(opens in a new tab)</span></a>)}
        </div>}
        {playable.length > 0 && <button type="button" onClick={resetChoices} className="btn-tertiary mt-4 !py-2 text-sm"><RefreshCw size={14} />Try the videos again</button>}
        {playable[0] && <div className="mt-4 text-left"><ReportVideo videoId={playable[0].id} title={playable[0].title} contactEmail={contactEmail} /></div>}
      </div>
    );
  }
  if (!current) return null;

  return (
    <figure className="overflow-hidden rounded-3xl border border-sand bg-surface" data-testid="lesson-player" data-video-id={current.id}>
      {loaded ? (
        <div ref={frameBox} className={`aspect-video bg-navy ${frameFocused ? "outline outline-3 outline-offset-[-3px] outline-peach" : ""}`}>
          {mode === "api" ? <div ref={holder} className="h-full w-full [&>iframe]:h-full [&>iframe]:w-full" /> : (
            <iframe className="h-full w-full" src={`${current.embed}?rel=0`} title={`${current.title} — ${current.creator}`} loading="lazy"
              allow="accelerometer; encrypted-media; gyroscope; picture-in-picture" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />
          )}
        </div>
      ) : (
        <button type="button" onClick={() => setLoaded(true)} className="group grid aspect-video w-full place-items-center bg-navy p-6 text-center text-white">
          <span>
            <PlayCircle size={52} className="mx-auto text-peach transition group-hover:scale-110" aria-hidden="true" />
            <span className="mt-3 block text-lg font-bold">Play video</span>
            <span className="mt-1 block text-xs text-white/70">Loads the YouTube player (privacy-enhanced mode) only when you press Play</span>
          </span>
        </button>
      )}

      {(error || mode === "plain") && loaded && (
        <div role="alert" className="flex flex-wrap items-center gap-3 border-b border-sand bg-amber-50 px-5 py-3 text-sm text-amber-900">
          <AlertTriangle size={16} aria-hidden="true" />
          <span className="flex-1">{error ? `This video can't play here. ${error}` : "Playback problems can't be detected automatically in this browser. If the player shows an error, choose another video."}</span>
          {ids.length > 1 && <button type="button" onClick={tryAnother} className="primary-btn !px-3 !py-1.5 text-xs">Try another video</button>}
        </div>
      )}

      <figcaption className="space-y-2 p-5 text-sm">
        {ids.length > 1 && (
          <div className="flex flex-wrap items-center gap-2">
            <label htmlFor={`pick-${lessonSlug}`} className="text-xs font-bold uppercase tracking-wide text-muted">Video {ids.indexOf(current.id) + 1} of {ids.length}</label>
            <select id={`pick-${lessonSlug}`} value={current.id} onChange={e => select(e.target.value)} className="input-field !py-1 text-sm">
              {playable.map((c, i) => <option key={c.id} value={c.id}>{i === 0 ? "Main: " : "Alternate: "}{c.title}{state.failed.includes(c.id) ? " (didn't play)" : ""}</option>)}
            </select>
            {!error && <button type="button" onClick={tryAnother} className="inline-flex items-center gap-1 text-xs font-semibold text-terracotta-dark underline"><RefreshCw size={12} />Try another video</button>}
          </div>
        )}
        <div className="flex flex-wrap items-center gap-2">
          {current.format === "extended" && <span className="rounded-full bg-peach px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide text-navy">Extended tutorial</span>}
          <span className="rounded-full bg-teal-100 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide text-teal-800">Embedding confirmed {current.checkedOn}</span>
        </div>
        <p className="font-bold text-navy">{current.title}</p>
        <p className="text-muted">Video by <a href={current.channelUrl} target="_blank" rel="noopener noreferrer" className="font-semibold text-terracotta-dark underline">{current.creator}</a> on YouTube. StackVeya does not own or host this video.</p>
        <p className="text-ink"><strong>Watch for:</strong> {current.objective}</p>
        {current.focus && <p className="text-ink"><strong>Long course: focus on</strong> {current.focus}</p>}
        {current.note && <p className="rounded-xl bg-pale p-3 text-ink">{current.note}</p>}
        <p className="text-ink"><strong>After watching:</strong> {current.followUp}</p>
        <div className="flex flex-wrap items-center gap-4 pt-1">
          <a href={current.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-semibold text-terracotta-dark underline">Watch on YouTube<ExternalLink size={13} /><span className="sr-only">(opens in a new tab)</span></a>
          <ReportVideo key={current.id} videoId={current.id} title={current.title} contactEmail={contactEmail} />
        </div>
      </figcaption>
    </figure>
  );
}

function ReportVideo({ videoId, title, contactEmail }: { videoId: string; title: string; contactEmail?: string }) {
  const [open, setOpen] = useState(false);
  const [state, setState] = useState<{ kind: "idle" | "sending" | "done" | "guest" | "error"; message?: string }>({ kind: "idle" });
  async function submit(formData: FormData) {
    setState({ kind: "sending" });
    const result = await reportVideo({ videoId, reason: String(formData.get("reason") ?? ""), details: String(formData.get("details") ?? "") });
    if (result.ok) setState({ kind: "done", message: "Thanks. An administrator will review this video." });
    else if (result.guest) setState({ kind: "guest" });
    else setState({ kind: "error", message: result.error });
  }
  if (!open) return <button type="button" onClick={() => setOpen(true)} className="inline-flex items-center gap-1 text-xs font-semibold text-muted hover:text-navy"><Flag size={13} />Report a problem with this video</button>;
  return (
    <div className="w-full rounded-2xl border border-sand p-4">
      {state.kind === "done" ? <p role="status" className="text-sm text-teal-800">{state.message}</p>
        : state.kind === "guest" ? (
          <p className="text-sm text-ink">Sign in to send a report from StackVeya{contactEmail ? <>, or <a className="font-semibold text-terracotta-dark underline" href={`mailto:${contactEmail}?subject=${encodeURIComponent(`Broken video: ${title}`)}&body=${encodeURIComponent(`Video id: ${videoId}`)}`}>email the StackVeya team</a></> : ", or tell your lecturer"}.</p>
        ) : (
          <form action={submit} className="space-y-2">
            <label className="block text-sm font-semibold">What is wrong?
              <select name="reason" className="input-field mt-1 w-full text-sm" defaultValue="unavailable">
                <option value="unavailable">Video unavailable, private or deleted</option>
                <option value="embed_blocked">Player does not load</option>
                <option value="outdated">Content is outdated</option>
                <option value="wrong_content">Not relevant to this lesson</option>
                <option value="other">Other</option>
              </select>
            </label>
            <label className="block text-sm font-semibold">Details (optional)<textarea name="details" maxLength={500} rows={2} className="input-field mt-1 w-full text-sm" /></label>
            {state.kind === "error" && <p role="alert" className="text-sm text-rose-800">{state.message}</p>}
            <div className="flex gap-2"><button className="primary-btn !px-4 !py-2 text-sm" disabled={state.kind === "sending"}>{state.kind === "sending" ? "Sending…" : "Send report"}</button><button type="button" className="btn-tertiary !px-4 !py-2 text-sm" onClick={() => setOpen(false)}>Cancel</button></div>
          </form>
        )}
    </div>
  );
}
