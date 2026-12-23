/**
 * School Games Hub: how Moon Touchdown talks to the hub page around it (src/games/moon/MoonGame.tsx), by postMessage on
 * the same site. The hub page owns everything that counts (the maths questions, made and marked on the server, and the
 * pupil's save); the game only says what happened and gives what a right answer wins.
 *
 *   game -> hub  { moon: 1, type: 'ready' }                    the game is up
 *                { moon: 1, type: 'dirty' }                    its save (localStorage g499:moon-touchdown:*) changed
 *                { moon: 1, type: 'phase', phase, card }       pick / ready / flying / landed, and whether a card is open
 *                { moon: 1, type: 'ask', id, kind }            a maths moment the game waits on (fuel, rescue, paint)
 *                { moon: 1, type: 'home' } / { type: 'goals' } the rail's Hub and Goals buttons
 *   hub -> game  { moon: 1, type: 'answer', id, right }        the answer to an 'ask'
 *                { moon: 1, type: 'pause', on }                a question or card is up: the flight waits
 *                { moon: 1, type: 'sound', on }                the hub's sound switch
 *                { moon: 1, type: 'limit', newSites, today }   new sites allowed today (null = no limit) and today's NZ date
 */
const HUB = window.parent !== window ? window.parent : null;
/** Every key the game keeps starts with this (the hub saves them for the pupil). */
export const SAVE_PREFIX = 'g499:moon-touchdown:';

export type HubKind = 'fuel' | 'rescue' | 'paint';

/** The last question was closed without an answer ("Not now"): the gold button stays. */
export let closed = false;
let nextId = 1;
const waiting = new Map<number, (right: boolean) => void>();
const handlers: { pause?: (on: boolean) => void; sound?: (on: boolean) => void; limit?: (newSites: number | null, today: string | null) => void } = {};

export const inHub = (): boolean => HUB !== null;

export function sendHub(m: Record<string, unknown>): void {
  if (HUB) HUB.postMessage({ moon: 1, ...m }, location.origin);
}

/** Ask the hub for a maths moment; true if it was answered right. Without a hub (the game on its own), always false. */
export function askHub(kind: HubKind): Promise<boolean> {
  if (!HUB) return Promise.resolve(false);
  const id = nextId++;
  return new Promise((resolve) => {
    waiting.set(id, resolve);
    sendHub({ type: 'ask', id, kind });
  });
}

export function onHub(h: typeof handlers): void {
  Object.assign(handlers, h);
}

window.addEventListener('message', (e: MessageEvent) => {
  const m = e.data as { moon?: number; type?: string; id?: number; right?: boolean; closed?: boolean; on?: boolean; newSites?: unknown; today?: unknown } | null;
  if (e.origin !== location.origin || e.source !== HUB || !m || m.moon !== 1) return;
  if (m.type === 'answer' && typeof m.id === 'number') {
    closed = m.closed === true;
    waiting.get(m.id)?.(m.right === true);
    waiting.delete(m.id);
  } else if (m.type === 'pause') handlers.pause?.(m.on === true);
  else if (m.type === 'sound') handlers.sound?.(m.on === true);
  else if (m.type === 'limit') handlers.limit?.(typeof m.newSites === 'number' ? m.newSites : null, typeof m.today === 'string' ? m.today : null);
});

// The save: tell the hub (soon after) when any of the game's keys change; it reads them itself.
let dirtyTimer = 0;
const dirty = () => {
  window.clearTimeout(dirtyTimer);
  dirtyTimer = window.setTimeout(() => sendHub({ type: 'dirty' }), 1200);
};
const setItem = Storage.prototype.setItem;
const removeItem = Storage.prototype.removeItem;
Storage.prototype.setItem = function (this: Storage, k: string, v: string) {
  setItem.call(this, k, v);
  if (this === window.localStorage && String(k).startsWith(SAVE_PREFIX)) dirty();
};
Storage.prototype.removeItem = function (this: Storage, k: string) {
  removeItem.call(this, k);
  if (this === window.localStorage && String(k).startsWith(SAVE_PREFIX)) dirty();
};
