/**
 * Mazes for Maze Duel, and moving about in them. Making a maze (a random walk through a grid that is the same turned half
 * way round, a ring round the gate, a few shortcuts, keys in matching places) follows Bui Huynh Hung's Maze Duel
 * (github.com/buihuynhhung/maze-duel, MIT, LICENSE.txt here). Tiles are plain numbers, y * size + x.
 */
import type { World } from './config';

export type Side = 0 | 1;
/** up, right, down, left; the opposite way is (d + 2) % 4. */
export type Dir = 0 | 1 | 2 | 3;
export const DIRS: readonly Dir[] = [0, 1, 2, 3];
export const back = (d: Dir): Dir => ((d + 2) % 4) as Dir;

export interface Maze {
  size: number;
  /** 1 where you can walk. */
  cells: readonly number[];
  exit: number;
  starts: readonly [number, number];
  keys: readonly [readonly number[], readonly number[]];
  gems: readonly [number, number];
  /** Pick-up places: 2n is on side 0's half, 2n + 1 its twin. */
  pickups: readonly number[];
  doors: readonly { at: number; lever: number }[];
  /** Two swirls, or none. */
  warps: readonly number[];
  ghost: number;
}

/** Random numbers from a number that is kept (and given back), so states stay plain JSON. */
export function nextRandom(n: number): [number, number] {
  const seed = (n + 0x6d2b79f5) >>> 0;
  let v = Math.imul(seed ^ (seed >>> 15), seed | 1);
  v ^= v + Math.imul(v ^ (v >>> 7), v | 61);
  return [((v ^ (v >>> 14)) >>> 0) / 4294967296, seed];
}
function randomFrom(seed: number) {
  let kept = seed >>> 0;
  return () => {
    const [value, next] = nextRandom(kept);
    kept = next;
    return value;
  };
}
function shuffled<T>(list: readonly T[], random: () => number): T[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function stepTo(size: number, at: number, d: Dir): number {
  const x = at % size;
  if (d === 0) return at >= size ? at - size : -1;
  if (d === 2) return at < size * (size - 1) ? at + size : -1;
  if (d === 1) return x < size - 1 ? at + 1 : -1;
  return x > 0 ? at - 1 : -1;
}

/** What may be walked now: the maze, holes dug, doors shut. */
export interface Ground {
  maze: Maze;
  dug: readonly number[];
  shut: readonly number[];
}

export function canEnter(g: Ground, tile: number, gateOpen: boolean): boolean {
  if (tile < 0) return false;
  if (g.maze.cells[tile] !== 1 && !g.dug.includes(tile)) return false;
  if (tile === g.maze.exit && !gateOpen) return false;
  return !g.shut.includes(tile);
}

/** Steps from a tile to every other (-1: no way), and the first way to turn to get there. Swirls count. */
export function walkFrom(g: Ground, from: number, gateOpen: boolean): { steps: Int16Array; first: Int8Array } {
  const { size, cells, warps } = g.maze;
  const steps = new Int16Array(cells.length).fill(-1);
  const first = new Int8Array(cells.length).fill(-1);
  steps[from] = 0;
  const queue = [from];
  for (let i = 0; i < queue.length; i++) {
    const at = queue[i];
    for (const d of DIRS) {
      let to = stepTo(size, at, d);
      if (!canEnter(g, to, gateOpen)) continue;
      if (warps.includes(to)) to = warps[0] === to ? warps[1] : warps[0];
      if (steps[to] >= 0) continue;
      steps[to] = steps[at] + 1;
      first[to] = i === 0 ? d : first[at];
      // The gate ends the run: nobody walks through it to somewhere else.
      if (to !== g.maze.exit) queue.push(to);
    }
  }
  return { steps, first };
}

/** The best way round the keys left and then to the gate: its length, and the way to turn now. */
export function bestRoute(g: Ground, from: number, left: readonly number[]): { steps: number; first: Dir | -1 } {
  if (!left.length) {
    const w = walkFrom(g, from, true);
    return { steps: w.steps[g.maze.exit] < 0 ? Infinity : w.steps[g.maze.exit], first: w.first[g.maze.exit] as Dir | -1 };
  }
  const here = walkFrom(g, from, false);
  const between = left.map((k) => walkFrom(g, k, false).steps);
  const last = left.map((k) => walkFrom(g, k, true).steps[g.maze.exit]);
  const cost = (n: number) => (n < 0 ? Infinity : n);
  const solve = (at: number, rest: number[]): number =>
    rest.length ? Math.min(...rest.map((k) => cost(between[at][left[k]]) + solve(k, rest.filter((r) => r !== k)))) : cost(last[at]);
  let best = { steps: Infinity, first: -1 as Dir | -1 };
  const all = left.map((_, i) => i);
  for (const k of all) {
    const steps = cost(here.steps[left[k]]) + solve(k, all.filter((r) => r !== k));
    if (steps < best.steps) best = { steps, first: here.first[left[k]] as Dir | -1 };
  }
  return best;
}

type Plan = Pick<World, 'size' | 'pickups' | 'doors' | 'warps'>;

function tryMaze(seed: number, plan: Plan): Maze | null {
  const { size } = plan;
  const random = randomFrom(seed);
  const cells = Array<number>(size * size).fill(0);
  const turn = (i: number) => size * size - 1 - i;
  const pair = (i: number) => Math.min(i, turn(i));
  const open = (i: number) => {
    cells[i] = cells[turn(i)] = 1;
  };
  const nodes: number[] = [];
  for (let y = 1; y < size - 1; y += 2) for (let x = 1; x < size - 1; x += 2) nodes.push(y * size + x);
  nodes.forEach(open);

  const walls = new Map<number, { wall: number; a: number; b: number }[]>(nodes.map((n) => [pair(n), []]));
  for (const a of nodes) {
    for (const [wall, b] of [[a + 1, a + 2], [a + size, a + 2 * size]] as const) {
      if (cells[b] !== 1 || (b === a + 2 && b % size < 2)) continue;
      walls.get(pair(a))?.push({ wall, a, b });
      walls.get(pair(b))?.push({ wall, a, b });
    }
  }
  const mid = (size - 1) / 2;
  const exit = mid * size + mid;
  const hub = mid % 2 ? exit : exit - size - 1;
  const seen = new Set<number>();
  const visit = (id: number) => {
    seen.add(id);
    for (const { wall, a, b } of shuffled(walls.get(id) ?? [], random)) {
      const other = pair(a) === id ? pair(b) : pair(a);
      if (seen.has(other)) continue;
      open(wall);
      visit(other);
    }
  };
  visit(pair(hub));
  // A ring round the gate joins both halves while the gate is shut.
  cells[exit] = 1;
  const r = mid % 2 === 0 ? 1 : 2;
  for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (Math.max(Math.abs(x), Math.abs(y)) === r) cells[exit + y * size + x] = 1;
  if (r === 2) for (const d of [-1, 1, -size, size]) cells[exit + d] = 1;
  const more = [...new Set([...walls.values()].flat().map((w) => pair(w.wall)))].filter((w) => !cells[w]);
  shuffled(more, random).slice(0, Math.ceil(nodes.length * 0.09)).forEach(open);

  const start = (size - 2) * size + 1;
  const used = new Set<number>([pair(start), pair(hub)]);
  const pickNode = (score: (n: number) => number): number => {
    let best = -1;
    let least = Infinity;
    for (const n of nodes) {
      if (used.has(pair(n))) continue;
      const s = score(n);
      if (s < least) [best, least] = [n, s];
    }
    if (best >= 0) used.add(pair(best));
    return best;
  };
  const near = (fx: number, fy: number) => pickNode((n) => Math.abs((n % size) - size * fx) + Math.abs(Math.floor(n / size) - size * fy) + random() * 4);
  const keys = [near(0.2, 0.27), near(0.72, 0.72), near(0.72, 0.4)];
  const bare: Maze = { size, cells, exit, starts: [start, turn(start)], keys: [keys, keys.map(turn)], gems: [0, 0], pickups: [], doors: [], warps: [], ghost: hub };
  const ground: Ground = { maze: bare, dug: [], shut: [] };

  // Swirls sit at dead ends where they can, so popping out of one always leads somewhere.
  const ways = (n: number) => DIRS.filter((d) => cells[stepTo(size, n, d)] === 1).length;
  let warps: number[] = [];
  if (plan.warps) {
    const w = pickNode((n) => (ways(n) === 1 ? 0 : 50) + Math.abs(Math.floor(n / size) - mid) + random() * 8);
    warps = [w, turn(w)];
  }
  // The diamond is off the way: far from the start and from every key.
  const from = [start, ...keys].map((k) => walkFrom(ground, k, false).steps);
  const gem = pickNode((n) => -Math.min(...from.map((s) => s[n])) + random() * 3);
  const pickups: number[] = [];
  for (let i = 0; i < plan.pickups; i++) {
    const n = pickNode(() => random());
    pickups.push(n, turn(n));
  }
  // Doors go only where every place can still be reached with all of them shut, so nobody is ever locked in.
  const doors: { at: number; lever: number }[] = [];
  const links = shuffled([...new Set([...walls.values()].flat().map((w) => pair(w.wall)))].filter((w) => cells[w] && !used.has(w)), random);
  for (const at of links) {
    if (doors.length >= plan.doors * 2) break;
    const shut = [...doors.map((d) => d.at), at, turn(at)];
    if (Math.abs((at % size) - mid) <= r + 1 && Math.abs(Math.floor(at / size) - mid) <= r + 1) continue;
    const all = walkFrom({ maze: bare, dug: [], shut }, start, false).steps;
    if (cells.some((c, i) => c === 1 && i !== exit && all[i] < 0 && !shut.includes(i))) continue;
    const away = walkFrom(ground, at, false).steps;
    const lever = nodes.filter((n) => !used.has(pair(n)) && away[n] >= 1 && away[n] <= 5).sort((a, b) => away[a] - away[b])[0];
    if (lever === undefined) continue;
    used.add(pair(lever));
    doors.push({ at, lever }, { at: turn(at), lever: turn(lever) });
  }
  if ([...keys, gem, ...warps, ...pickups].some((n) => n < 0) || doors.length < plan.doors * 2) return null;
  const maze: Maze = { ...bare, gems: [gem, turn(gem)], pickups, doors, warps };
  const g: Ground = { maze, dug: [], shut: doors.map((d) => d.at) };
  const way = [0, 1].map((s) => bestRoute({ ...g, shut: [] }, maze.starts[s], maze.keys[s]).steps);
  // Every place reachable, both ways the same length, and not over too soon or too long.
  const all = walkFrom(g, start, false).steps;
  const wanted = [...maze.keys.flat(), ...maze.gems, ...maze.pickups, ...maze.doors.map((d) => d.lever)];
  if (wanted.some((n) => all[n] < 0) || way[0] !== way[1] || way[0] < size * 3.7 || way[0] > size * 6) return null;
  return maze;
}

const made = new Map<string, Maze>();
/** The same seed and world give the same maze everywhere: the room sends only the seed. */
export function makeMaze(seed: number, plan: Plan): Maze {
  const key = `${seed}:${plan.size}:${plan.pickups}:${plan.doors}:${plan.warps}`;
  const had = made.get(key);
  if (had) return had;
  let maze: Maze | null = null;
  for (let i = 0; !maze && i < 1500; i++) maze = tryMaze((seed + i * 1013) >>> 0, plan);
  if (!maze) throw new Error(`no maze for ${key}`);
  if (made.size > 40) made.clear();
  made.set(key, maze);
  return maze;
}

// ------------------------------------------------------------------------------------------------ running

/**
 * A runner goes by itself: along a corridor, round its bends, straight over a crossing. It turns where `want` says as soon
 * as it can, and stops where it can't go on without being told. One press a corner, so slow wifi and small fingers are fine.
 */
export interface Runner {
  at: number;
  /** The next tile, or -1 when standing. */
  to: number;
  /** How far to it, 0 to 1. */
  p: number;
  dir: Dir | -1;
  want: Dir | -1;
}
export const standing = (at: number): Runner => ({ at, to: -1, p: 0, dir: -1, want: -1 });

/** Picks the next tile from the tile it is on. */
export function choose(g: Ground, r: Runner, gateOpen: boolean) {
  const { size } = g.maze;
  const free = (d: Dir) => canEnter(g, stepTo(size, r.at, d), gateOpen);
  let go: Dir | -1 = -1;
  if (r.want !== -1 && free(r.want)) go = r.want;
  else if (r.dir !== -1) {
    if (free(r.dir)) go = r.dir;
    else {
      const ways = DIRS.filter((d) => d !== back(r.dir as Dir) && free(d));
      if (ways.length === 1) {
        go = ways[0];
        r.want = go;
      }
    }
  }
  r.p = 0;
  if (go === -1) {
    r.to = -1;
    return;
  }
  r.dir = go;
  r.to = stepTo(size, r.at, go);
}

/** Pressed this soon after leaving a corner (in tiles), a turn still counts for that corner. */
const JUST_LEFT = 0.45;

/** A press. Turning round works at once, even between two tiles. */
export function press(g: Ground, r: Runner, d: Dir, gateOpen: boolean, late = JUST_LEFT) {
  r.want = d;
  if (r.to === -1) choose(g, r, gateOpen);
  else if (r.dir !== -1 && d !== r.dir && d !== back(r.dir) && r.p < late && canEnter(g, stepTo(g.maze.size, r.at, d), gateOpen)) {
    r.dir = d;
    r.to = stepTo(g.maze.size, r.at, d);
  }
  else if (r.dir !== -1 && d === back(r.dir)) {
    [r.at, r.to] = [r.to, r.at];
    r.p = 1 - r.p;
    r.dir = d;
  }
}

/** After a swirl: out the only way there is, or wait to be told. */
export function popOut(g: Ground, r: Runner) {
  const twin = g.maze.warps[0] === r.at ? g.maze.warps[1] : g.maze.warps[0];
  r.at = twin;
  const ways = DIRS.filter((d) => canEnter(g, stepTo(g.maze.size, twin, d), false));
  r.want = r.dir = ways.length === 1 ? ways[0] : -1;
}

/**
 * Runs on by `steps` tiles (a fraction is fine). `arrive` is told each new tile, before the next is chosen; false stops it
 * there. `gateOpen` is asked each time, since a key may just have been picked up.
 */
export function runOn(g: Ground, r: Runner, steps: number, gateOpen: () => boolean, arrive: (tile: number) => boolean) {
  let left = steps;
  if (r.to === -1 && r.want !== -1) choose(g, r, gateOpen());
  while (left > 0 && r.to !== -1) {
    // A door shut in front of me: back to the tile I came from.
    if (g.shut.includes(r.to)) {
      r.to = -1;
      r.p = 0;
      r.want = -1;
      return;
    }
    const need = 1 - r.p;
    if (left < need) {
      r.p += left;
      return;
    }
    left -= need;
    r.at = r.to;
    r.p = 0;
    r.to = -1;
    if (!arrive(r.at)) return;
    if (g.maze.warps.includes(r.at)) popOut(g, r);
    choose(g, r, gateOpen());
  }
}
