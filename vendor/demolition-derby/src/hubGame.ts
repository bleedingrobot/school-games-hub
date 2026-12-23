// Games Hub: this whole file is new.
/**
 * Games Hub: what the hub version adds to the game itself: locked cars and paints (each needs one right maths answer),
 * the Derby points career (a total and a rank, kept in the save), and the gold maths buttons and offers. The questions
 * are asked by the hub page around the game (askHub in ./hub.ts); a game opened on its own (no hub) has everything
 * unlocked and no maths buttons.
 */
import { askHub, closed, inHub, sendHub, type MathsMoment } from './hub';

/** Cars that need a right answer (the Wedge and the Rally Truck are free). Kept in step with shared/derby/config.ts. */
export const LOCKED_CARS = ['hypercar', 'endurance', 'streamliner'];
/** Paints that need a right answer (every car's own paint, and the rest of the swatches, are free). */
export const LOCKED_PAINTS = ['#c7a15a', '#e0339a', '#9bdc28', '#12b5b0', '#3b2bb8'];

/** How much of each damage zone the Pit crew leaves (0.25 = three quarters mended), and a Second chance. */
export const PIT_KEEP = 0.25;
export const REVIVE_KEEP = 0.45;
/** The Pit crew button shows once the car's health is under this (0..1), once a match. */
export const PIT_BELOW = 0.6;

const UNLOCKS_KEY = 'derby.unlocks';
const CAREER_KEY = 'derby.career';

export interface Career {
  /** Derby points kept from every finished match. */
  points: number;
  matches: number;
  wins: number;
}

export const RANKS: { at: number; name: string }[] = [
  { at: 0, name: 'Rookie' },
  { at: 100, name: 'Bumper Car' },
  { at: 300, name: 'Fender Bender' },
  { at: 700, name: 'Panel Beater' },
  { at: 1500, name: 'Smash Star' },
  { at: 3000, name: 'Derby Legend' },
];

export function rankOf(points: number): { name: string; next: number | null } {
  let i = 0;
  while (i + 1 < RANKS.length && points >= RANKS[i + 1].at) i++;
  return { name: RANKS[i].name, next: RANKS[i + 1]?.at ?? null };
}

function read<T>(key: string, fallback: T): T {
  try {
    const v = JSON.parse(localStorage.getItem(key) ?? 'null');
    return v ?? fallback;
  } catch {
    return fallback;
  }
}

function unlocks(): string[] {
  const v = read<unknown>(UNLOCKS_KEY, []);
  return Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : [];
}

export const carLocked = (id: string): boolean => inHub() && LOCKED_CARS.includes(id) && !unlocks().includes(`car:${id}`);
export const paintLocked = (c: string): boolean => inHub() && LOCKED_PAINTS.includes(c) && !unlocks().includes(`paint:${c}`);

/** Asks the hub for one maths question; a right answer unlocks the car or paint for good. */
export async function unlock(kind: 'car' | 'paint', id: string): Promise<boolean> {
  const right = await askHub('unlock');
  if (right) {
    const all = unlocks();
    if (!all.includes(`${kind}:${id}`)) localStorage.setItem(UNLOCKS_KEY, JSON.stringify([...all, `${kind}:${id}`]));
  }
  return right;
}

export function career(): Career {
  const c = read<Partial<Career>>(CAREER_KEY, {});
  const n = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? Math.floor(v) : 0);
  return { points: n(c.points), matches: n(c.matches), wins: n(c.wins) };
}

export function addToCareer(points: number, match: boolean, win: boolean): Career {
  const c = career();
  const next = { points: c.points + Math.max(0, Math.round(points)), matches: c.matches + (match ? 1 : 0), wins: c.wins + (win ? 1 : 0) };
  localStorage.setItem(CAREER_KEY, JSON.stringify(next));
  return next;
}

/** Derby points for one match: the match points, a place bonus in a race, 20 for a win and 5 for finishing. */
export function matchPoints(o: { race: boolean; place: number; field: number; points: number; knockouts: number; win: boolean }): number {
  const base = o.race ? Math.max(0, o.field - o.place + 1) * 3 + o.knockouts * 10 : o.points;
  return Math.max(0, Math.round(base)) + (o.win ? 20 : 0) + 5;
}

export { askHub, inHub, sendHub, type MathsMoment };

// ---------------------------------------------------------------- the buttons and offers

const make = (tag: string, cls: string, parent: HTMLElement, text = '') => {
  const e = document.createElement(tag);
  e.className = cls;
  e.textContent = text;
  parent.appendChild(e);
  return e;
};

/** The ⌂ Hub and Goals buttons (title and garage), in the top left corner. */
export function hubButtons(parent: HTMLElement): HTMLElement | null {
  if (!inHub()) return null;
  const row = make('div', 'hub-row interactive', parent);
  const home = make('button', 'hub-btn', row, '⌂ Hub');
  home.onclick = (e) => {
    e.stopPropagation();
    sendHub({ type: 'home' });
  };
  const goals = make('button', 'hub-btn', row, '★ Goals');
  goals.onclick = (e) => {
    e.stopPropagation();
    sendHub({ type: 'goals' });
  };
  return row;
}

/** The gold Pit crew button during a match (hidden until the car is hurt). */
export function pitButton(parent: HTMLElement, onTap: () => void): HTMLElement {
  const b = make('button', 'pit-btn interactive', parent, '🔧 Pit crew!');
  b.style.display = 'none';
  b.onclick = (e) => {
    e.stopPropagation();
    onTap();
  };
  return b;
}

// A gold offer's question can open by itself about a second after its card shows, at most once every two minutes.
const AUTO_OFFER_GAP_MS = 120_000;
let lastAutoOffer = 0;
function autoOffer(stillThere: () => boolean, open: () => void): void {
  setTimeout(() => {
    if (!stillThere() || Date.now() - lastAutoOffer < AUTO_OFFER_GAP_MS) return;
    lastAutoOffer = Date.now();
    open();
  }, 1000);
}

/**
 * A big gold offer over the game ("Second chance!", "Double points!") with a small No thanks. Resolves true if the pupil
 * took it (the maths question comes next), false for No thanks. With `ask`, the card asks the question itself (and opens
 * it by itself, see above): it stays up after "Not now", and resolves true only for a right answer.
 */
export function offer(parent: HTMLElement, o: { title: string; line: string; take: string; ask?: () => Promise<boolean> }): Promise<boolean> {
  return new Promise((resolve) => {
    const wrap = make('div', 'offer interactive', parent);
    const card = make('div', 'offer-card', wrap);
    make('div', 'offer-title', card, o.title);
    make('div', 'offer-line', card, o.line);
    const take = make('button', 'offer-take', card, o.take);
    const skip = make('button', 'offer-skip', card, 'No thanks');
    let busy = false;
    const finish = (v: boolean) => {
      wrap.remove();
      resolve(v);
    };
    const tap = async () => {
      if (busy) return;
      if (!o.ask) return finish(true);
      busy = true;
      const right = await o.ask();
      busy = false;
      if (!right && closed) return; // "Not now": the gold button stays
      finish(right);
    };
    take.onclick = (e) => {
      e.stopPropagation();
      void tap();
    };
    skip.onclick = (e) => {
      e.stopPropagation();
      if (!busy) finish(false);
    };
    take.focus();
    if (o.ask) autoOffer(() => wrap.isConnected && !busy, () => void tap());
  });
}
