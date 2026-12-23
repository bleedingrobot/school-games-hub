/**
 * School Games Hub: how the storm talks to the hub page around it (src/games/tornado/TornadoGame.tsx), by postMessage on the same
 * site. The hub page owns everything that counts (the maths questions, made and marked on the server, the count of finished
 * storms, and the pupil's save); the game only says what happened and gives what a right answer wins.
 *
 *   game -> hub  { tornado: 1, type: 'ready' } the game is up; { type: 'dirty' } its save (localStorage tornado.*) changed;
 *                { type: 'phase', playing } a storm is on or a menu is up; { type: 'ask', id, kind } a maths moment the game waits on
 *                (power, rescue, star, unlock, upgrade); { type: 'finish' } a storm ended; { type: 'home' } / { type: 'goals' } the menu's
 *                buttons; { type: 'say', text } a line to read aloud; { type: 'sound', on } the menu's sound button
 *   hub -> game  { type: 'answer', id, right }; { type: 'pause', on }; { type: 'sound', on };
 *                { type: 'today', today, newStorms } the NZ date, and new storms allowed today (null: no limit)
 */
type Message = Record<string, unknown>;
const HUB = typeof window !== "undefined" && window.parent !== window ? window.parent : null;
export const inHub = !!HUB;
/** Every key the game keeps starts with this (the hub saves them for the pupil). */
const SAVE_PREFIX = "tornado.";

let nextId = 1;
const waiting = new Map<number, (right: boolean) => void>();
interface Handlers {
  pause(on: boolean): void;
  sound(on: boolean): void;
  today(today: string, newStorms: number | null): void;
}
let handlers: Partial<Handlers> = {};

export function sendHub(m: Message) {
  HUB?.postMessage({ tornado: 1, ...m }, location.origin);
}
export const say = (text: string) => sendHub({ type: "say", text });

/** Asks the hub for a maths moment; resolves true if it was answered right. Without a hub (the game on its own), true on `?debug`. */
export function askHub(kind: "power" | "rescue" | "star" | "unlock" | "upgrade"): Promise<boolean> {
  if (!HUB) return Promise.resolve(/[?&]debug/.test(location.search));
  const id = nextId++;
  return new Promise((resolve) => {
    waiting.set(id, resolve);
    sendHub({ type: "ask", id, kind });
  });
}

export function onHub(h: Handlers) {
  handlers = h;
}

if (HUB)
  window.addEventListener("message", (e) => {
    const m = e.data as Message | null;
    if (e.origin !== location.origin || e.source !== HUB || !m || m.tornado !== 1) return;
    if (m.type === "answer" && typeof m.id === "number") {
      waiting.get(m.id)?.(m.right === true);
      waiting.delete(m.id);
    } else if (m.type === "pause") handlers.pause?.(m.on === true);
    else if (m.type === "sound") handlers.sound?.(m.on === true);
    else if (m.type === "today") handlers.today?.(String(m.today ?? ""), typeof m.newStorms === "number" ? m.newStorms : null);
  });

let dirtyTimer = 0;
/** Keeps one of the game's keys and tells the hub, which reads them itself. */
export function keep(key: string, value: string) {
  try {
    localStorage.setItem(SAVE_PREFIX + key, value);
  } catch {
    // A private window: the hub has nothing to read.
  }
  clearTimeout(dirtyTimer);
  dirtyTimer = window.setTimeout(() => sendHub({ type: "dirty" }), 600);
}
export function kept(key: string) {
  try {
    return localStorage.getItem(SAVE_PREFIX + key);
  } catch {
    return null;
  }
}
