/**
 * A course is data: one letter per tile for what it is, and one digit per tile for how high it is.
 * `compileCourse` checks it and makes the lookup the engine uses.
 *
 * Tile letters
 *   .  nothing (a gap, or off the edge): the marble falls
 *   #  flat floor          i  ice (slippery)        m  mud (sticky)
 *   >  <  ^  v  a slope going DOWN towards east, west, north (up the grid) or south.
 *               Its digit is its HIGH edge; the low edge is one level lower.
 *   =  a wall or rail the marble bounces off
 *   b  a bumper (flat floor with a post in the middle)
 *   j  a jump pad          c  a checkpoint (and pit stop)   s  the start (exactly one)
 *   k  a 1-second question stop      h  a half-second question stop (maths; flat floor otherwise)
 *   f  the finish (one or more)
 *   e w n o  a conveyor belt pushing east, west, north (up the grid) or south
 *   g  a geyser: steams, then throws the marble into the air, on a timer
 *   t  a trapdoor: solid, then drops away, on a timer
 *   q  a gate (a sweeping arm): open, then shut like a wall, on a timer. Gates and trapdoors in the same column share a timer.
 *   p  a brake pad (sticky: slows the marble right down)
 *   x  a crumbling tile: shakes when rolled on, falls away, comes back a few seconds later
 *   R L U V  a boost strip launching the marble east, west, north (up the grid) or south
 *   l d  a moving-platform lane over a gap (a rectangle of them): a platform slides along it and back, east-west (l) or north-south (d)
 *   r  a turning bridge: a plus shape; the middle stays, the arms turn between east-west and north-south
 *   y  a sweeper: a post (bounces like a bumper) with a bar going round that shoves the marble
 *   A–H  a shortcut door. Shut it is a wall; open it is flat floor. Which are open is decided
 *        before the run starts and never changes during it (this is how maths gates will work).
 */
import { LEVEL, PLATFORM, STOP_BONUS_STEPS, type Surface } from './config';

export interface CourseDef {
  id: string;
  name: string;
  /** Tile letters, one string per row (north to south). */
  rows: readonly string[];
  /** Heights in levels, 0–9 then a–z, same shape as `rows`. */
  heights: readonly string[];
  /** Waypoints (tile coordinates, e.g. [3.5, 2.5] is the middle of tile 3,2) a bot follows to finish the course. Used for reference runs. */
  route: ReadonlyArray<readonly [number, number]>;
  /** Medal times in seconds (count-up mode). */
  medals: { gold: number; silver: number; bronze: number; /** Gold with maths (right pit stops and gems take seconds off). */ goldMaths?: number };
  /** Hard mode: seconds on the clock at the start. */
  hardSeconds: number;
  /** Gusts of wind that push the marble: every `period` steps, for `on` steps (after `warn` steps of warning streaks). */
  /** Answer gates, in the order the course meets them (maths questions; docs/MARBLE-PLAN.md section 7). */
  gates?: readonly GateDef[];
  /** Number gems, on the harder courses. */
  gems?: readonly GemTrailDef[];
  wind?: { dx: number; dy: number; period: number; on: number; warn: number; force: number };
}

/**
 * An answer gate: a sign, then the track splits into tunnels (each a lane ending in a shortcut door). The door of the
 * right tunnel is open for the whole run; the others are shut, so a wrong tunnel is a dead end to back out of.
 * Which tunnel the marble goes into first is the student's answer (the engine writes it down; the server reads it from the replay).
 */
export interface GateDef {
  /** The tile the sign stands over (the question shows when the marble comes near). */
  sign: readonly [number, number];
  /** How many waypoints of `route` come before this gate (the reference bot's way through a tunnel is put in at that point). */
  after: number;
  tunnels: ReadonlyArray<{
    /** Every floor tile of the lane. The first one the marble touches is its choice. */
    cells: ReadonlyArray<readonly [number, number]>;
    /** The tile letter of this tunnel's shortcut door, as a number (0 = A). */
    door: number;
    /** Waypoints through this tunnel, door open. */
    route: ReadonlyArray<readonly [number, number]>;
    /** Waypoints into this tunnel when its door is shut and back out of it (for the bot that guesses wrong first). */
    dead: ReadonlyArray<readonly [number, number]>;
  }>;
}

