/** Walking about a kitchen: which squares are floor, the way to a bench, and sliding along with the keys. The same on a device and in the room. */
import { COLS, kitchenOf, ROWS } from './levels';

export interface Floor {
  /** The letter on each square. */
  at: readonly string[];
  /** The food in each numbered box, by square. */
  box: Readonly<Record<number, string>>;
  /** Every square a chef can use, by its letter. */
  find: Readonly<Record<string, readonly number[]>>;
  tide: boolean;
}
export const cellX = (c: number) => (c % COLS) + 0.5;
export const cellY = (c: number) => Math.floor(c / COLS) + 0.5;
export const cellAt = (x: number, y: number) => Math.floor(y) * COLS + Math.floor(x);

const made = new Map<number, Floor>();
export function floorOf(lv: number): Floor {
  const had = made.get(lv);
  if (had) return had;
  const l = kitchenOf(lv);
  const at = [...l.map.join('')];
  const codes = l.boxes.split(' ');
  const box: Record<number, string> = {};
  const find: Record<string, number[]> = {};
  at.forEach((c, i) => {
    const kind = /[1-9]/.test(c) ? 'box' : /[><^v]/.test(c) ? 'belt' : c;
    if (kind === 'box') box[i] = codes[Number(c) - 1];
    (find[kind] ??= []).push(i);
  });
  const f = { at, box, find, tide: at.includes('~') };
  made.set(lv, f);
  return f;
}

/** The tide: in for the last 6 of every 20 seconds. */
export const TIDE_MS = 20_000;
export const TIDE_IN_MS = 14_000;
export const tideIn = (f: Floor, t: number) => f.tide && t % TIDE_MS >= TIDE_IN_MS;

const isFloor = (c: string | undefined) => c === '.' || c === '~';
export const open = (f: Floor, cell: number, wet: boolean) => f.at[cell] === '.' || (f.at[cell] === '~' && !wet);
export const standable = (f: Floor, x: number, y: number) => x > 0 && y > 0 && x < COLS && y < ROWS && isFloor(f.at[cellAt(x, y)]);
export const isBench = (f: Floor, cell: number) => Number.isInteger(cell) && cell >= 0 && cell < COLS * ROWS && !isFloor(f.at[cell]) && f.at[cell] !== 'X';

const SIDES = [[0, -1], [1, 0], [0, 1], [-1, 0]] as const;
const step = (cell: number, dx: number, dy: number) => {
  const x = (cell % COLS) + dx;
  const y = Math.floor(cell / COLS) + dy;
  return x < 0 || y < 0 || x >= COLS || y >= ROWS ? -1 : y * COLS + x;
};
export const sidesOf = (cell: number) => SIDES.map(([x, y]) => step(cell, x, y)).filter((c) => c >= 0);

/** Steps from a square to every other (Infinity: no way), and where each step came from. */
export function spread(f: Floor, from: number, wet: boolean): { far: number[]; via: number[] } {
  const far = Array.from({ length: COLS * ROWS }, () => Infinity);
  const via = far.map(() => -1);
  far[from] = 0;
  // Small enough to look through for the nearest each time.
  const next = [from];
  while (next.length) {
    let b = 0;
    for (let i = 1; i < next.length; i++) if (far[next[i]] < far[next[b]]) b = i;
    const c = next.splice(b, 1)[0];
    for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) {
      const n = step(c, dx, dy);
      if (n < 0 || n === c || !open(f, n, wet)) continue;
      // No cutting corners.
      if (dx && dy && !(open(f, step(c, dx, 0), wet) && open(f, step(c, 0, dy), wet))) continue;
      const d = far[c] + (dx && dy ? Math.SQRT2 : 1);
      if (d >= far[n] - 1e-9) continue;
      if (far[n] === Infinity) next.push(n);
      far[n] = d;
      via[n] = c;
    }
  }
  return { far, via };
}
/** The square to stand on to use a bench, given how far everything is. -1: can't be reached now. */
export function standBy(far: readonly number[], bench: number): number {
  let best = -1;
  for (const c of sidesOf(bench)) if (far[c] < Infinity && (best < 0 || far[c] < far[best])) best = c;
  return best;
}
/** The squares to walk through to `to` (a floor square, or a bench to stand next to). Null: no way now. */
export function wayTo(f: Floor, x: number, y: number, to: number, wet: boolean): number[] | null {
  const from = cellAt(x, y);
  const { far, via } = spread(f, from, wet);
  const end = isBench(f, to) ? standBy(far, to) : far[to] < Infinity ? to : -1;
  if (end < 0) return null;
  const way = [end];
  while (way[0] !== from) way.unshift(via[way[0]]);
  // Already on the right square: no need to go back to its middle first.
  return way.length > 1 ? way.slice(1) : way;
}

