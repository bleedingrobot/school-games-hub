/**
 * The two safe ways to call the server again and again. On 26 Nov 2026 the database crashed when every iPad in a class
 * sent a new call before its last one had answered (Ghost Tag, 28 pupils): the calls piled up faster than the database
 * could answer them. Any repeating network call goes through one of these two, never a bare setInterval
 * (scripts/network-timers.test.ts checks).
 *
 * - `pollEvery`: ask on a timer. The next ask waits until the last one has answered, and a failure rests for longer
 *   (with a random extra, so a whole class doesn't come back at the same moment).
 * - `gated`: for calls fired by the game loop or a joystick. One call of each kind at a time; extras while one is out are
 *   skipped (they answer null, which callers treat as "nothing new this time"), and a failure rests before the next.
 */

const busy = new Set<string>();
const restUntil = new Map<string, number>();

/** One `kind` of call at a time, with a `restMs` pause after a failed (thrown or null) answer. */
export async function gated<T>(kind: string, call: () => Promise<T | null>, restMs = 2000): Promise<T | null> {
  if (busy.has(kind) || (restUntil.get(kind) ?? 0) > Date.now()) return null;
  busy.add(kind);
  try {
    const out = await call();
    if (out === null) restUntil.set(kind, Date.now() + restMs);
    return out;
  } catch {
    restUntil.set(kind, Date.now() + restMs);
    return null;
  } finally {
    busy.delete(kind);
  }
}

export type PollOptions = {
  /** Ask straight away as well as on the timer (default true). */
  now?: boolean;
  /** Extra wait after a failure, before a random 0-4 s more (default 4 s). */
  restMs?: number;
  /** Skip asks while the page is hidden (another tab or the iPad asleep); ask again as soon as it shows. Default true. */
  onlyWhenShowing?: boolean;
};

/**
 * Calls `call` every `everyMs`, counting from when the last call answered, so there is never more than one out at once.
 * `call` returning `false` (or throwing) counts as a failure and rests for longer. Returns the way to stop.
 */
export function pollEvery(everyMs: number, call: () => Promise<unknown> | unknown, options: PollOptions = {}): () => void {
  const { now = true, restMs = 4000, onlyWhenShowing = true } = options;
  let stopped = false;
  let running = false;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const hidden = () => onlyWhenShowing && typeof document !== 'undefined' && document.visibilityState === 'hidden';
  const later = (ms: number) => {
    clearTimeout(timer);
    if (!stopped) timer = setTimeout(() => void run(), ms);
  };
  const run = async () => {
    if (stopped || running) return;
    if (hidden()) return later(everyMs);
    running = true;
    let failed = false;
    try {
      failed = (await call()) === false;
    } catch {
      failed = true;
    } finally {
      running = false;
    }
    later(failed ? everyMs + restMs + Math.random() * 4000 : everyMs);
  };
  const back = () => {
    if (!stopped && !running && typeof document !== 'undefined' && document.visibilityState === 'visible') void run();
  };
  if (onlyWhenShowing && typeof document !== 'undefined') document.addEventListener('visibilitychange', back);
  if (now) void run();
  else later(everyMs);
  return () => {
    stopped = true;
    clearTimeout(timer);
    if (onlyWhenShowing && typeof document !== 'undefined') document.removeEventListener('visibilitychange', back);
  };
}
