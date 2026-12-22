/**
 * The pupil's own Blobby Beach Volley save (docs/VOLLEY-PLAN.md): the Beach Tour, shells, looks and bests. The `duo` server
 * function keeps it as it is; it decides only looks, what is open and the boards, never points or achievements.
 */
import { BALLS, COLOURS, EASE_MOST, HATS, KING_SHELL_GOES, KING_SHELL_MOST, NEW_RIVALS_A_DAY, OPEN_RIVALS, RIVALS, SHELLS_POINT, SHELLS_WIN, readLook, type Look } from './config';

export type Part = keyof Look;
export const PARTS: Record<Part, readonly { name: string; cost: number }[]> = { c: COLOURS, h: HATS, b: BALLS };

export interface VolleySave {
  v: 1;
  /** For each rival: 0 not beaten, 1 beaten, 2 beaten by three or more. */
  stars: number[];
  /** Gold stars (a right answer after a win): 0 or 1. */
  gold: number[];
  /** Losses in a row to each rival, which make it gentler. */
  lost: number[];
  /** Today (NZ): new rivals beaten, and King of the Beach goes that paid shells. */
  day: { date: string; fresh: number; king: number };
  shells: number;
  own: Record<Part, number[]>;
  wear: Look;
  /** For the boards. `stars` counts both kinds. */
  best: { king: number; rally: number; points: number; stars: number };
  guided: boolean;
}

export const freshSave = (): VolleySave => ({
  v: 1, stars: RIVALS.map(() => 0), gold: RIVALS.map(() => 0), lost: RIVALS.map(() => 0), day: { date: '', fresh: 0, king: 0 }, shells: 0,
  own: { c: [], h: [], b: [] }, wear: { c: 0, h: 0, b: 0 }, best: { king: 0, rally: 0, points: 0, stars: 0 }, guided: false,
});

const num = (v: unknown, most: number): number => (typeof v === 'number' && Number.isFinite(v) ? Math.max(0, Math.min(most, Math.floor(v))) : 0);
const obj = (v: unknown): Record<string, unknown> => (v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>) : {});
const list = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);

/** Reads any save, old or odd, into a whole one. */
export function readSave(raw: unknown): VolleySave {
  const r = obj(raw);
  const row = (v: unknown, most: number) => RIVALS.map((_, i) => num(list(v)[i], most));
  const day = obj(r.day);
  const own = obj(r.own);
  const best = obj(r.best);
  const has = (part: Part) => [...new Set(list(own[part]).map((n) => num(n, PARTS[part].length - 1)))].filter((n) => PARTS[part][n].cost > 0).sort((a, b) => a - b);
  const s: VolleySave = {
    v: 1, stars: row(r.stars, 2), gold: row(r.gold, 1), lost: row(r.lost, EASE_MOST),
    day: { date: typeof day.date === 'string' ? day.date.slice(0, 10) : '', fresh: num(day.fresh, 99), king: num(day.king, 999) },
    shells: num(r.shells, 1_000_000), own: { c: has('c'), h: has('h'), b: has('b') }, wear: readLook(r.wear),
    best: { king: num(best.king, 10_000), rally: num(best.rally, 10_000), points: num(best.points, 1_000_000), stars: 0 }, guided: r.guided === true,
  };
  s.best.stars = countStars(s);
  for (const part of ['c', 'h', 'b'] as const) if (!owns(s, part, s.wear[part])) s.wear[part] = 0;
  return s;
}

export const countStars = (s: VolleySave): number => s.stars.reduce((n, x) => n + x, 0) + s.gold.reduce((n, x) => n + x, 0);
export const owns = (s: VolleySave, part: Part, n: number): boolean => PARTS[part][n].cost === 0 || s.own[part].includes(n);
export const beaten = (s: VolleySave): number => s.stars.filter((x) => x > 0).length;

