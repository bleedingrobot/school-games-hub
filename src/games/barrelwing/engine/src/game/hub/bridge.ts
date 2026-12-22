/**
 * School Games Hub: how the game talks to the hub page around it (src/games/barrelwing/BarrelwingGame.tsx), by postMessage
 * on the same site. The hub page owns everything that counts (the maths questions, made and marked on the server, the count
 * of finished runs, and the pupil's save); the game only says what happened and gives what a right answer wins.
 *
 *   game -> hub  { barrelwing: 1, type: 'ready' }         the game is up
 *                { type: 'dirty' }                          its save (localStorage barrelwing.*) changed
 *                { type: 'phase', playing }                 a run is on (true) or a menu is up (false)
 *                { type: 'ask', id, kind }                  a maths moment the game waits on (power, rescue, star, unlock)
 *                { type: 'finish' }                         a stage, a Sky Sprint or a Barrel Brawl ended
 *                { type: 'home' } / { type: 'goals' }       the menu's Hub and Goals buttons
 *                { type: 'say', text }                      a story line or a call, read aloud
 *                { type: 'sound', on }                      the menu's sound button
 *   hub -> game  { type: 'answer', id, right }              the answer to an 'ask'
 *                { type: 'pause', on }                      a question or card is up: the game waits
 *                { type: 'sound', on }                      the hub's sound switch
 *                { type: 'today', today, newStages }        the NZ date, and new stages allowed today (null: no limit)
 */
export type Moment = 'power' | 'rescue' | 'star' | 'unlock';

const HUB = window.parent !== window ? window.parent : null;
/** Every key the game keeps starts with this (the hub saves them for the pupil). */
export const SAVE_PREFIX = 'barrelwing.';

let nextId = 1;
const waiting = new Map<number, (right: boolean) => void>();

export interface HubHandlers {
  pause(on: boolean): void;
  sound(on: boolean): void;
  today(today: string, newStages: number | null): void;
}
let handlers: HubHandlers | null = null;
export function onHub(h: HubHandlers): void { handlers = h; }

export function sendHub(m: Record<string, unknown>): void {
  HUB?.postMessage({ barrelwing: 1, ...m }, window.location.origin);
}
export const say = (text: string): void => sendHub({ type: 'say', text });

/** How the game's own test bot answers when there is no hub around the game (the play-through script). */
export const alone = { answer: false };

/** Ask the hub for a maths moment; resolves true if it was answered right. Without a hub (the game on its own), alone.answer. */
export function askHub(kind: Moment): Promise<boolean> {
  if (!HUB) return Promise.resolve(alone.answer);
  const id = nextId++;
  return new Promise((resolve) => {
    waiting.set(id, resolve);
    sendHub({ type: 'ask', id, kind });
  });
}

if (HUB) {
  window.addEventListener('message', (e: MessageEvent) => {
    const m = e.data as { barrelwing?: number; type?: string; id?: number; right?: boolean; on?: boolean; today?: string; newStages?: number | null } | null;
    if (e.origin !== window.location.origin || e.source !== HUB || !m || m.barrelwing !== 1) return;
    if (m.type === 'answer' && typeof m.id === 'number') {
      waiting.get(m.id)?.(m.right === true);
      waiting.delete(m.id);
    } else if (m.type === 'pause') handlers?.pause(m.on === true);
    else if (m.type === 'sound') handlers?.sound(m.on === true);
    else if (m.type === 'today') handlers?.today(String(m.today ?? ''), typeof m.newStages === 'number' ? m.newStages : null);
  });
}

/** Keeps the save and tells the hub, which reads it itself. */
let dirtyTimer = 0;
export function keep(key: string, value: string): void {
  try { localStorage.setItem(SAVE_PREFIX + key, value); } catch { /* A private window: the hub has nothing to read. */ }
  window.clearTimeout(dirtyTimer);
  dirtyTimer = window.setTimeout(() => sendHub({ type: 'dirty' }), 600);
}
export function kept(key: string): string | null {
  try { return localStorage.getItem(SAVE_PREFIX + key); } catch { return null; }
}
