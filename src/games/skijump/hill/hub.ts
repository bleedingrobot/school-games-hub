/**
 * School Games Hub: how the hill talks to the hub page around it (src/games/skijump/SkiJumpGame.tsx), by postMessage on the same
 * site. The hub page owns everything that counts (the maths questions, made and marked on the server, the count of finished
 * goes, and the pupil's save); the game only says what happened and gives what a right answer wins.
 *
 *   game -> hub  { skijump: 1, type: 'ready' }                 the game is up
 *                { type: 'dirty' }                             its save (localStorage skijump.*) changed
 *                { type: 'phase', playing }                    a go is on (true) or a menu is up (false)
 *                { type: 'ask', id, kind }                     a maths moment the game waits on (wax, rescue, star, skis)
 *                { type: 'finish' }                            a go on a hill or an Endless Hills run ended
 *                { type: 'home' } / { type: 'goals' }          the menu's Hub and Goals buttons
 *                { type: 'sound', on }                         the menu's sound button
 *   hub -> game  { type: 'answer', id, right }                 the answer to an 'ask'
 *                { type: 'pause', on }                         a question or card is up: the game waits
 *                { type: 'sound', on }                         the hub's sound switch
 *                { type: 'today', today, newHills }            the NZ date, and new hills allowed today (null: no limit)
 */
const page = typeof window === 'undefined' ? null : window;
const HUB = page && page.parent !== page ? page.parent : null;
/** Every key the game keeps starts with this (the hub saves them for the pupil). */
export const SAVE_PREFIX = 'skijump.';

export type Moment = 'wax' | 'rescue' | 'star' | 'skis';
interface Handlers { pause?: (on: boolean) => void; sound?: (on: boolean) => void; today?: (today: string, newHills: number | null) => void }

let nextId = 1;
const waiting = new Map<number, (right: boolean | null) => void>();
const handlers: Handlers = {};

export function sendHub(m: Record<string, unknown>): void {
  HUB?.postMessage({ skijump: 1, ...m }, location.origin);
}

/** Ask the hub for a maths moment; resolves true if it was answered right, null if closed with "Not now". Without a hub (the game on its own), false. */
export function askHub(kind: Moment): Promise<boolean | null> {
  if (!HUB) return Promise.resolve(false);
  const id = nextId++;
  return new Promise((resolve) => {
    waiting.set(id, resolve);
    sendHub({ type: 'ask', id, kind });
  });
}

export const onHub = (h: Handlers): void => { Object.assign(handlers, h); };

page?.addEventListener('message', (e: MessageEvent) => {
  const m = e.data as { skijump?: number; type?: string; id?: number; right?: boolean; closed?: boolean; on?: boolean; today?: string; newHills?: number | null } | null;
  if (e.origin !== location.origin || e.source !== HUB || !m || m.skijump !== 1) return;
  if (m.type === 'answer' && typeof m.id === 'number') {
    waiting.get(m.id)?.(m.closed ? null : m.right === true);
    waiting.delete(m.id);
  } else if (m.type === 'pause') handlers.pause?.(m.on === true);
  else if (m.type === 'sound') handlers.sound?.(m.on === true);
  else if (m.type === 'today') handlers.today?.(String(m.today ?? ''), typeof m.newHills === 'number' ? m.newHills : null);
});

/** Keeps one of the game's keys and tells the hub, which reads them itself. */
let dirtyTimer: ReturnType<typeof setTimeout> | undefined;
export function keep(key: string, value: string): void {
  try { localStorage.setItem(SAVE_PREFIX + key, value); } catch { /* A private window: the hub has nothing to read. */ }
  clearTimeout(dirtyTimer);
  dirtyTimer = setTimeout(() => sendHub({ type: 'dirty' }), 600);
}
export const kept = (key: string): string | null => { try { return localStorage.getItem(SAVE_PREFIX + key); } catch { return null; } };
