/**
 * Maze Duel's rules (docs/MAZEDUEL-PLAN.md): two explorers race through the same maze, each for their own three keys and
 * then the gate in the middle. First to win enough mazes takes the match. Run by the live rooms for two friends and in the
 * page against the computer (docs/game-guide/12-two-player-live.md).
 *
 * Before each maze both pupils answer their own two ladder questions at the same moment; right answers fill the bag they
 * start it with. A round goes: quiz, look (plan your way), run, done (who won it), and again.
 */
import { BREAK, breakBoost, breakComputer, breakTick, breakWon, newBreak, READ_BREAK, type QuestionBreak } from '../duo/break';
import type { DuoRules, Seat } from '../duo/types';
import {
  BAG, DIZZY, DONE_MS, DOOR, FLYING, GHOST_RATE, ITEMS, JAM, LATE_MS, LEVELS, LOOK_MS, LOOKS, MIDDLING, MOST_MAZES, OWL_MS, SHIELD_MS,
  STEP_MS, WORLDS, ZOOM, readSetup, rivalSkill, type ItemKind, type Setup, type Skill, type World,
} from './config';
import {
  DIRS, back, bestRoute, canEnter, choose, makeMaze, nextRandom, press, runOn, standing, stepTo, walkFrom, type Dir, type Ground, type Maze, type Runner,
} from './maze';

const SEATS = [0, 1] as const;
const other = (s: Seat): Seat => (s === 0 ? 1 : 0);
export type Phase = 'quiz' | 'look' | 'run' | 'done' | 'end';
export type Happening = 'key' | 'item' | 'gem' | 'zoom' | 'shield' | 'jam' | 'dig' | 'owl' | 'stuck' | 'saved' | 'dizzy' | 'door' | 'warp' | 'no' | 'gate';

interface Body extends Runner {
  keys: number;
  bag: ItemKind[];
  /** Until when (ms into this maze) each lasts. */
  zoom: number;
  slow: number;
  shield: number;
  owl: number;
  dizzy: number;
  safe: number;
  /** The last few tiles left, newest first, for a turn that comes late. */
  trail: { at: number; ms: number }[];
  /** The computer's: when it may move again and when it next thinks about its bag. */
  think: number;
  bagAt: number;
}

export interface Tally {
  keys: number;
  jams: number;
  doors: number;
  digs: number;
  zooms: number;
  gems: number;
}

export interface MazeState {
  setup: Setup;
  seed: number;
  random: number;
  computer: [boolean, boolean];
  /** Played by a pupil from the start of the match (or a computer rival with its own skill). */
  rival: [boolean, boolean];
  phase: Phase;
  /** Ms into this phase. */
  ms: number;
  n: number;
  won: [number, number];
  /** Each maze: who won, their time, and whose diamond was found. */
  mazes: { winner: Seat | null; ms: number; gems: [boolean, boolean] }[];
  pause: QuestionBreak | null;
  bodies: [Body, Body];
  taken: number[];
  gems: [boolean, boolean];
  jams: { at: number; by: Seat; until: number }[];
  dug: number[];
  doors: { shut: number; ready: number }[];
  ghost: Runner | null;
  said: { k: number; s: Seat; w: Happening; at: number }[];
  k: number;
  tally: [Tally, Tally];
  over: { winner: Seat | null } | null;
}

export interface RunnerView {
  a: number;
  t: number;
  p: number;
  d: number;
  w: number;
  /** Keys held, as bits. */
  k: number;
  /** Tiles a second now. */
  v: number;
  /** zoom 1, slowed 2, bubble 4, owl eyes 8, dizzy 16. */
  e: number;
}

