// Ported from WYRDLOOM src/systems/procgen.ts (MIT, (c) 2026 WYRDLOOM contributors; see shared/deepglow/WYRDLOOM-LICENSE.txt).
/**
 * BSP room-and-corridor dungeon generator with wyrdloom's flood-fill validator, on our own integer RNG (rng.ts). Same seed,
 * same dungeon. Changes from wyrdloom: the BSP splits the biggest leaf until there are exactly `rooms` leaves (so each floor
 * has the room count in the plan), rooms take a random size inside their leaf (small closets to big halls), and corridors
 * join the two halves of every split (closest pair of rooms), which makes a tree of rooms with side branches. The entrance
 * is the first leaf; the boss room is the room furthest (walking) from it. Tiles are a flat Uint8Array (0 wall, 1 floor).
 *
 * Exports (keep stable):
 *   Rect, DungeonMap { w, h, tiles, rooms (entrance first, boss last), entrance, boss, corridors }, ProcgenOpts
 *   generateDungeon({ w, h, seed, rooms, minLeaf?, minRoom?, maxRoom?, maxRerolls? }) -> DungeonMap   (throws if every reroll fails)
 *   generateOnce(opts) -> DungeonMap | null, validate(map) -> boolean
 *   roomCenter(r), inRect(r, x, y), roomAt(map, x, y) -> room index | -1, isFloor(map, x, y), MAX_MAP
 */
import { makeRng, type Rng } from './rng';

/** The biggest map side (the tap command packs a tile into 64 × 64). */
export const MAX_MAP = 48;

export interface Rect {
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
}

export interface DungeonMap {
  readonly w: number;
  readonly h: number;
  /** tiles[y * w + x]: 0 wall, 1 floor. */
  readonly tiles: Uint8Array;
  /** Every room; rooms[0] is the entrance and the last is the boss (or stairs) room. */
  readonly rooms: Rect[];
  readonly entrance: Rect;
  readonly boss: Rect;
  /** The corridor tiles outside rooms, one list per corridor, from one room toward the other. */
  readonly corridors: Array<Array<{ x: number; y: number }>>;
}

export interface ProcgenOpts {
  readonly w: number;
  readonly h: number;
  readonly seed: number;
  /** How many rooms. */
  readonly rooms: number;
  /** Smallest leaf side (default 9), smallest and largest room side (4, 10). */
  readonly minLeaf?: number;
  readonly minRoom?: number;
  readonly maxRoom?: number;
  readonly maxRerolls?: number;
}

export const roomCenter = (r: Rect): { tx: number; ty: number } => ({ tx: Math.floor(r.x + r.w / 2), ty: Math.floor(r.y + r.h / 2) });
export const inRect = (r: Rect, x: number, y: number): boolean => x >= r.x && y >= r.y && x < r.x + r.w && y < r.y + r.h;
export function roomAt(map: DungeonMap, x: number, y: number): number {
  for (let i = 0; i < map.rooms.length; i++) if (inRect(map.rooms[i], x, y)) return i;
  return -1;
}
export function isFloor(map: DungeonMap, x: number, y: number): boolean {
  if (x < 0 || y < 0 || x >= map.w || y >= map.h) return false;
  return map.tiles[y * map.w + x] === 1;
}

/** A validated dungeon (each reroll is its own deterministic try from the seed), or throws. */
export function generateDungeon(opts: ProcgenOpts): DungeonMap {
  const cap = opts.maxRerolls ?? 16;
  for (let attempt = 0; attempt < cap; attempt++) {
    const seed = attempt === 0 ? opts.seed : (opts.seed + Math.imul(attempt, 0x9e3779b1)) >>> 0;
    const map = generateOnce({ ...opts, seed });
    if (map && validate(map)) return map;
  }
  throw new Error(`procgen: no dungeon after ${cap} tries for seed ${opts.seed} (${opts.w}x${opts.h}, ${opts.rooms} rooms)`);
}

interface Leaf {
  x: number;
  y: number;
  w: number;
  h: number;
  kids: [number, number] | null;
}

