/**
 * Delivery Dash's streets as a network, and the quickest way along them. The computer's cars drive it, the arrows and the little map
 * follow it, and the courses are measured with it. (The original used two graph libraries for this; ours is a small A*.)
 */
import { GRID_SIZE, PITCH, roadCenter, safeTravel, type City, type Pos2 } from './city/city';

/** A quarter of a block between points, so stops in the middle of a block have one near. */
const GAP = PITCH / 4;
const SIDE = GRID_SIZE * 4;
const ORIGIN = roadCenter(0);

interface Streets {
  /** Whether the street from each point to the next (east, then south) is clear: 0 not looked at yet, 1 clear, 2 blocked. */
  ways: Uint8Array;
}
const known = new WeakMap<City, Streets>();
const streetsOf = (city: City): Streets => {
  let s = known.get(city);
  if (!s) known.set(city, (s = { ways: new Uint8Array(SIDE * SIDE * 2) }));
  return s;
};
const onStreet = (i: number, j: number) => i >= 0 && j >= 0 && i < SIDE && j < SIDE && (i % 4 === 0 || j % 4 === 0);
const at = (id: number): Pos2 => [ORIGIN + Math.floor(id / SIDE) * GAP, ORIGIN + (id % SIDE) * GAP];

/** Is the street between two neighbouring points clear, both ways, for a car on the ground? */
function clear(city: City, a: number, b: number): boolean {
  const [low, high] = a < b ? [a, b] : [b, a];
  const across = high - low === SIDE ? 0 : 1;
  const { ways } = streetsOf(city);
  const slot = low * 2 + across;
  if (!ways[slot]) {
    const [x, z] = at(low);
    const [dx, dz] = across ? [0, GAP] : [GAP, 0];
    ways[slot] = safeTravel(city, x, z, dx, dz, 0, false) === 1 && safeTravel(city, x + dx, z + dz, -dx, -dz, 0, false) === 1 ? 1 : 2;
  }
  return ways[slot] === 1;
}

function* nextTo(city: City, id: number): Generator<number> {
  const i = Math.floor(id / SIDE);
  const j = id % SIDE;
  for (const [u, v] of [[i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]]) {
    if (onStreet(u, v) && clear(city, id, u * SIDE + v)) yield u * SIDE + v;
  }
}

/** The nearest point of the network a car can drive away from. */
export function nearest(city: City, x: number, z: number): number {
  const i = Math.round((x - ORIGIN) / GAP);
  const j = Math.round((z - ORIGIN) / GAP);
  let best = -1;
  let gap = Infinity;
  for (let u = i - 4; u <= i + 4; u++) {
    for (let v = j - 4; v <= j + 4; v++) {
      if (!onStreet(u, v)) continue;
      const id = u * SIDE + v;
      const [px, pz] = at(id);
      const d = (px - x) ** 2 + (pz - z) ** 2;
      if (d < gap && !nextTo(city, id).next().done) {
        gap = d;
        best = id;
      }
    }
  }
  return best;
}

/** The points to drive through, first to last, with only the corners kept. Empty when there is no way. */
export function route(city: City, from: Pos2, to: Pos2): Pos2[] {
  const a = nearest(city, ...from);
  const b = nearest(city, ...to);
  if (a < 0 || b < 0) return [];
  const far = (id: number) => Math.abs(Math.floor(id / SIDE) - Math.floor(b / SIDE)) + Math.abs((id % SIDE) - (b % SIDE));
  const cost = new Map<number, number>([[a, 0]]);
  const before = new Map<number, number>();
  // The network is small and mostly straight, so buckets by whole steps are quick enough and need no heap.
  const queue: number[][] = [];
  const add = (id: number, d: number) => (queue[d] ??= []).push(id);
  add(a, far(a));
  for (let d = 0; d < queue.length; d++) {
    const bucket = queue[d];
    while (bucket?.length) {
      const id = bucket.pop() as number;
      if (id === b) {
        const path = [b];
        while (path[0] !== a) path.unshift(before.get(path[0]) as number);
        return corners(path.map(at));
      }
      const so = cost.get(id) as number;
      if (so + far(id) < d) continue;
      for (const n of nextTo(city, id)) {
        if ((cost.get(n) ?? Infinity) <= so + 1) continue;
        cost.set(n, so + 1);
        before.set(n, id);
        add(n, so + 1 + far(n));
      }
    }
  }
  return [];
}

function corners(path: Pos2[]): Pos2[] {
  return path.filter((p, i) => {
    const a = path[i - 1];
    const b = path[i + 1];
    return !a || !b || Math.sign(p[0] - a[0]) !== Math.sign(b[0] - p[0]) || Math.sign(p[1] - a[1]) !== Math.sign(b[1] - p[1]);
  });
}

export const lengthOf = (path: readonly Pos2[]) => path.reduce((n, p, i) => (i ? n + Math.hypot(p[0] - path[i - 1][0], p[1] - path[i - 1][1]) : 0), 0);

/** The spot `s` metres along a path (its end, past the end). */
export function along(path: readonly Pos2[], s: number): Pos2 {
  let left = Math.max(0, s);
  for (let i = 1; i < path.length; i++) {
    const [ax, az] = path[i - 1];
    const [bx, bz] = path[i];
    const d = Math.hypot(bx - ax, bz - az);
    if (left <= d && d > 0) return [ax + ((bx - ax) * left) / d, az + ((bz - az) * left) / d];
    left -= d;
  }
  return path[path.length - 1] ?? [0, 0];
}