export interface MazeView {
  ph: Phase;
  n: number;
  won: [number, number];
  need: number;
  /** The maze to draw: its seed (the world says the rest). */
  seed: number;
  world: number;
  /** Ms left of this phase (of the maze, while running). */
  left: number;
  quiz: { answered: [number, number]; right: number } | null;
  r: [RunnerView, RunnerView];
  bag: ItemKind[];
  taken: number[];
  gems: [boolean, boolean];
  jams: [number, Seat][];
  dug: number[];
  /** For each door: 0 open, 1 shut, 2 resting. */
  doors: number[];
  ghosts: [number, number, number][];
  said: { k: number; s: Seat; w: Happening; at: number }[];
  mazes: { winner: Seat | null; ms: number; gems: [boolean, boolean] }[];
  tally: [Tally, Tally];
}

const body = (at: number): Body => ({
  ...standing(at), keys: 0, bag: [], zoom: 0, slow: 0, shield: 0, owl: 0, dizzy: 0, safe: 0, trail: [], think: 0, bagAt: 2500,
});
const noTally = (): Tally => ({ keys: 0, jams: 0, doors: 0, digs: 0, zooms: 0, gems: 0 });

const random = (s: MazeState): number => {
  const [value, next] = nextRandom(s.random);
  s.random = next;
  return value;
};
export const worldOf = (s: { setup: Setup }): World => WORLDS[s.setup.world];
export const needOf = (setup: Setup): number => (setup.mode === 'road' ? LEVELS[setup.level].need : setup.mode === 'day' ? 1 : 2);
/** Maze Road and the Maze of the Day are the same mazes for everyone; a duel's are new every time. */
export const mazeSeed = (s: Pick<MazeState, 'setup' | 'seed' | 'n'>): number =>
  s.setup.mode === 'road' ? 40_000 + s.setup.level * 97 + s.n : s.setup.mode === 'day' ? s.setup.day * 3 : (s.seed + s.n * 131) >>> 0;
const mazeOf = (s: MazeState): Maze => makeMaze(mazeSeed(s), worldOf(s));
const shutDoors = (s: MazeState, maze: Maze) => maze.doors.flatMap((d, i) => (s.doors[i].shut > s.ms ? [d.at] : []));
const ground = (s: MazeState): Ground => {
  const maze = mazeOf(s);
  return { maze, dug: s.dug, shut: shutDoors(s, maze) };
};
const skillOf = (s: MazeState, seat: Seat): Skill => (seat === 1 && s.rival[1] && s.setup.mode === 'road' ? rivalSkill(s.setup) : MIDDLING);

function say(s: MazeState, seat: Seat, w: Happening, at = s.bodies[seat].at) {
  s.said = [...s.said.slice(-5), { k: ++s.k, s: seat, w, at }];
}

function quiz(s: MazeState) {
  s.phase = 'quiz';
  s.ms = 0;
  s.pause = newBreak([s.computer[0] ? skillOf(s, 0).good : null, s.computer[1] ? skillOf(s, 1).good : null]);
}

function lay(s: MazeState) {
  const maze = mazeOf(s);
  const world = worldOf(s);
  const items = s.pause ? SEATS.map((seat) => breakWon(s.pause as QuestionBreak, seat)) : [0, 0];
  const both = s.pause ? SEATS.map((seat) => (s.pause as QuestionBreak).right[seat] >= BREAK.each) : [false, false];
  s.bodies = [body(maze.starts[0]), body(maze.starts[1])];
  for (const seat of SEATS) {
    const b = s.bodies[seat];
    const from = Math.floor(random(s) * world.items.length);
    for (let i = 0; i < Math.min(BAG, items[seat]); i++) b.bag.push(world.items[(from + i) % world.items.length]);
    if (both[seat]) b.zoom = FLYING.ms;
  }
  s.taken = [];
  s.gems = [false, false];
  s.jams = [];
  s.dug = [];
  s.doors = maze.doors.map(() => ({ shut: 0, ready: 0 }));
  s.ghost = world.ghosts ? standing(maze.ghost) : null;
  s.pause = null;
  s.phase = 'look';
  s.ms = 0;
}

