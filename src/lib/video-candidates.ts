/**
 * Pure selection logic for the multi-candidate lesson player.
 * Kept free of React/DOM so it can be unit-tested.
 *
 * Rules:
 * - The first candidate that has not failed this session is shown by default,
 *   unless the learner previously chose another candidate (remembered per session).
 * - A candidate is only marked failed when the YouTube IFrame Player API reports
 *   an error, or the learner tells us it does not play. We never auto-advance:
 *   the learner must press "Try another video".
 */

/** YouTube IFrame Player API onError codes that mean "this video cannot play here". */
export const UNPLAYABLE_ERROR_CODES = [2, 5, 100, 101, 150, 153] as const;

export function describePlayerError(code: number): string {
  switch (code) {
    case 2: return "The video ID was rejected by the player.";
    case 5: return "The video could not be played in this browser's HTML5 player.";
    case 100: return "The video was removed or made private.";
    case 101: case 150: return "The owner does not allow this video to be played on other websites.";
    case 153: return "The player could not confirm which website it is embedded on.";
    default: return `The player reported error ${code}.`;
  }
}

export function isUnplayableError(code: number): boolean {
  return (UNPLAYABLE_ERROR_CODES as readonly number[]).includes(code);
}

export function initialCandidate(ids: string[], remembered: string | null, failed: readonly string[]): string | null {
  if (remembered && ids.includes(remembered) && !failed.includes(remembered)) return remembered;
  return ids.find(id => !failed.includes(id)) ?? null;
}

/** Next candidate after `current` that has not failed (wrapping round); null when none remain. */
export function nextCandidate(ids: string[], current: string | null, failed: readonly string[]): string | null {
  if (!ids.length) return null;
  const start = current ? ids.indexOf(current) : -1;
  for (let step = 1; step <= ids.length; step++) {
    const id = ids[(start + step + ids.length) % ids.length];
    if (id !== current && !failed.includes(id)) return id;
  }
  return null;
}

export function allFailed(ids: string[], failed: readonly string[]): boolean {
  return ids.length === 0 || ids.every(id => failed.includes(id));
}

export type StoredVideoState = { selected: string | null; failed: string[] };

export function storageKey(lessonSlug: string) { return `stackveya:video:${lessonSlug}`; }

export function parseStoredState(raw: string | null, ids: string[]): StoredVideoState {
  try {
    const value = raw ? JSON.parse(raw) as Partial<StoredVideoState> : {};
    const selected = typeof value.selected === "string" && ids.includes(value.selected) ? value.selected : null;
    const failed = Array.isArray(value.failed) ? value.failed.filter((id): id is string => typeof id === "string" && ids.includes(id)) : [];
    return { selected, failed };
  } catch {
    return { selected: null, failed: [] };
  }
}
