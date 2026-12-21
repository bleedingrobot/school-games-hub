/**
 * Games Hub: how Kaiju Dokan talks to the hub page around it (src/games/kaiju/KaijuGame.tsx), by postMessage on the
 * same site. The hub page owns everything that counts (the maths questions, made and marked on the server, and the
 * pupil's save); the game only says what happened and gives what a right answer wins.
 *
 *   game -> hub  { kaiju: 1, type: 'ready' }                    the game is up
 *                { kaiju: 1, type: 'dirty' }                    its save (localStorage kaiju.*) changed
 *                { kaiju: 1, type: 'run' }                      a new rampage begins (the hub counts today's rampages)
 *                { kaiju: 1, type: 'phase', playing }           a rampage is on (true) or a menu is up (false)
 *                { kaiju: 1, type: 'ask', id, kind }            a maths moment the game waits on (power, heal, colour, bonus)
 *                { kaiju: 1, type: 'home' } / { type: 'goals' } the title screen's Hub and Goals buttons
 *   hub -> game  { kaiju: 1, type: 'answer', id, right }        the answer to an 'ask'
 *                { kaiju: 1, type: 'pause', on }                a question or card is up: the game waits
 *                { kaiju: 1, type: 'sound', on }                the hub's sound switch
 */
const HUB: Window | null = window.parent !== window ? window.parent : null;
/** Every key the game keeps starts with this (the hub saves them for the pupil). */
export const SAVE_PREFIX = 'kaiju.';

export type MathsMoment = 'power' | 'heal' | 'colour' | 'bonus';

let nextId = 1;
const waiting = new Map<number, (right: boolean) => void>();
const handlers: { pause?: (on: boolean) => void; sound?: (on: boolean) => void } = {};

export const inHub = (): boolean => HUB !== null;

export function sendHub(m: Record<string, unknown>): void {
  if (HUB) HUB.postMessage({ kaiju: 1, ...m }, location.origin);
}

/** Ask the hub for a maths moment; resolves true if it was answered right. Without a hub (the game on its own), false. */
export function askHub(kind: MathsMoment): Promise<boolean> {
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
  const m = e.data as { kaiju?: number; type?: string; id?: number; right?: boolean; on?: boolean } | null;
  if (e.origin !== location.origin || e.source !== HUB || !m || m.kaiju !== 1) return;
  if (m.type === 'answer' && typeof m.id === 'number') {
    waiting.get(m.id)?.(m.right === true);
    waiting.delete(m.id);
  } else if (m.type === 'pause') handlers.pause?.(m.on === true);
  else if (m.type === 'sound') handlers.sound?.(m.on === true);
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