const rate = (s: MazeState, seat: Seat): number => {
  const b = s.bodies[seat];
  if (b.dizzy > s.ms) return 0;
  return (b.zoom > s.ms ? ZOOM.rate : 1) * (b.slow > s.ms ? JAM.rate : 1) * (s.computer[seat] ? skillOf(s, seat).pace : 1);
};

function hit(s: MazeState, seat: Seat, what: 'stuck' | 'dizzy'): void {
  const b = s.bodies[seat];
  if (b.shield > s.ms) {
    b.shield = 0;
    if (what === 'dizzy') b.safe = s.ms + DIZZY.safeMs;
    say(s, seat, 'saved');
    return;
  }
  if (what === 'stuck') b.slow = s.ms + JAM.ms;
  else {
    b.dizzy = s.ms + DIZZY.ms;
    b.safe = b.dizzy + DIZZY.safeMs;
  }
  say(s, seat, what);
}

/** A runner is on a new tile. False once they are through the gate. */
function arrive(s: MazeState, seat: Seat, maze: Maze, tile: number): boolean {
  const b = s.bodies[seat];
  const key = maze.keys[seat].indexOf(tile);
  if (key >= 0 && !(b.keys & (1 << key))) {
    b.keys |= 1 << key;
    s.tally[seat].keys++;
    say(s, seat, b.keys === 7 ? 'gate' : 'key', tile);
  }
  if (tile === maze.gems[seat] && !s.gems[seat]) {
    s.gems[seat] = true;
    s.tally[seat].gems++;
    say(s, seat, 'gem', tile);
  }
  const lying = maze.pickups.indexOf(tile);
  if (lying >= 0 && !s.taken.includes(lying) && b.bag.length < BAG) {
    s.taken.push(lying);
    // The twin place holds the same thing, so both halves are alike.
    b.bag.push(pickupKind(mazeSeed(s), worldOf(s), lying));
    say(s, seat, 'item', tile);
  }
  const jam = s.jams.findIndex((j) => j.at === tile && j.by !== seat);
  if (jam >= 0) {
    s.tally[other(seat)].jams++;
    s.jams.splice(jam, 1);
    hit(s, seat, 'stuck');
  }
  if (maze.warps.includes(tile)) say(s, seat, 'warp', tile);
  return tile !== maze.exit;
}

/** What lies at a pick-up place (the page works it out too, to draw it). */
export const pickupKind = (seed: number, world: World, place: number): ItemKind =>
  world.items[Math.floor(nextRandom((seed * 31 + Math.floor(place / 2) * 977) >>> 0)[0] * world.items.length)];

function move(s: MazeState, seat: Seat, steps: number) {
  const g = ground(s);
  const b = s.bodies[seat];
  let at = b.at;
  runOn(g, b, steps, () => b.keys === 7, (tile) => {
    b.trail = [{ at, ms: s.ms }, ...b.trail.slice(0, 4)];
    const on = arrive(s, seat, g.maze, tile);
    at = tile;
    if (g.maze.warps.includes(tile)) b.trail = [];
    if (on && s.computer[seat] && !g.maze.warps.includes(tile)) steer(s, seat, g, true);
    return on;
  });
}

const open = (g: Ground, b: Body, d: Dir, at = b.at) => canEnter(g, stepTo(g.maze.size, at, d), b.keys === 7);
const keysLeft = (maze: Maze, seat: Seat, keys: number) => maze.keys[seat].filter((_, i) => !(keys & (1 << i)));