export interface Walker { x: number; y: number; d: number }
/** Facing, 0 to 3: up, right, down, left. */
export const facing = (dx: number, dy: number, or: number) => (!dx && !dy ? or : Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : dy > 0 ? 2 : 0);

/** Walks `dist` squares along a way (which it uses up). True once there. */
export function follow(w: Walker, way: number[], dist: number): boolean {
  while (way.length) {
    const dx = cellX(way[0]) - w.x;
    const dy = cellY(way[0]) - w.y;
    const far = Math.hypot(dx, dy);
    if (far > 0.05) w.d = facing(dx, dy, w.d);
    if (far > dist) {
      w.x += (dx / far) * dist;
      w.y += (dy / far) * dist;
      return false;
    }
    w.x = cellX(way[0]);
    w.y = cellY(way[0]);
    dist -= far;
    way.shift();
  }
  return true;
}
const WIDE = 0.28;
/** Walks with the keys, sliding along benches. */
export function slide(f: Floor, w: Walker, dx: number, dy: number, dist: number, wet: boolean) {
  if (!dx && !dy) return;
  w.d = facing(dx, dy, w.d);
  const len = Math.hypot(dx, dy);
  const here = cellAt(w.x, w.y);
  const ok = (x: number, y: number) => [[-1, -1], [1, -1], [-1, 1], [1, 1]].every(([a, b]) => {
    const c = cellAt(x + a * WIDE, y + b * WIDE);
    return open(f, c, wet) || c === here;
  });
  const mx = (dx / len) * dist;
  const my = (dy / len) * dist;
  if (ok(w.x + mx, w.y)) w.x += mx;
  if (ok(w.x, w.y + my)) w.y += my;
  // Going straight at the edge of a gap: slip round it.
  else if (!dx) nudge(f, w, dist, 0, Math.sign(dy), ok);
  if (!dy && !ok(w.x + mx, w.y)) nudge(f, w, dist, Math.sign(dx), 0, ok);
}
function nudge(f: Floor, w: Walker, dist: number, dx: number, dy: number, ok: (x: number, y: number) => boolean) {
  const next = step(cellAt(w.x, w.y), dx, dy);
  if (next < 0 || !isFloor(f.at[next])) return;
  const mid = dx ? cellY(cellAt(w.x, w.y)) - w.y : cellX(cellAt(w.x, w.y)) - w.x;
  const by = Math.sign(mid) * Math.min(Math.abs(mid), dist);
  if (dx && ok(w.x, w.y + by)) w.y += by;
  if (dy && ok(w.x + by, w.y)) w.x += by;
}
/** The bench in front of a chef, or the nearest one they can reach. -1: none. */
export function inFront(f: Floor, w: Walker): number {
  const here = cellAt(w.x, w.y);
  const [dx, dy] = SIDES[w.d];
  const ahead = step(here, dx, dy);
  if (ahead >= 0 && isBench(f, ahead)) return ahead;
  let best = -1;
  let far = 1.1;
  for (const c of sidesOf(here)) {
    if (!isBench(f, c)) continue;
    const d = Math.hypot(cellX(c) - w.x - dx * 0.2, cellY(c) - w.y - dy * 0.2);
    if (d < far) [best, far] = [c, d];
  }
  return best;
}
/** Close enough to use a bench. */
export const inReach = (x: number, y: number, bench: number) => Math.hypot(cellX(bench) - x, cellY(bench) - y) <= 1.6;