/** One pass: null if the BSP couldn't make enough rooms. */
export function generateOnce(opts: ProcgenOpts): DungeonMap | null {
  const w = Math.min(MAX_MAP, opts.w);
  const h = Math.min(MAX_MAP, opts.h);
  const minLeaf = opts.minLeaf ?? 9;
  const minRoom = opts.minRoom ?? 4;
  const maxRoom = opts.maxRoom ?? 10;
  const rng = makeRng(opts.seed);
  const tiles = new Uint8Array(w * h);

  // BSP: split the biggest splittable leaf until there are `rooms` leaves.
  const nodes: Leaf[] = [{ x: 0, y: 0, w, h, kids: null }];
  let leafCount = 1;
  while (leafCount < opts.rooms) {
    let best = -1;
    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      if (n.kids || (n.w < 2 * minLeaf && n.h < 2 * minLeaf)) continue;
      if (best < 0 || n.w * n.h > nodes[best].w * nodes[best].h) best = i;
    }
    if (best < 0) return null;
    split(rng, nodes, best, minLeaf);
    leafCount++;
  }

  // Leaves in tree order (left to right), and a room in each.
  const leafOrder: number[] = [];
  const walk = (i: number) => {
    const k = nodes[i].kids;
    if (!k) leafOrder.push(i);
    else {
      walk(k[0]);
      walk(k[1]);
    }
  };
  walk(0);
  const roomOf: number[] = new Array<number>(nodes.length).fill(-1);
  const rooms: Rect[] = leafOrder.map((li, ri) => {
    roomOf[li] = ri;
    return carveRoom(rng, nodes[li], minRoom, maxRoom, tiles, w);
  });

  // Corridors: join the two halves of every split by their closest rooms (in the order the splits were made).
  const roomsUnder = (i: number): number[] => {
    const k = nodes[i].kids;
    return k ? [...roomsUnder(k[0]), ...roomsUnder(k[1])] : [roomOf[i]];
  };
  const corridors: Array<Array<{ x: number; y: number }>> = [];
  for (let i = 0; i < nodes.length; i++) {
    const k = nodes[i].kids;
    if (!k) continue;
    const left = roomsUnder(k[0]);
    const right = roomsUnder(k[1]);
    let pa = left[0];
    let pb = right[0];
    let bestD = Infinity;
    for (const a of left) {
      for (const b of right) {
        const ca = roomCenter(rooms[a]);
        const cb = roomCenter(rooms[b]);
        const d = Math.abs(ca.tx - cb.tx) + Math.abs(ca.ty - cb.ty);
        if (d < bestD) {
          bestD = d;
          pa = a;
          pb = b;
        }
      }
    }
    corridors.push(carveCorridor(rng, rooms[pa], rooms[pb], tiles, w, rooms));
  }

  // The boss room is the room furthest from the entrance; it goes last, the entrance first.
  const entrance = rooms[0];
  const dist = flood(tiles, w, h, roomCenter(entrance).tx, roomCenter(entrance).ty);
  let far = rooms.length - 1;
  let farD = -1;
  for (let i = 1; i < rooms.length; i++) {
    const c = roomCenter(rooms[i]);
    const d = dist[c.ty * w + c.tx];
    if (d > farD) {
      farD = d;
      far = i;
    }
  }
  const ordered = [entrance, ...rooms.filter((_, i) => i !== 0 && i !== far), rooms[far]];
  return { w, h, tiles, rooms: ordered, entrance, boss: rooms[far], corridors };
}

function split(rng: Rng, nodes: Leaf[], i: number, minLeaf: number): void {
  const b = nodes[i];
  const canH = b.w >= 2 * minLeaf;
  const canV = b.h >= 2 * minLeaf;
  // Prefer the longer side so rooms stay roughly square; a coin for squares.
  const horizontal = canH && !canV ? true : !canH && canV ? false : b.w === b.h ? rng.next() < 0.5 : b.w > b.h;
  if (horizontal) {
    const at = rng.range(b.x + minLeaf, b.x + b.w - minLeaf);
    nodes.push({ x: b.x, y: b.y, w: at - b.x, h: b.h, kids: null }, { x: at, y: b.y, w: b.x + b.w - at, h: b.h, kids: null });
  } else {
    const at = rng.range(b.y + minLeaf, b.y + b.h - minLeaf);
    nodes.push({ x: b.x, y: b.y, w: b.w, h: at - b.y, kids: null }, { x: b.x, y: at, w: b.w, h: b.y + b.h - at, kids: null });
  }
  b.kids = [nodes.length - 2, nodes.length - 1];
}