/** The computer picks its way at a corner. `moving`: it is running and only chooses where there is a choice. */
function steer(s: MazeState, seat: Seat, g: Ground, moving: boolean) {
  const b = s.bodies[seat];
  const ways = DIRS.filter((d) => open(g, b, d));
  const on = b.dir === -1 ? ways : ways.filter((d) => d !== back(b.dir as Dir));
  if (moving && on.length === 1 && random(s) > 0.02) {
    // A bend: mostly just follow it, but turn round if a key was the reason for coming.
    const best = bestRoute(g, b.at, keysLeft(g.maze, seat, b.keys)).first;
    b.want = best === back(b.dir as Dir) && g.maze.keys[seat].includes(b.at) ? best : on[0];
    return;
  }
  const skill = skillOf(s, seat);
  const best = bestRoute(g, b.at, keysLeft(g.maze, seat, b.keys)).first;
  const lost = on.length > 1 && random(s) < skill.wrong * (worldOf(s).dark && b.owl <= s.ms ? 1.3 : 1);
  b.want = lost ? on[Math.floor(random(s) * on.length)] : best === -1 ? (ways[0] ?? -1) : best;
  if (on.length > 1 && random(s) < 0.4) b.think = s.ms + skill.think * (0.5 + random(s));
}

/** The computer uses its bag when it makes sense to. */
function useBag(s: MazeState, seat: Seat, g: Ground) {
  const b = s.bodies[seat];
  if (s.ms < b.bagAt) return;
  b.bagAt = s.ms + 1500 + random(s) * 2500;
  const them = s.bodies[other(seat)];
  const near = walkFrom(g, them.at, false).steps[b.at];
  const slot = b.bag.findIndex((kind) => {
    if (kind === 'jam') return near >= 2 && near <= 14;
    if (kind === 'dig') return b.dir !== -1 && canDig(g, b) >= 0 && random(s) < 0.4;
    return true;
  });
  if (slot >= 0) use(s, seat, slot, g);
}

/** The wall in front that a digger would open, or -1: it must have a path behind it, and never the outside wall. */
export function canDig(g: Ground, b: Pick<Runner, 'at' | 'to' | 'dir' | 'want'>, facing?: number): number {
  const d = facing ?? (b.want !== -1 ? b.want : b.dir);
  if (d === -1) return -1;
  const { size, exit } = g.maze;
  const wall = stepTo(size, b.at, d as Dir);
  if (wall < 0 || g.maze.cells[wall] === 1 || g.dug.includes(wall)) return -1;
  const far = stepTo(size, wall, d as Dir);
  return far >= 0 && far !== exit && (g.maze.cells[far] === 1 || g.dug.includes(far)) ? wall : -1;
}

/** Digs the way they are facing if they can, else whichever wall beside them can be dug. */
export function digAt(g: Ground, b: Pick<Runner, 'at' | 'to' | 'dir' | 'want'>): { wall: number; d: Dir } | null {
  const asked = [b.want, b.dir].filter((d): d is Dir => d !== -1);
  for (const d of [...asked, ...DIRS]) {
    const wall = canDig(g, b, d);
    if (wall >= 0) return { wall, d };
  }
  return null;
}

function use(s: MazeState, seat: Seat, slot: number, g: Ground) {
  const b = s.bodies[seat];
  const kind = b.bag[slot];
  if (!kind || b.dizzy > s.ms) return;
  if (kind === 'jam') {
    const { maze } = g;
    const no = [maze.exit, ...maze.starts, ...maze.keys[0], ...maze.keys[1], ...maze.warps];
    if (no.includes(b.at) || s.jams.some((j) => j.at === b.at)) return say(s, seat, 'no');
    const mine = s.jams.filter((j) => j.by === seat);
    if (mine.length >= JAM.most) s.jams = s.jams.filter((j) => j !== mine[0]);
    s.jams.push({ at: b.at, by: seat, until: s.ms + JAM.lasts });
  } else if (kind === 'dig') {
    const hole = digAt(g, b);
    if (!hole) return say(s, seat, 'no');
    s.dug.push(hole.wall);
    s.tally[seat].digs++;
    press({ ...g, dug: s.dug }, b, hole.d, b.keys === 7);
  } else if (kind === 'zoom') {
    b.zoom = Math.max(b.zoom, s.ms) + ZOOM.ms;
    s.tally[seat].zooms++;
  } else if (kind === 'shield') b.shield = s.ms + SHIELD_MS;
  else b.owl = s.ms + OWL_MS;
  b.bag.splice(slot, 1);
  say(s, seat, kind);
}