/**
 * Number gems (maths): a trail has a sign and groups of gems across the track; every gem in a group carries an answer to the
 * trail's question and one is right. Rolling through the right gem takes a second off. Which gem is right is decided from the run's
 * seed, like the doors, and never changes during a run. Wrong gems do nothing.
 */
export interface GemTrailDef {
  /** The tile the sign stands over (the question shows when the marble comes near). */
  sign: readonly [number, number];
  groups: ReadonlyArray<{
    /** How many waypoints of `route` come before this group (the reference bot's detour to the right gem is put in at that point). */
    after: number;
    /** Where each gem is, in tile coordinates (2 or 3 across the track). */
    spots: ReadonlyArray<readonly [number, number]>;
  }>;
}

export interface GemSpot {
  trail: number;
  group: number;
  spot: number;
  x: number;
  y: number;
}

export type Slope = 'E' | 'W' | 'N' | 'S';

export interface Tile {
  /** The letter. */
  ch: string;
  level: number;
  surface: Surface;
  slope: Slope | null;
  /** 0–7 for A–H, else -1. */
  door: number;
}

/** A moving-platform lane: `len` tiles long from tile `from` along `axis`, spanning `across` (from, to) the other way. */
export interface Lane {
  axis: 'x' | 'y';
  from: number;
  len: number;
  across: readonly [number, number];
  level: number;
  /** Steps added to the clock for this lane, so lanes don't all move together. */
  offset: number;
}

/** A turning bridge: its box's corner tile, arm length and width (tiles), height and clock offset. */
export interface Bridge {
  x: number;
  y: number;
  arm: number;
  width: number;
  level: number;
  offset: number;
}

/** A sweeper's post (tile middle) and its clock offset. */
export interface Sweeper {
  x: number;
  y: number;
  level: number;
  offset: number;
}

export interface Course {
  def: CourseDef;
  width: number;
  height: number;
  tiles: Tile[];
  start: { x: number; y: number };
  /** Lowest floor, in tiles (for working out when a falling marble is gone). */
  floorMin: number;
  doorCount: number;
  gates: readonly GateDef[];
  gems: readonly GemTrailDef[];
  /** Every gem, in the order of its trail, group and place in the group: its position here is its number. */
  gemList: readonly GemSpot[];
  /** Per tile: gate * 8 + tunnel + 1 for a tunnel tile, else 0. */
  tunnelAt: Uint16Array;
  /** Per stop tile: which stop (a block of touching tiles of one kind is one: pit stops `c`, question stops `k` and `h`), else -1. */
  pitAt: Int16Array;
  pitCount: number;
  /** Per stop: what a right answer there takes off the clock, in steps. */
  pitValue: readonly number[];
  /** Per stop: its tile letter (`c` pit stop, `k` or `h` question stop). */
  pitKind: readonly string[];
  /** Per tile: its moving-platform lane (a number in `lanes`), else -1. */
  laneAt: Int16Array;
  lanes: readonly Lane[];
  /** Per tile of a turning bridge: 0 the middle, 1 an east-west arm, 2 a north-south arm, else -1. */
  bridgeRole: Int8Array;
  /** Per tile of a turning bridge: its bridge's clock offset. */
  bridgeOffset: Int32Array;
  bridges: readonly Bridge[];
  sweepers: readonly Sweeper[];
}

const SLOPES: Record<string, Slope> = { '>': 'E', '<': 'W', '^': 'N', v: 'S' };
const KNOWN = new Set('.#im><^v=bjcsfABCDEFGHewnogtqkhpxRLUVldry'.split(''));