/** A room of random size inside the leaf, with a wall border so rooms never touch. */
function carveRoom(rng: Rng, leaf: Leaf, minDim: number, maxDim: number, tiles: Uint8Array, w: number): Rect {
  const rw = rng.range(minDim, Math.max(minDim, Math.min(maxDim, leaf.w - 2)));
  const rh = rng.range(minDim, Math.max(minDim, Math.min(maxDim, leaf.h - 2)));
  const x = rng.range(leaf.x + 1, Math.max(leaf.x + 1, leaf.x + leaf.w - rw - 1));
  const y = rng.range(leaf.y + 1, Math.max(leaf.y + 1, leaf.y + leaf.h - rh - 1));
  for (let yy = y; yy < y + rh; yy++) for (let xx = x; xx < x + rw; xx++) tiles[yy * w + xx] = 1;
  return { x, y, w: rw, h: rh };
}

/** An L-shaped corridor between two room centres (the elbow way round by the rng). Returns its tiles outside rooms. */
function carveCorridor(rng: Rng, a: Rect, b: Rect, tiles: Uint8Array, w: number, rooms: Rect[]): Array<{ x: number; y: number }> {
  const ca = roomCenter(a);
  const cb = roomCenter(b);
  const out: Array<{ x: number; y: number }> = [];
  const put = (x: number, y: number) => {
    tiles[y * w + x] = 1;
    if (!rooms.some((r) => inRect(r, x, y)) && !out.some((p) => p.x === x && p.y === y)) out.push({ x, y });
  };
  const hLine = (x1: number, x2: number, y: number) => {
    const s = Math.sign(x2 - x1) || 1;
    for (let x = x1; x !== x2 + s; x += s) put(x, y);
  };
  const vLine = (y1: number, y2: number, x: number) => {
    const s = Math.sign(y2 - y1) || 1;
    for (let y = y1; y !== y2 + s; y += s) put(x, y);
  };
  if (rng.next() < 0.5) {
    hLine(ca.tx, cb.tx, ca.ty);
    vLine(ca.ty, cb.ty, cb.tx);
  } else {
    vLine(ca.ty, cb.ty, ca.tx);
    hLine(ca.tx, cb.tx, cb.ty);
  }
  return out;
}

/** Walking distance (4-connected) from (sx, sy) to every floor tile; −1 where it can't be reached. */
export function flood(tiles: Uint8Array, w: number, h: number, sx: number, sy: number, blocked?: (i: number) => boolean): Int32Array {
  const dist = new Int32Array(w * h).fill(-1);
  if (tiles[sy * w + sx] !== 1) return dist;
  const q = new Int32Array(w * h);
  let head = 0;
  let tail = 0;
  dist[sy * w + sx] = 0;
  q[tail++] = sy * w + sx;
  while (head < tail) {
    const i = q[head++];
    const x = i % w;
    const y = (i - x) / w;
    const d = dist[i] + 1;
    for (let k = 0; k < 4; k++) {
      if ((k === 0 && x + 1 >= w) || (k === 1 && x === 0) || (k === 2 && y + 1 >= h) || (k === 3 && y === 0)) continue;
      const j = k === 0 ? i + 1 : k === 1 ? i - 1 : k === 2 ? i + w : i - w;
      if (dist[j] >= 0 || tiles[j] !== 1 || (blocked && blocked(j))) continue;
      dist[j] = d;
      q[tail++] = j;
    }
  }
  return dist;
}

/** Every floor tile can be reached from the entrance (wyrdloom's validator). */
export function validate(map: DungeonMap): boolean {
  const c = roomCenter(map.entrance);
  const dist = flood(map.tiles, map.w, map.h, c.tx, c.ty);
  for (let i = 0; i < map.tiles.length; i++) if (map.tiles[i] === 1 && dist[i] < 0) return false;
  return map.rooms.length >= 2;
}