/** The door whose lever is under or beside this tile, or -1. */
export function doorNear(maze: Maze, at: number): number {
  const reach = [at, ...DIRS.map((d) => stepTo(maze.size, at, d))];
  return maze.doors.findIndex((d) => reach.includes(d.lever));
}

function pull(s: MazeState, seat: Seat, g: Ground) {
  const n = doorNear(g.maze, s.bodies[seat].at);
  if (n < 0 || s.bodies[seat].dizzy > s.ms) return;
  const at = g.maze.doors[n].at;
  if (s.doors[n].ready > s.ms || s.bodies.some((b) => b.at === at || b.to === at)) return say(s, seat, 'no');
  s.doors[n] = { shut: s.ms + DOOR.ms, ready: s.ms + DOOR.ms + DOOR.restMs };
  s.tally[seat].doors++;
  say(s, seat, 'door', at);
}

/**
 * A turn the pupil's screen has already made at the corner `at`, but whose message was slow. If the runner has gone past, it
 * goes back to that corner and on from there. True: nothing more to do.
 */
function lateTurn(s: MazeState, seat: Seat, d: Dir, at: number, g: Ground): boolean {
  const b = s.bodies[seat];
  if (b.dizzy > s.ms) return false;
  if (b.at === at) {
    if (b.to !== -1 && b.dir === d) return true;
    press(g, b, d, b.keys === 7, 1);
    return true;
  }
  const i = b.trail.findIndex((t) => t.at === at);
  if (i < 0 || s.ms - b.trail[i].ms > LATE_MS || !open(g, b, d, at)) {
    // Not there yet, or no way through there: it is for the next corner it fits, never for one just passed.
    if (d === back(b.dir as Dir) && b.dir !== -1) return false;
    b.want = d;
    return true;
  }
  // Went that way from there already.
  if (stepTo(g.maze.size, at, d) === (b.trail[i - 1]?.at ?? b.at)) return true;
  const { ms } = b.trail[i];
  Object.assign(b, { at, to: -1, p: 0, dir: d, want: d, trail: [] });
  choose(g, b, b.keys === 7);
  move(s, seat, ((s.ms - ms) / STEP_MS) * rate(s, seat));
  return true;
}

function finishMaze(s: MazeState, winner: Seat | null) {
  s.mazes.push({ winner, ms: Math.round(s.ms), gems: [...s.gems] });
  if (winner !== null) s.won[winner]++;
  s.phase = 'done';
  s.ms = 0;
}

/** Out of time: more keys wins, then the shorter way left. */
function timeUp(s: MazeState, g: Ground): Seat | null {
  const count = (k: number) => (k & 1) + ((k >> 1) & 1) + ((k >> 2) & 1);
  const [a, b] = s.bodies.map((x) => count(x.keys));
  if (a !== b) return a > b ? 0 : 1;
  const [c, d] = SEATS.map((seat) => bestRoute({ ...g, shut: [] }, s.bodies[seat].at, keysLeft(g.maze, seat, s.bodies[seat].keys)).steps);
  return c === d ? null : c < d ? 0 : 1;
}