/** Two devices saved at once: nothing won on either is lost. */
export function mergeSaves(a: VolleySave, b: VolleySave): VolleySave {
  const most = (x: number[], y: number[]) => x.map((n, i) => Math.max(n, y[i]));
  const both = (x: number[], y: number[]) => [...new Set([...x, ...y])];
  const day = a.day.date === b.day.date ? { date: a.day.date, fresh: Math.max(a.day.fresh, b.day.fresh), king: Math.max(a.day.king, b.day.king) } : a.day.date > b.day.date ? a.day : b.day;
  return readSave({
    ...b, stars: most(a.stars, b.stars), gold: most(a.gold, b.gold), day, shells: Math.max(a.shells, b.shells),
    own: { c: both(a.own.c, b.own.c), h: both(a.own.h, b.own.h), b: both(a.own.b, b.own.b) },
    best: { king: Math.max(a.best.king, b.best.king), rally: Math.max(a.best.rally, b.best.rally), points: Math.max(a.best.points, b.best.points) },
    guided: a.guided || b.guided,
  });
}

export interface Today {
  date: string;
  unlimited: boolean;
  double: boolean;
}
const dayOf = (s: VolleySave, today: Today) => (s.day.date === today.date ? s.day : { date: today.date, fresh: 0, king: 0 });

export type RivalState = 'beaten' | 'open' | 'tomorrow' | 'locked';
/** The first few rivals are open; then beat the one before, and one new rival a day. */
export function rivalState(s: VolleySave, n: number, today: Today): RivalState {
  if (s.stars[n] > 0) return 'beaten';
  if (n < OPEN_RIVALS) return 'open';
  if (s.stars[n - 1] === 0) return 'locked';
  if (today.unlimited) return 'open';
  return dayOf(s, today).fresh < NEW_RIVALS_A_DAY * (today.double ? 2 : 1) ? 'open' : 'tomorrow';
}

export interface Ended {
  won: boolean;
  mine: number;
  theirs: number;
  rally: number;
}
const keepBests = (s: VolleySave, e: Ended): VolleySave['best'] => ({ ...s.best, rally: Math.max(s.best.rally, e.rally), points: s.best.points + e.mine });

/** A match against a rival or a friend is over. `rival` is null for a friend. Gives the new save and the shells won. */
export function endMatch(s: VolleySave, rival: number | null, e: Ended, today: Today): { save: VolleySave; shells: number } {
  const shells = e.mine * SHELLS_POINT + (e.won ? SHELLS_WIN : 0);
  const out: VolleySave = { ...s, shells: s.shells + shells, best: keepBests(s, e) };
  if (rival !== null) {
    const day = dayOf(s, today);
    const fresh = e.won && s.stars[rival] === 0 && rival >= OPEN_RIVALS;
    out.day = { ...day, fresh: day.fresh + (fresh ? 1 : 0) };
    out.stars = s.stars.map((x, i) => (i === rival && e.won ? Math.max(x, e.mine - e.theirs >= 3 ? 2 : 1) : x));
    out.lost = s.lost.map((x, i) => (i !== rival ? x : e.won ? 0 : Math.min(EASE_MOST, x + 1)));
    out.best.stars = countStars(out);
  }
  return { save: out, shells };
}

/** King of the Beach is over: shells for the first goes each day. */
export function endKing(s: VolleySave, e: Ended, today: Today): { save: VolleySave; shells: number; best: boolean } {
  const day = dayOf(s, today);
  const shells = day.king < KING_SHELL_GOES ? Math.min(KING_SHELL_MOST, e.mine) : 0;
  return {
    save: { ...s, shells: s.shells + shells, day: { ...day, king: day.king + 1 }, best: { ...keepBests(s, e), king: Math.max(s.best.king, e.mine) } },
    shells, best: e.mine > s.best.king,
  };
}

export function winGold(s: VolleySave, rival: number): VolleySave {
  const out = { ...s, gold: s.gold.map((x, i) => (i === rival ? 1 : x)) };
  return { ...out, best: { ...s.best, stars: countStars(out) } };
}

/** A new look, paid for and won with a right answer; it goes straight on. */
export function buyLook(s: VolleySave, part: Part, n: number): VolleySave {
  const cost = PARTS[part][n].cost;
  if (owns(s, part, n) || s.shells < cost) return s;
  return { ...s, shells: s.shells - cost, own: { ...s.own, [part]: [...s.own[part], n] }, wear: { ...s.wear, [part]: n } };
}
