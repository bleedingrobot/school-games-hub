/**
 * Night heists: a fresh mansion for every night after the original seven (docs/KLEPTO-PLAN.md). The original game came
 * with a mansion maker page (public/procgen.html); this is the same idea, made for its sliding cat: rooms of wall bars and
 * pillars, then the cat, key, way out, loot and guards placed only where a sliding cat can reach, and the whole mansion
 * thrown away and made again unless `canEscape` and `canTakeAllLoot` say it can be won with all its loot. Same night number, same mansion, on any device.
 */
import { canEscape, canTakeAllLoot, passable } from './engine';

/** A small seeded random (mulberry32). */
function seeded(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** How busy night n is: more guards, then cameras and spikes. */
export function nightRecipe(night: number) {
  const n = Math.max(1, night);
  return {
    width: 16 + Math.min(14, (n * 2) % 16),
    height: 20 + Math.min(14, (n * 3) % 16),
    dogs: Math.min(4, 1 + Math.floor(n / 2)),
    cameras: n >= 3 ? Math.min(3, Math.floor((n - 1) / 3)) : 0,
    spikes: n >= 2 ? Math.min(6, n) : 0,
    loot: Math.min(30, 12 + n * 2),
  };
}

export function nightMansion(night: number): string[] {
  for (let attempt = 0; attempt < 400; attempt++) {
    const rows = tryNight(night, seeded(night * 7919 + attempt * 104729 + 17));
    if (rows) return rows;
  }
  // Never seen in tests, but a mansion must always come back: a plain room.
  return [
    '1111111111111111', '1P0000000000000L', '1000000000000001', '10000K0000000001', '1000000000000001', '10L00000000000E1',
    '1111111111111111',
  ].map((r) => r.slice(0, 15) + '1');
}

function tryNight(night: number, rnd: () => number): string[] | null {
  const r = nightRecipe(night);
  const W = r.width;
  const H = r.height;
  const g: string[][] = Array.from({ length: H }, (_, y) =>
    Array.from({ length: W }, (_, x) => (x === 0 || y === 0 || x === W - 1 || y === H - 1 ? '1' : '0')),
  );
  const int = (a: number, b: number) => a + Math.floor(rnd() * (b - a + 1));
  // Wall bars (long and short) and a few pillars.
  const bars = Math.floor((W * H) / 28);
  for (let i = 0; i < bars; i++) {
    const across = rnd() < 0.5;
    const len = int(2, across ? Math.floor(W / 2) : Math.floor(H / 3));
    const x = int(1, W - 2);
    const y = int(1, H - 2);
    for (let k = 0; k < len; k++) {
      const xx = across ? x + k : x;
      const yy = across ? y : y + k;
      if (xx > 0 && yy > 0 && xx < W - 1 && yy < H - 1) g[yy][xx] = '1';
    }
  }
  for (let i = 0; i < Math.floor((W * H) / 40); i++) g[int(1, H - 2)][int(1, W - 2)] = '1';

  const floor = (): [number, number] | null => {
    for (let t = 0; t < 200; t++) {
      const x = int(1, W - 2);
      const y = int(1, H - 2);
      if (g[y][x] === '0') return [x, y];
    }
    return null;
  };
  const p = floor();
  if (!p) return null;
  g[p[1]][p[0]] = 'P';
  // Key and way out on tiles the cat passes over (a key with no wall behind it is fine: the cat stops before it).
  const rowsNow = () => g.map((row) => row.join(''));
  const pickFrom = (set: Set<string>, far: [number, number], min: number): [number, number] | null => {
    const list = [...set].map((s) => s.split(',').map(Number) as [number, number]).filter(([x, y]) => g[y][x] === '0' && Math.abs(x - far[0]) + Math.abs(y - far[1]) >= min);
    return list.length ? list[Math.floor(rnd() * list.length)] : null;
  };
  const reach0 = reachWithoutKey(rowsNow());
  const k = pickFrom(reach0, p, Math.floor((W + H) / 3));
  if (!k) return null;
  g[k[1]][k[0]] = 'K';
  const reach1 = reachWithoutKey(rowsNow());
  const e = pickFrom(reach1, k, Math.floor((W + H) / 4));
  if (!e) return null;
  g[e[1]][e[0]] = 'E';
  const rows = rowsNow();
  if (!canEscape(rows)) return null;
  const over = passable(rows);
  // Loot on the way.
  const spots = [...over].map((s) => s.split(',').map(Number) as [number, number]).filter(([x, y]) => g[y][x] === '0');
  if (spots.length < r.loot + r.dogs + r.spikes + r.cameras + 4) return null;
  shuffle(spots, rnd);
  let i = 0;
  for (let n = 0; n < r.loot; n++, i++) g[spots[i][1]][spots[i][0]] = 'L';
  // Guards: on a floor tile with room to walk, not within 6 tiles of the cat.
  let dogs = 0;
  for (; i < spots.length && dogs < r.dogs; i++) {
    const [x, y] = spots[i];
    if (Math.abs(x - p[0]) + Math.abs(y - p[1]) < 7 || y === p[1]) continue;
    if (g[y][x - 1] === '1' && g[y][x + 1] === '1') continue;
    g[y][x] = 'D';
    dogs++;
  }
  let cams = 0;
  for (; i < spots.length && cams < r.cameras; i++) {
    const [x, y] = spots[i];
    if (Math.abs(x - p[0]) + Math.abs(y - p[1]) < 7) continue;
    g[y][x] = 'C';
    cams++;
  }
  let spikes = 0;
  for (; i < spots.length && spikes < r.spikes; i++) {
    const [x, y] = spots[i];
    if (Math.abs(x - p[0]) + Math.abs(y - p[1]) < 3) continue;
    g[y][x] = 'S';
    spikes++;
  }
  const done = g.map((row) => row.join(''));
  // Every piece of loot must be takeable in one run (none past the way out or in a room with no way back).
  return canEscape(done) && canTakeAllLoot(done) ? done : null;
}

/** Tiles a sliding cat passes over so far (a key or way out not placed yet waits in a walled-in corner nothing reaches). */
function reachWithoutKey(rows: string[]): Set<string> {
  const r = [...rows];
  if (!r.some((row) => row.includes('K'))) r[0] = 'K' + r[0].slice(1);
  if (!r.some((row) => row.includes('E'))) r[0] = r[0].slice(0, -1) + 'E';
  return passable(r);
}

function shuffle<T>(a: T[], rnd: () => number): void {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
}