function run(s: MazeState, ms: number) {
  s.ms += ms;
  s.jams = s.jams.filter((j) => j.until > s.ms);
  const g = ground(s);
  if (s.ghost) {
    const ghost = s.ghost;
    runOn({ ...g, shut: [] }, ghost, (ms / STEP_MS) * GHOST_RATE, () => false, () => {
      const ways = DIRS.filter((d) => canEnter(g, stepTo(g.maze.size, ghost.at, d), false) && (ghost.dir === -1 || d !== back(ghost.dir)));
      ghost.want = ways.length ? ways[Math.floor(random(s) * ways.length)] : ghost.dir === -1 ? 0 : back(ghost.dir);
      return true;
    });
    // Nothing chosen yet, or shut in: any way will do.
    if (ghost.to === -1) ghost.want = DIRS[Math.floor(random(s) * 4)];
  }
  // Turn and turn about, so neither seat is always first.
  const first: Seat = Math.floor(s.ms / 50) % 2 ? 1 : 0;
  for (const seat of [first, other(first)] as const) {
    const b = s.bodies[seat];
    if (s.computer[seat]) {
      if (b.to === -1 && b.think <= s.ms) steer(s, seat, ground(s), false);
      useBag(s, seat, g);
      if (b.think > s.ms && b.p === 0) continue;
    }
    move(s, seat, (ms / STEP_MS) * rate(s, seat));
    if (s.ghost && b.safe <= s.ms) {
      const on = (r: Runner) => (r.to !== -1 && r.p > 0.5 ? r.to : r.at);
      const spot = on(s.ghost);
      if (on(b) === spot || on(b) === g.maze.cells.length - 1 - spot) hit(s, seat, 'dizzy');
    }
  }
  const home = SEATS.filter((seat) => s.bodies[seat].at === g.maze.exit);
  if (home.length === 2) {
    // Both at once: a maze each.
    s.won[0]++;
    s.won[1]++;
    finishMaze(s, null);
  } else if (home.length === 1) finishMaze(s, home[0]);
  else if (s.ms >= worldOf(s).secs * 1000) finishMaze(s, timeUp(s, ground(s)));
}

const view = (s: MazeState, b: Body, seat: Seat): RunnerView => ({
  a: b.at, t: b.to, p: Math.round(b.p * 100) / 100, d: b.dir, w: b.want, k: b.keys, v: Math.round(((1000 / STEP_MS) * rate(s, seat)) * 10) / 10,
  e: (b.zoom > s.ms ? 1 : 0) + (b.slow > s.ms ? 2 : 0) + (b.shield > s.ms ? 4 : 0) + (b.owl > s.ms ? 8 : 0) + (b.dizzy > s.ms ? 16 : 0),
});