export function compileCourse(def: CourseDef): Course {
  const height = def.rows.length;
  const width = def.rows[0]?.length ?? 0;
  if (!height || !width) throw new Error(`${def.id}: empty course`);
  if (def.heights.length !== height) throw new Error(`${def.id}: heights need ${height} rows`);
  const tiles: Tile[] = [];
  let start: Course['start'] | null = null;
  let floorMin = Infinity;
  let doorCount = 0;
  let finishes = 0;
  for (let y = 0; y < height; y++) {
    if (def.rows[y].length !== width || def.heights[y].length !== width) throw new Error(`${def.id}: row ${y} is not ${width} wide`);
    for (let x = 0; x < width; x++) {
      const ch = def.rows[y][x];
      if (!KNOWN.has(ch)) throw new Error(`${def.id}: unknown tile "${ch}" at ${x},${y}`);
      const lv = parseInt(def.heights[y][x], 36);
      if (Number.isNaN(lv)) throw new Error(`${def.id}: bad height at ${x},${y}`);
      const door = ch >= 'A' && ch <= 'H' ? ch.charCodeAt(0) - 65 : -1;
      if (door >= 0) doorCount = Math.max(doorCount, door + 1);
      if (ch === 's') {
        if (start) throw new Error(`${def.id}: more than one start`);
        start = { x: x + 0.5, y: y + 0.5 };
      }
      if (ch === 'f') finishes++;
      const surface: Surface = ch === 'i' ? 'ice' : ch === 'm' ? 'mud' : ch === 'p' ? 'brake' : 'normal';
      const slope = SLOPES[ch] ?? null;
      if (ch !== '.' && ch !== '=') floorMin = Math.min(floorMin, (slope ? lv - 1 : lv) * LEVEL);
      tiles.push({ ch, level: lv, surface, slope, door });
    }
  }
  if (!start) throw new Error(`${def.id}: no start`);
  if (!finishes) throw new Error(`${def.id}: no finish`);
  const gates = def.gates ?? [];
  const tunnelAt = new Uint16Array(width * height);
  const doorsUsed = new Set<number>();
  gates.forEach((g, gi) => {
    if (g.tunnels.length < 2 || g.tunnels.length > 3) throw new Error(`${def.id}: gate ${gi} needs 2 or 3 tunnels`);
    g.tunnels.forEach((t, ti) => {
      if (t.door < 0 || t.door >= doorCount || doorsUsed.has(t.door)) throw new Error(`${def.id}: gate ${gi} tunnel ${ti} has a bad or shared door`);
      doorsUsed.add(t.door);
      for (const [x, y] of t.cells) {
        if (x < 0 || y < 0 || x >= width || y >= height) throw new Error(`${def.id}: gate ${gi} tunnel ${ti} is off the course`);
        tunnelAt[y * width + x] = gi * 8 + ti + 1;
      }
    });
  });
  const gems = def.gems ?? [];
  const gemList: GemSpot[] = [];
  gems.forEach((trail, ti) => {
    const size = trail.groups[0]?.spots.length ?? 0;
    if (!trail.groups.length || size < 2 || size > 3) throw new Error(`${def.id}: gem trail ${ti} needs groups of 2 or 3 gems`);
    trail.groups.forEach((group, gi) => {
      if (group.spots.length !== size) throw new Error(`${def.id}: gem trail ${ti} has groups of different sizes`);
      group.spots.forEach(([x, y], si) => {
        const at = tiles[Math.floor(y) * width + Math.floor(x)];
        if (x < 0 || y < 0 || x >= width || y >= height || !at || at.ch === '.' || at.ch === '=' || at.door >= 0) {
          throw new Error(`${def.id}: gem ${ti}.${gi}.${si} is not over a floor tile`);
        }
        gemList.push({ trail: ti, group: gi, spot: si, x, y });
      });
    });
  });
  if (gemList.length > 16) throw new Error(`${def.id}: more than 16 gems`);
  // Touching tiles of one stop kind make one stop (pit stops `c`, question stops `k` and `h`), numbered in reading order.
  const pitAt = new Int16Array(width * height).fill(-1);
  let pitCount = 0;
  const pitValue: number[] = [];
  const pitKind: string[] = [];
  for (let i = 0; i < tiles.length; i++) {
    const kind = tiles[i].ch;
    if (!(kind in STOP_BONUS_STEPS) || pitAt[i] >= 0) continue;
    pitValue.push(STOP_BONUS_STEPS[kind]);
    pitKind.push(kind);
    const todo = [i];
    pitAt[i] = pitCount;
    while (todo.length) {
      const at = todo.pop() as number;
      const x = at % width;
      const y = Math.floor(at / width);
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = x + dx;
        const ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= width || ny >= height) continue;
        const ni = ny * width + nx;
        if (tiles[ni].ch === kind && pitAt[ni] < 0) {
          pitAt[ni] = pitCount;
          todo.push(ni);
        }
      }
    }
    pitCount++;
  }
  const ch = (x: number, y: number) => (x < 0 || y < 0 || x >= width || y >= height ? '.' : tiles[y * width + x].ch);
  // Connected blocks of one letter (for moving-platform lanes and turning bridges), as lists of tile numbers.
  const blockOf = (start: number, letter: string, seen: Uint8Array): number[] => {
    const out = [start];
    seen[start] = 1;
    for (let k = 0; k < out.length; k++) {
      const x = out[k] % width;
      const y = Math.floor(out[k] / width);
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        if (ch(x + dx, y + dy) !== letter) continue;
        const ni = (y + dy) * width + x + dx;
        if (!seen[ni]) {
          seen[ni] = 1;
          out.push(ni);
        }
      }
    }
    return out;
  };
  const boxOf = (block: number[]) => {
    const xs = block.map((i) => i % width);
    const ys = block.map((i) => Math.floor(i / width));
    return { x0: Math.min(...xs), y0: Math.min(...ys), x1: Math.max(...xs), y1: Math.max(...ys) };
  };
  // Moving-platform lanes: a rectangle of `l` (the platform slides east-west) or `d` (north-south), at least PLATFORM.size + 1 long.
  const laneAt = new Int16Array(width * height).fill(-1);
  const lanes: Lane[] = [];
  const seenLane = new Uint8Array(width * height);
  tiles.forEach((t, i) => {
    if ((t.ch !== 'l' && t.ch !== 'd') || seenLane[i]) return;
    const block = blockOf(i, t.ch, seenLane);
    const { x0, y0, x1, y1 } = boxOf(block);
    const axis = t.ch === 'l' ? 'x' : 'y';
    const len = axis === 'x' ? x1 - x0 + 1 : y1 - y0 + 1;
    if (block.length !== (x1 - x0 + 1) * (y1 - y0 + 1) || len < PLATFORM.size + 1) throw new Error(`${def.id}: moving-platform lane at ${x0},${y0} must be a rectangle at least ${PLATFORM.size + 1} long`);
    if (block.some((j) => tiles[j].level !== t.level)) throw new Error(`${def.id}: moving-platform lane at ${x0},${y0} must be one height`);
    for (const j of block) laneAt[j] = lanes.length;
    lanes.push({ axis, from: axis === 'x' ? x0 : y0, len, across: axis === 'x' ? [y0, y1 + 1] : [x0, x1 + 1], level: t.level, offset: (x0 * 53 + y0 * 29) % 97 });
  });
  // Turning bridges: a plus shape of `r`, a square middle with an arm of the same width on each side, as long as each other.
  const bridgeRole = new Int8Array(width * height).fill(-1);
  const bridgeOffset = new Int32Array(width * height);
  const bridges: Bridge[] = [];
  const seenBridge = new Uint8Array(width * height);
  tiles.forEach((t, i) => {
    if (t.ch !== 'r' || seenBridge[i]) return;
    const block = blockOf(i, 'r', seenBridge);
    const { x0, y0, x1, y1 } = boxOf(block);
    const size = x1 - x0 + 1;
    // The middle square's width: the row through the top of the box is one arm's width.
    const bw = block.filter((j) => Math.floor(j / width) === y0).length;
    const arm = (size - bw) / 2;
    const plus = (x: number, y: number) => {
      const inX = x - x0 >= arm && x - x0 < arm + bw;
      const inY = y - y0 >= arm && y - y0 < arm + bw;
      return inX || inY;
    };
    let count = 0;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (plus(x, y)) count++;
    if (y1 - y0 + 1 !== size || arm < 1 || !Number.isInteger(arm) || count !== block.length || block.some((j) => !plus(j % width, Math.floor(j / width)))) {
      throw new Error(`${def.id}: turning bridge at ${x0},${y0} must be a plus shape`);
    }
    const offset = (x0 * 53 + y0 * 29) % 131;
    for (const j of block) {
      const x = j % width - x0;
      const y = Math.floor(j / width) - y0;
      const midX = x >= arm && x < arm + bw;
      const midY = y >= arm && y < arm + bw;
      bridgeRole[j] = midX && midY ? 0 : midY ? 1 : 2;
      bridgeOffset[j] = offset;
    }
    bridges.push({ x: x0, y: y0, arm, width: bw, level: t.level, offset });
  });
  const sweepers: Sweeper[] = [];
  tiles.forEach((t, i) => {
    const x = i % width;
    const y = Math.floor(i / width);
    if (t.ch === 'y') sweepers.push({ x: x + 0.5, y: y + 0.5, level: t.level, offset: (x * 53 + y * 29) % 160 });
  });
  return { def, width, height, tiles, start, floorMin, doorCount, gates, gems, gemList, tunnelAt, pitAt, pitCount, pitValue, pitKind, laneAt, lanes, bridgeRole, bridgeOffset, bridges, sweepers };
}