export const mazeduel: DuoRules<MazeState> = {
  id: 'mazeduel',
  tickMs: 50,
  maxMessage: 120,
  readPick: (raw, seat) => (LOOKS.some((l) => l.id === raw) ? raw : LOOKS[seat].id),
  start({ seed, bots, setup }) {
    const safe = readSetup(setup);
    const s: MazeState = {
      setup: safe, seed: seed >>> 0, random: seed >>> 0, computer: [...bots], rival: [...bots], phase: 'quiz', ms: 0, n: 1, won: [0, 0], mazes: [],
      pause: null, bodies: [body(0), body(0)], taken: [], gems: [false, false], jams: [], dug: [], doors: [], ghost: null, said: [], k: 0,
      tally: [noTally(), noTally()], over: null,
    };
    // The maze is there behind the questions, so the picture is never empty.
    const maze = mazeOf(s);
    s.bodies = [body(maze.starts[0]), body(maze.starts[1])];
    s.doors = maze.doors.map(() => ({ shut: 0, ready: 0 }));
    quiz(s);
    return s;
  },
  input(s, seat, raw) {
    if (s.phase !== 'run' || !raw || typeof raw !== 'object' || s.computer[seat]) return;
    const m = raw as { d?: unknown; at?: unknown; use?: unknown; pull?: unknown };
    const b = s.bodies[seat];
    const g = ground(s);
    if (m.d === 0 || m.d === 1 || m.d === 2 || m.d === 3) {
      if (typeof m.at === 'number' && lateTurn(s, seat, m.d, m.at, g)) return;
      press(g, b, m.d, b.keys === 7);
    }
    if (typeof m.use === 'string' && m.use in ITEMS) use(s, seat, b.bag.indexOf(m.use as ItemKind), g);
    if (m.pull === 1) pull(s, seat, g);
  },
  boost(s, seat, b) {
    if (!s.pause) return;
    breakBoost(s.pause, seat, b, READ_BREAK);
    // Nobody waits for a computer player: once the pupil is done, its answers come straight away.
    const c = s.pause.computer[other(seat)];
    if (c && s.pause.answered[seat] >= BREAK.each) c.at = Math.min(c.at, s.pause.ms + 200);
  },
  computer(s, seat, on) {
    s.computer[seat] = on;
    if (s.pause) breakComputer(s.pause, seat, on ? skillOf(s, seat).good : null);
    // Stop where they are for a moment, so a pupil coming back isn't already far down some other path.
    s.bodies[seat].think = on ? s.ms + 400 : 0;
  },
  tick(s, ms) {
    if (s.phase === 'end') return;
    if (s.phase === 'quiz') {
      const p = s.pause as QuestionBreak;
      s.ms += ms;
      // The same after the computer's first answer: its second doesn't dawdle.
      for (const seat of SEATS) {
        const c = p.computer[seat];
        if (c && !p.computer[other(seat)] && p.answered[other(seat)] >= BREAK.each) c.at = Math.min(c.at, p.ms + 200);
      }
      if (breakTick(p, ms, () => random(s))) lay(s);
      return;
    }
    if (s.phase === 'run') {
      for (let left = ms; left > 0 && s.phase === 'run'; left -= 50) run(s, Math.min(50, left));
      return;
    }
    s.ms += ms;
    if (s.phase === 'look' && s.ms >= LOOK_MS) {
      s.phase = 'run';
      // The run's clock starts at 0, so a flying start counts from here.
      s.ms = 0;
    } else if (s.phase === 'done' && s.ms >= DONE_MS) {
      const need = needOf(s.setup);
      const [a, b] = s.won;
      if (Math.max(a, b) >= need || s.mazes.length >= (need === 1 ? 1 : MOST_MAZES)) {
        s.phase = 'end';
        s.over = { winner: a === b ? null : a > b ? 0 : 1 };
        return;
      }
      s.n++;
      quiz(s);
    }
  },
  view(s, seat): MazeView {
    const maze = mazeOf(s);
    const world = worldOf(s);
    const g = s.ghost;
    const turn = (i: number) => (i < 0 ? -1 : maze.cells.length - 1 - i);
    const p = g ? Math.round(g.p * 100) / 100 : 0;
    const whole = { quiz: BREAK.ms, look: LOOK_MS, run: world.secs * 1000, done: DONE_MS, end: 0 }[s.phase];
    return {
      ph: s.phase, n: s.n, won: s.won, need: needOf(s.setup), seed: mazeSeed(s), world: s.setup.world,
      left: Math.max(0, Math.round((whole - s.ms) / 100) * 100),
      quiz: s.pause && { answered: s.pause.answered, right: s.pause.right[seat] },
      r: [view(s, s.bodies[0], 0), view(s, s.bodies[1], 1)],
      bag: s.bodies[seat].bag, taken: s.taken, gems: s.gems, jams: s.jams.map((j) => [j.at, j.by]), dug: s.dug,
      doors: s.doors.map((d) => (s.phase !== 'run' ? 0 : d.shut > s.ms ? 1 : d.ready > s.ms ? 2 : 0)),
      ghosts: g ? [[g.at, g.to, p], [turn(g.at), turn(g.to), p]] : [],
      said: s.said.slice(-4), mazes: s.mazes, tally: s.tally,
    };
  },
  over(s) {
    if (!s.over) return null;
    const add = (seat: Seat) => ({
      mazes: s.mazes.filter((m) => m.winner === seat).length, keys: s.tally[seat].keys, jams: s.tally[seat].jams, doors: s.tally[seat].doors,
      digs: s.tally[seat].digs, gems: s.tally[seat].gems, clean: s.over?.winner === seat && s.won[other(seat)] === 0 ? 1 : 0,
    });
    return { winner: s.over.winner, add: [add(0), add(1)] };
  },
};

export default mazeduel;
