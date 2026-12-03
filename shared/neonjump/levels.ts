/**
 * The 10 Neon Jump levels as ASCII maps (docs/NEONJUMP-PLAN.md section 2; legend in docs/plans/neonjump/CONTRACT.md), and
 * `buildCourse`, which turns a level into the course the engine plays. Each level is the same course every time; only
 * which answer door is right comes from the run's seed (maths.ts).
 *
 * Exports (used by the engine, the screens and the server; keep them stable):
 *   LEVELS: LevelDef[]           the 10 levels, `id` is "1".."10" (the database's level column), `map` is 14 strings
 *   levelById(id), levelByN(n)   find one
 *   buildCourse(def, gentle?)    -> Course (parsed map: tiles, items, enemies, stations, doors, movers, boss …)
 *   tileAt(course, c, r)         the static tile at a cell ('#' outside the left and right ends, '.' above and below)
 *   Course, LevelDef, Item, Enemy, Station, DoorGroup, Mover, Faller, BossDef, LevelMedals
 *
 * Map legend, one character a tile (every row the same length, `ROWS` rows):
 *   #  solid           =  one-way platform   ^  spikes          L  laser (on/off, `def.laser`)
 *   m  moving platform (a run of m is one platform; `def.movers`)   <  >  conveyor belts (solid)
 *   T  spring          F  fan (pushes up)    %  crumbling block  v  falling block
 *   E  drone (patrols left and right, `def.drone`)   c  crawler (walks its floor)
 *   o  bit   C  data chip (3 a level)   G  golden gear (1)   *  power core (8 s shield)
 *   S  station (the one in a boss arena is the boss pad)   D  answer door (a column of D's across 2 or 3 lanes)
 *   @  start   P  portal (the finish)   B  boss (its box's bottom middle)   .  empty
 */
import { BOSS_HITS, BOSS_SIZE, BOSS_SLOTS, COYOTE_STEPS, GENTLE_SPEED, ROWS, RUN_SPEED, SIGN_SECONDS, STEPS_PER_SECOND } from './config';
import { MEDALS } from './medals';

export type BossKind = 'glitch-king' | 'mega-core';

export interface BossDef {
  kind: BossKind;
  /** The arena's left edge (a column): the camera locks here and the boss music starts. */
  arena: number;
}

export interface LevelDef {
  n: number;
  /** "1" to "10": the database keeps a run's level as this text and progress.levels is keyed by it. */
  id: string;
  name: string;
  /** The world, in words (for the art plan and the map). */
  world: string;
  /** Rough length of a good run, seconds (the plan's table; the sim measures the real one). */
  seconds: number;
  /** The new thing, in a pupil's words (first-time tip and How to play). */
  newThing: string;
  doubleJump: boolean;
  wallJump: boolean;
  /** Laser gates: on for `on` steps of every `period` (each gate after the first alternates by half a period). */
  laser?: { period: number; on: number };
  /** Moving platforms, by platform order (cycled): `range` tiles along `axis` ('y' moves up), there and back in `period` steps. */
  movers?: readonly { axis: 'x' | 'y'; range: number; period: number }[];
  /** Drones: patrol `range` tiles (centred on their cell), there and back in `period` steps. */
  drone?: { range: number; period: number };
  /** Crawler walking speed, tiles a second. */
  crawler?: number;
  /** Level 9: the screen lights only a circle round Bit Bot (looks only). */
  dark?: boolean;
  /** Level 9: a glitch wall follows at this many tiles a second. */
  chaseWall?: number;
  boss?: BossDef;
  map: readonly string[];
}

export interface LevelMedals {
  /** With maths on: every station and door right. */
  gold: number;
  silver: number;
  /** Maths off: no bonuses, so its own times. */
  goldPlain: number;
  silverPlain: number;
}

export type ItemKind = 'bit' | 'chip' | 'gear' | 'core';
export interface Item {
  /** Index in `course.items`. */
  i: number;
  kind: ItemKind;
  /** Index within its kind (chip 0, 1, 2; bit 0 … bitsOf−1). */
  k: number;
  c: number;
  r: number;
}

export interface Enemy {
  i: number;
  kind: 'drone' | 'crawler';
  /** It moves between x0 and x1 (its middle) and back, `period` steps, starting at `offset`. */
  x0: number;
  x1: number;
  /** Its feet. */
  y: number;
  w: number;
  h: number;
  period: number;
  offset: number;
}

export interface Station {
  /** Its order and its question slot (stations come first). */
  i: number;
  c: number;
  r: number;
  /** The top row of its charging beam (up to 5 rows above it, stopped by anything solid), so it can't be jumped over. */
  top: number;
}

export interface DoorLane {
  /** Rows covered: top (inclusive) to bottom (exclusive), lane 0 is the top one. */
  top: number;
  bottom: number;
}
export interface DoorGroup {
  i: number;
  /** The door column: crossing x = c + 0.5 picks the lane you are in. */
  c: number;
  lanes: DoorLane[];
  /** Where its sign shows (SIGN_SECONDS of running before the doors). */
  signX: number;
  /** Its question slot. */
  slot: number;
}

export interface Mover {
  i: number;
  /** Left edge and top at rest. */
  x: number;
  y: number;
  w: number;
  axis: 'x' | 'y';
  range: number;
  period: number;
  offset: number;
}

export interface Faller {
  i: number;
  c: number;
  r: number;
}

export interface CourseBoss {
  kind: BossKind;
  hits: number;
  /** Questions it may ask (slots `bossBase` …). */
  slots: number;
  arena: number;
  /** Its middle when still, and its box's bottom. */
  x: number;
  bottom: number;
  w: number;
  h: number;
  /** The arena's floor top (the pad stands on it). */
  floor: number;
}

export interface Course {
  def: LevelDef;
  gentle: boolean;
  width: number;
  rows: readonly string[];
  /** Static tiles (items and things that move are '.'), row by row: `grid[r * width + c]` is a char code. */
  grid: Uint8Array;
  /** Hazards, enemies and moving things run at this speed (Gentle 0.8). */
  worldSpeed: number;
  coyote: number;
  start: { x: number; y: number };
  portal: { c: number; r: number };
  items: Item[];
  /** Item indices by column, for quick pick-up checks. */
  itemCols: number[][];
  bitsOf: number;
  chipsOf: number;
  coresOf: number;
  enemies: Enemy[];
  stations: Station[];
  pad: { c: number; r: number } | null;
  doors: DoorGroup[];
  movers: Mover[];
  fallers: Faller[];
  /** Crumbling block index per cell (−1: none). */
  crumbleAt: Int32Array;
  crumbles: number;
  /** Laser offset (steps) per cell (−1: not a laser). */
  laserOff: Int32Array;
  boss: CourseBoss | null;
  /** First boss slot (after the stations and doors). */
  bossBase: number;
  medals: LevelMedals;
}

/* ------------------------------------------------------------------------------------------------------------------ */
/* Map pieces. Each piece is a list of rows, bottom-aligned (rows left out at the top are empty); `join` puts pieces    */
/* side by side. The floor is rows 12 and 13, so a piece's last two strings are usually the floor and the row under it. */

type Piece = readonly string[];

/** Puts pieces side by side into a full map (ROWS rows). Throws if a piece's rows differ in length. */
export function join(...pieces: Piece[]): string[] {
  const out: string[] = Array.from({ length: ROWS }, () => '');
  for (const piece of pieces) {
    if (piece.length > ROWS) throw new Error(`neonjump: a piece has ${piece.length} rows`);
    const w = piece[0].length;
    const full = [...Array.from({ length: ROWS - piece.length }, () => '.'.repeat(w)), ...piece];
    full.forEach((row, r) => {
      if (row.length !== w) throw new Error(`neonjump: piece row "${row}" is ${row.length} long, not ${w}`);
      out[r] += row;
    });
  }
  return out;
}

const fill = (w: number, ch = '.') => ch.repeat(w);
/** The same piece with every other bit taken out (for levels that would have too many). */
const thin = (piece: Piece): Piece => {
  let k = 0;
  return piece.map((row) => row.replace(/o/g, () => (k++ % 2 === 0 ? 'o' : '.')));
};
/** A power core (8 s shield) on flat floor, just before a hard bit. */
const CORE: Piece = ['....*...', '########', '########'];
/** A row of `w` with `bits` bits in the middle. */
const bitRow = (w: number, bits: number) => {
  const at = Math.floor((w - bits) / 2);
  return fill(at) + fill(bits, 'o') + fill(w - at - bits);
};

/** Flat floor, `w` wide, with an optional row of bits `lift` tiles up. */
function flat(w: number, bits = 0, lift = 1): Piece {
  const rows = [...Array.from({ length: 12 }, () => fill(w)), fill(w, '#'), fill(w, '#')];
  if (bits) rows[12 - lift] = bitRow(w, bits);
  return rows;
}

/** A gap in the floor, `w` wide, with bits arcing over it on row `row`. */
function pit(w: number, bits = 0, row = 9): Piece {
  const rows = Array.from({ length: ROWS }, () => fill(w));
  if (bits) rows[row] = bitRow(w, bits);
  return rows;
}

/** A charging station on flat floor. */
const station = (w = 8): Piece => ['.'.repeat(3) + 'S' + '.'.repeat(w - 4), fill(w, '#'), fill(w, '#')];

/** The finish: the portal on flat floor. */
const PORTAL: Piece = [
  '............',
  '.......P....',
  '############',
  '############',
];

/** Bit Bot's start. */
const START: Piece = [
  '.@......',
  '########',
  '########',
];

/**
 * Answer doors: 2 or 3 stacked corridors with the same shape (top lane first), each with a door `D` in the same column.
 * A shaft on the left climbs to every lane on one-way steps (a double jump each); after the doors each lane runs on and
 * drops into the open. The corridors' bits are the same in every lane.
 */
function doors(lanes: 2 | 3): Piece {
  const W = 28;
  const c0 = 9;
  const c1 = 24;
  const D = 12;
  const g = Array.from({ length: ROWS }, () => Array.from({ length: W }, () => '.'));
  for (const r of [12, 13]) g[r].fill('#');
  const bands = lanes === 3 ? [[1, 3], [5, 7], [9, 11]] : [[5, 7], [9, 11]];
  // Solid above the top lane (so nobody runs over the top), and a floor between lanes.
  for (let r = 0; r < bands[0][0]; r++) for (let c = lanes === 3 ? 0 : c0; c <= c1; c++) g[r][c] = '#';
  bands.forEach(([top, bottom], k) => {
    for (let r = top; r <= bottom; r++) g[r][D] = 'D';
    for (const c of [15, 17, 19, 21]) g[bottom][c] = 'o';
    if (k < bands.length - 1) {
      const floor = bottom + 1;
      for (let c = c0 - 1; c <= c1; c++) g[floor][c] = '#';
      for (let c = 3; c <= c0 - 2; c++) g[floor][c] = '=';
    }
  });
  return g.map((row) => row.join(''));
}

/** The boss arena (30 wide): the pad on the left, the boss in the middle, the portal on the right, two ledges. */
const ARENA_W = 30;
function arena(): Piece {
  return [
    fill(ARENA_W, '#'),
    fill(ARENA_W),
    fill(ARENA_W),
    fill(ARENA_W),
    fill(ARENA_W),
    fill(ARENA_W),
    fill(ARENA_W),
    '.......===..........===.......',
    fill(ARENA_W),
    '...............B..............',
    fill(ARENA_W),
    '...S.......................P..',
    fill(ARENA_W, '#'),
    fill(ARENA_W, '#'),
  ];
}
/** The boss's arena starts this many columns before the end of the map. */
const arenaAt = (map: readonly string[]) => map[0].length - ARENA_W;

/* --- Level 1: Boot Up. Run and jump: wide platforms, small gaps, no enemies. ------------------------------------------ */
const L1_HILL: Piece = [
  '......oooo......',
  '.....######.....',
  '..oo.######.oo..',
  '..############..',
  '################',
  '################',
];
const L1_LEDGE_CHIP: Piece = [
  '...........C....',
  '..........===...',
  '................',
  '................',
  '......===.......',
  '................',
  '................',
  '..===...........',
  '................',
  '..o..o..o..o..o.',
  '################',
  '################',
];
const L1_TWIN_PITS: Piece = [
  '...ooo....ooo...',
  '................',
  '................',
  '................',
  '##...######...##',
  '##...######...##',
];
const L1_STAIRS: Piece = [
  '..........oooo..........',
  '.........#####..........',
  '.........######.........',
  '.....oo..#######........',
  '.....############.......',
  '.oo..############.......',
  '.#################......',
  '########################',
  '########################',
];
const L1_GEAR: Piece = [
  '.......G......',
  '......===.....',
  '..............',
  '..............',
  '..===.........',
  '..............',
  '......ooo.....',
  '#####...######',
  '#####...######',
];
const L1_BLOCKS: Piece = [
  '...oo....oo....oo...',
  '....................',
  '...##....##....##...',
  '...##....##....##...',
  '####################',
  '####################',
];
const L1_HIGH_CHIP: Piece = [
  '.........C....',
  '........===...',
  '..............',
  '....===.......',
  '..............',
  '..............',
  '.===..........',
  '..............',
  '..o..o.....o..',
  '##############',
  '##############',
];
const L1_LOW_CHIP: Piece = [
  '......C.....',
  '............',
  '#####...####',
  '#####...####',
];
const L1_PLATFORMS: Piece = [
  '......ooo...........',
  '..............ooo...',
  '.....=====...=====..',
  '....................',
  '###......####.....##',
  '###......####.....##',
];

const L1 = join(
  START, flat(10, 5), pit(2, 2), flat(8, 3), L1_HILL, pit(3, 3), flat(6), L1_LEDGE_CHIP, station(),
  L1_TWIN_PITS, flat(6, 4), L1_STAIRS, pit(3, 3), flat(6, 4), L1_GEAR, flat(6, 4), station(), L1_BLOCKS, L1_HIGH_CHIP,
  pit(3, 3), flat(8, 6), L1_PLATFORMS, flat(6, 4), L1_LOW_CHIP, flat(8, 6), PORTAL,
);

/* --- Level 2: Data Stream. The double jump, wider gaps, the first slow drones. ----------------------------------------- */
const L2_WIDE: Piece = [
  '....oooo....',
  '..o......o..',
  '............',
  '............',
  '............',
  '............',
  '###......###',
  '###......###',
];
const L2_DRONE: Piece = [
  '................',
  '.......E........',
  '..o..o....o..o..',
  '################',
  '################',
];
const L2_TOWER: Piece = [
  '.......C......',
  '......===.....',
  '..............',
  '..............',
  '..............',
  '..............',
  '......####....',
  '..oo..####.oo.',
  '......####....',
  '......####....',
  '##############',
  '##############',
];
const L2_WALL: Piece = [
  '.....oooo.....',
  '..............',
  '..............',
  '.....####.....',
  '.....####.....',
  '.....####.....',
  '.....####.....',
  '##############',
  '##############',
];
const L2_DRONE_GAP: Piece = [
  '......E......',
  '.............',
  '....ooooo....',
  '.............',
  '.............',
  '###.......###',
  '###.......###',
];
const L2_GEAR: Piece = [
  '...........G....',
  '..........===...',
  '................',
  '................',
  '................',
  '.....===........',
  '................',
  '................',
  '................',
  '..o..........o..',
  '################',
  '################',
];
const L2_ISLANDS: Piece = [
  '.........................',
  '.....ooo.......ooo.......',
  '.........................',
  '....#####.....#####......',
  '....#####.....#####......',
  '.........................',
  '##.....................##',
  '##.....................##',
];
const L2_HIGH_CHIP: Piece = [
  '....C.........',
  '...===........',
  '..............',
  '..............',
  '..............',
  '........===...',
  '..............',
  '..............',
  '..............',
  '..o..o..o..o..',
  '##############',
  '##############',
];
const L2_LOW_CHIP: Piece = [
  '.....C......',
  '............',
  '..oo....oo..',
  '###......###',
  '###......###',
];
const L2_DRONE_PAIR: Piece = [
  '....................',
  '.....E.......E......',
  '..o..o..o..o..o..o..',
  '####################',
  '####################',
];

const L2 = join(
  START, flat(10, 5), L2_WIDE, flat(6, 3), L2_DRONE, L2_TOWER, flat(4), L2_WIDE, station(), L2_WALL, flat(4, 2),
  L2_DRONE_GAP, flat(6, 4), L2_GEAR, L2_ISLANDS, flat(4, 2), station(), L2_DRONE_PAIR, L2_HIGH_CHIP, L2_WIDE, flat(6, 4),
  L2_LOW_CHIP, flat(6, 4), L2_ISLANDS, flat(4, 3), L2_DRONE, PORTAL,
);

/* --- Level 3: Byte Bridges. Moving platforms, and the first answer doors. ---------------------------------------------- */
const L3_BRIDGE: Piece = [
  '......oooo......',
  '................',
  '................',
  '..mmm...........',
  '................',
  '................',
  '##............##',
  '##............##',
];
const L3_LIFT: Piece = [
  '..........oooo..',
  '.........#######',
  '.........#######',
  '.........#######',
  '.........#######',
  '...mmm...#######',
  '.........#######',
  '.........#######',
  '##.......#######',
  '##.......#######',
];
const L3_DOWN: Piece = [
  '##......',
  '###.....',
  '###.....',
  '####....',
  '####....',
  '#####...',
  '#####...',
  '########',
  '########',
];
const L3_HIGH_CHIP: Piece = [
  '..........C.....',
  '.........===....',
  '................',
  '................',
  '................',
  '....mmm.........',
  '................',
  '................',
  '................',
  '..o..o..o..o..o.',
  '################',
  '################',
];
const L3_GEAR: Piece = [
  '.........G..........',
  '........===.........',
  '....................',
  '....................',
  '....................',
  '....mmm.............',
  '........ooo.........',
  '....................',
  '##................##',
  '##................##',
];
const L3_STEPS: Piece = [
  '.............ooo..',
  '............====..',
  '.......oo.........',
  '......===.........',
  '..oo..............',
  '.====.............',
  '..................',
  '..................',
  '##################',
  '##################',
];
const L3_LOW_CHIP: Piece = [
  '......C......',
  '.............',
  '..oo.....oo..',
  '###.......###',
  '###.......###',
];

const L3 = join(
  START, flat(10, 6), L3_BRIDGE, flat(8, 6), L2_DRONE, L3_LIFT, L3_DOWN, station(), L3_HIGH_CHIP, L3_BRIDGE, flat(6, 3),
  doors(2), flat(6, 4), station(), L3_GEAR, flat(6, 4), L2_HIGH_CHIP, L3_STEPS, L3_BRIDGE, flat(4), station(), L3_LOW_CHIP, flat(8, 6),
  L2_WIDE, flat(6, 4), PORTAL,
);

/* --- Level 4: Laser Lanes. Laser gates blink on and off to a beat. ----------------------------------------------------- */
const L4_GATE: Piece = [
  '.....L......',
  '.....L......',
  '.....L......',
  '.....L......',
  '.....L......',
  '.....L......',
  '.....L......',
  '.....L......',
  '.....L......',
  '.....L......',
  '.....L......',
  '..o..L..o...',
  '############',
  '############',
];
const L4_DOUBLE_GATE: Piece = [
  '....L....L....',
  '....L....L....',
  '....L....L....',
  '....L....L....',
  '....L....L....',
  '....L....L....',
  '....L....L....',
  '....L....L....',
  '....L....L....',
  '....L....L....',
  '....L....L....',
  '..o.L.oo.L.o..',
  '##############',
  '##############',
];
const L4_GAP_GATE: Piece = [
  '......L......',
  '......L......',
  '......L......',
  '......L......',
  '......L......',
  '......L......',
  '......L......',
  '....ooLoo....',
  '......L......',
  '......L......',
  '......L......',
  '......L......',
  '###.......###',
  '###.......###',
];
const L4_HIGH_CHIP: Piece = [
  '.....C.........',
  '....===........',
  '...............',
  '...............',
  '........===....',
  '...............',
  '...............',
  '..===..........',
  '...............',
  '..o..o..o..o...',
  '###############',
  '###############',
];
// The side ledge is 5 tiles up and the gear ledge 4 more: easy double jumps (James, 3 Dec 2026: they were 7 and 4,
// so only a frame-perfect double jump reached them).
const L4_GEAR: Piece = [
  '......L...L.......',
  '......L...L.......',
  '......L.G.L.......',
  '......L===L.......',
  '......L...L.......',
  '......L...L.......',
  '......L...L.......',
  '..===.L...L.......',
  '......L...L.......',
  '......L...L.......',
  '......L...L.......',
  '..o...L.o.L...o...',
  '##################',
  '##################',
];
const L4_LOW_CHIP: Piece = [
  '.....C......',
  '............',
  '..oo....oo..',
  '###......###',
  '###......###',
];

const L4 = join(
  START, flat(8, 4), L4_GATE, flat(6, 3), L2_WIDE, L4_GATE, L2_DRONE, station(), L4_HIGH_CHIP, L4_DOUBLE_GATE, flat(4, 3), L1_LEDGE_CHIP,
  doors(2), L4_GAP_GATE, flat(4, 2), station(), L3_BRIDGE, L4_GATE, flat(4, 2), L4_GEAR, L4_LOW_CHIP, flat(4), doors(2),
  L4_DOUBLE_GATE, flat(4, 2), station(), L2_DRONE_GAP, L4_GATE, flat(6, 4), PORTAL,
);

/* --- Level 5: Glitch Factory. Conveyor belts and spikes, then the Glitch King. ----------------------------------------- */
const L5_BELT: Piece = [
  '....oooooo......',
  '................',
  '..<<<<<<<<<<<<..',
  '##^^^^^^^^^^^^##',
  '################',
];
const L5_BELT_UP: Piece = [
  '..........ooo.....',
  '.........>>>>>....',
  '..................',
  '....>>>>>.........',
  '..................',
  '..................',
  '##^^^^^^^^^^^^^^##',
  '##################',
];
const L5_SPIKES: Piece = [
  '.....ooo......',
  '..............',
  '..............',
  '..............',
  '####^^^^^#####',
  '##############',
];
const L5_HIGH_CHIP: Piece = [
  '........C.......',
  '.......===......',
  '................',
  '................',
  '...>>>>.........',
  '................',
  '................',
  '................',
  '..o..o.....o..o.',
  '################',
  '################',
];
const L5_GEAR: Piece = [
  '..........G.......',
  '.........===......',
  '..................',
  '..................',
  '....<<<<..........',
  '..................',
  '..................',
  '.......^^^^.......',
  '..o...######...o..',
  '##################',
  '##################',
];
const L5_LOW_CHIP: Piece = [
  '......C......',
  '.............',
  '..o.......o..',
  '###^^^^^^^###',
  '#############',
];

const L5_START = join(
  START, flat(10, 6), L5_BELT, flat(8, 5), L2_DRONE, L5_SPIKES, flat(6, 4), station(), L5_HIGH_CHIP, L5_BELT_UP, flat(4),
  doors(2), flat(8, 6), L5_SPIKES, station(), L5_GEAR, L5_BELT, flat(4, 2), doors(3), L5_LOW_CHIP, flat(4, 3), station(),
  L2_DRONE, L1_HIGH_CHIP, flat(6, 4),
);
const L5 = join(L5_START, arena());

/* --- Level 6: Firewall Falls. Wall jumps and springs: climb up and over. ----------------------------------------------- */
const L6_SHAFT: Piece = [
  '......####......',
  '......####......',
  '...#..####......',
  '...#..####......',
  '...#..####......',
  '...#..####......',
  '...#..####......',
  '...#..####......',
  '...#..####......',
  '...#..####......',
  '...#............',
  '................',
  '################',
  '################',
];
const L6_CLIMB: Piece = [
  '..........ooo.......',
  '.........#####......',
  '...#.....#####......',
  '...#.....#####......',
  '...#..o..#####......',
  '...#.....#####......',
  '...#..o..#####......',
  '...#.....#####......',
  '...#..o..#####......',
  '...#.....#####......',
  '...#.....#####......',
  '.........#####......',
  '####################',
  '####################',
];
const L6_SPRING: Piece = [
  '........ooo.....',
  '.......=====....',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '.......#####....',
  '.......#####....',
  '..T....#####....',
  '################',
  '################',
];
const L6_SPRING_GAP: Piece = [
  '.....ooo.....',
  '.............',
  '.............',
  '.............',
  '.............',
  '.............',
  '.............',
  '.............',
  '..T.......T..',
  '###.......###',
  '###.......###',
];
const L6_HIGH_CHIP: Piece = [
  '.C..............',
  '###.............',
  '..#.............',
  '..#..#..........',
  '..#..#..........',
  '..#..#..........',
  '..#..#..........',
  '..#..#..........',
  '..#..#..........',
  '.....#..........',
  '.....#..........',
  '..o..#..o..o..o.',
  '################',
  '################',
];
const L6_GEAR: Piece = [
  '......G..........',
  '.....###.........',
  '.................',
  '...#.............',
  '...#.....#.......',
  '...#.....#.......',
  '...#.....#.......',
  '...#.....#.......',
  '...#.....#.......',
  '.........#.......',
  '...^^^^^^#.......',
  '..T#######..o..o.',
  '#################',
  '#################',
];
const L6_LOW_CHIP: Piece = [
  '......C......',
  '.............',
  '..oo.....oo..',
  '###^^^^^^^###',
  '#############',
];

const L6 = join(
  START, flat(8, 4), L6_SPRING, flat(6, 3), L6_CLIMB, flat(4, 2), station(), L6_SHAFT, flat(4, 2), L2_DRONE, doors(3),
  flat(6, 4), L6_SPRING_GAP, station(), L6_HIGH_CHIP, L6_CLIMB, flat(4, 2), CORE, L6_GEAR, doors(3), flat(6, 4), station(),
  L6_LOW_CHIP, L6_SPRING, flat(6, 4), L2_HIGH_CHIP, L6_CLIMB, flat(6, 4), PORTAL,
);

/* --- Level 7: Magnet Mines. Falling blocks, and magnet rails that carry you up and across. ------------------------------ */
const L7_FALLERS: Piece = [
  '.....ooooooo.....',
  '.................',
  '.................',
  '...vv..vv..vv....',
  '.................',
  '.................',
  '##.............##',
  '##.............##',
];
const L7_RAIL_UP: Piece = [
  '............oooo..',
  '...........#######',
  '...........#######',
  '...........#######',
  '...........#######',
  '...........#######',
  '...........#######',
  '...mmm.....#######',
  '...........#######',
  '...........#######',
  '##.........#######',
  '##.........#######',
];
const L7_RAIL_ACROSS: Piece = [
  '.......oooo.........',
  '....................',
  '....................',
  '..mmm...............',
  '....................',
  '....................',
  '##................##',
  '##................##',
];
const L7_HIGH_CHIP: Piece = [
  '...........C....',
  '..........===...',
  '................',
  '................',
  '................',
  '.....vv.........',
  '................',
  '................',
  '..o..o..o..o..o.',
  '################',
  '################',
];
const L7_GEAR: Piece = [
  '..........G.........',
  '.........===........',
  '....................',
  '....................',
  '....................',
  '....mmm.............',
  '....................',
  '........^^^^........',
  '.......######.......',
  '....................',
  '##vv............vv##',
  '##................##',
];
const L7_LOW_CHIP: Piece = [
  '.......C.......',
  '...............',
  '...vv.....vv...',
  '##...........##',
  '##...........##',
];

const L7 = join(
  START, flat(8, 4), L7_FALLERS, flat(6, 3), L2_DRONE, L7_RAIL_UP, L3_DOWN, station(), L7_HIGH_CHIP, L7_RAIL_ACROSS,
  flat(4), L1_LEDGE_CHIP, doors(3), flat(6, 4), station(), L7_FALLERS, L4_GATE, flat(4, 2), doors(3), L7_GEAR, flat(4, 2), station(),
  L7_RAIL_ACROSS, flat(4), doors(3), L7_LOW_CHIP, flat(4, 2), station(), L7_FALLERS, flat(6, 4), PORTAL,
);

/* --- Level 8: Cloud Server. Fans push you up; some platforms crumble. -------------------------------------------------- */
const L8_FAN: Piece = [
  '..................',
  '.........ooo......',
  '........=====.....',
  '....F.............',
  '....F.............',
  '....F.............',
  '....F.............',
  '....F.............',
  '....F.............',
  '....F........#####',
  '....F........#####',
  '....F........#####',
  '###.F.....########',
  '###.F.....########',
];
const L8_CRUMBLE: Piece = [
  '......oooo......',
  '................',
  '................',
  '..%%%%%%%%%%%%..',
  '................',
  '................',
  '##............##',
  '##............##',
];
const L8_FAN_GAP: Piece = [
  '................',
  '.....oooooo.....',
  '................',
  '...FF.....FF....',
  '...FF.....FF....',
  '...FF.....FF....',
  '...FF.....FF....',
  '...FF.....FF....',
  '...FF.....FF....',
  '...FF.....FF....',
  '...FF.....FF....',
  '...FF.....FF....',
  '##.FF.....FF.###',
  '##.FF.....FF.###',
];
const L8_HIGH_CHIP: Piece = [
  '........C.......',
  '.......===......',
  '....F...........',
  '....F...........',
  '....F...........',
  '....F...........',
  '....F...........',
  '....F...........',
  '....F...........',
  '....F...........',
  '..o.F..o..o..o..',
  '################',
  '################',
];
const L8_GEAR: Piece = [
  '.............G......',
  '..........%%%%%.....',
  '....................',
  '......%%%%..........',
  '....................',
  '..%%%%..............',
  '....................',
  '.........^^^^.......',
  '..o..o..######..o...',
  '####################',
  '####################',
];
const L8_LOW_CHIP: Piece = [
  '.......C........',
  '................',
  '...%%%%%%%%%%...',
  '##............##',
  '##............##',
];
const L8_DOWN: Piece = [
  '##......',
  '###.....',
  '###.....',
  '####....',
  '####....',
  '########',
  '########',
];

const L8 = join(
  START, flat(8, 4), L8_CRUMBLE, flat(6, 3), L8_FAN, L8_DOWN, station(), L8_HIGH_CHIP, L8_FAN_GAP, flat(4), doors(3),
  flat(6, 4), station(), L8_CRUMBLE, L2_DRONE, doors(3), CORE, L8_GEAR, flat(4, 2), station(), L8_FAN_GAP, L8_CRUMBLE, flat(4, 3), L2_LOW_CHIP, L2_DRONE_GAP,
  doors(3), L8_LOW_CHIP, flat(4, 2), station(), L8_FAN, L8_DOWN, flat(6, 4), PORTAL,
);

/* --- Level 9: Virus Maze. Dark: Bit Bot's visor lights a circle, and a slow glitch wall follows you. -------------------- */
const L9_MAZE_A: Piece = [
  '##############################',
  '..............................',
  '......o..o..o..o.......C......',
  '..===..#################......',
  '.......#......................',
  '.......#..o..o..o..o..o..o..o.',
  '.......#...#################..',
  '...........#..................',
  '...........#..................',
  '...o..o..o.#..o..o..o..o..o...',
  '############..................',
  '..............................',
  '##############################',
  '##############################',
];
const L9_MAZE_B: Piece = [
  '########################',
  '........................',
  '..o..o..o..#####........',
  '###########.............',
  '..........#.....o..o....',
  '..........#..#########..',
  '..........#..#..........',
  '..===.....#..#..........',
  '.............#...o..o...',
  '..o..o..o....#..........',
  '.....E.......#..........',
  '.............#..........',
  '########################',
  '########################',
];
const L9_DRONE_HALL: Piece = [
  '....................',
  '.......E............',
  '..o..o..o..o..o..o..',
  '####################',
  '####################',
];
const L9_GEAR: Piece = [
  '####################',
  '...................#',
  '...........G.......#',
  '..........===......#',
  '...................#',
  '...................#',
  '....===............#',
  '...................#',
  '...................#',
  '...^^^^^^^^^^^^^....',
  '..###############...',
  '....................',
  '####################',
  '####################',
];
const L9_LOW_CHIP: Piece = [
  '......C......',
  '.............',
  '..o.......o..',
  '###.......###',
  '###.......###',
];

const L9 = join(
  START, flat(8, 4), thin(L9_MAZE_A), flat(4, 2), station(), thin(L9_DRONE_HALL), doors(3), flat(6, 4), thin(L9_MAZE_B), station(),
  L2_WIDE, flat(4, 2), doors(3), CORE, L9_GEAR, flat(4, 2), station(), thin(L9_MAZE_A), flat(4), doors(3), L9_LOW_CHIP, flat(4, 2),
  station(), thin(L9_DRONE_HALL), CORE, thin(L9_MAZE_B), flat(4, 2), thin(L9_DRONE_HALL), flat(6, 4), PORTAL,
);

/* --- Level 10: The Core. Everything, then Mega Core. -------------------------------------------------------------------- */
const L10_START = join(
  START, flat(8, 4), L3_BRIDGE, L4_GATE, thin(L5_BELT), station(), L7_FALLERS, doors(3), flat(4, 2), L8_FAN, L8_DOWN, L6_SPRING,
  station(), thin(L1_HIGH_CHIP), L8_CRUMBLE, doors(3), CORE, L4_DOUBLE_GATE, L6_CLIMB, flat(4, 2), station(), L7_RAIL_ACROSS,
  L6_LOW_CHIP, doors(3), L5_GEAR, thin(L2_DRONE_PAIR), L2_LOW_CHIP, station(), thin(L8_FAN_GAP), doors(3), flat(6, 4),
);
const L10 = join(L10_START, arena());

export const LEVELS: readonly LevelDef[] = [
  { n: 1, id: '1', name: 'Boot Up', world: 'a glowing circuit board waking up: green and cyan lines, a big friendly power switch', seconds: 45, newThing: 'Run with ◀ ▶ (or A and D). Jump with Space.', doubleJump: false, wallJump: false, map: L1 },
  { n: 2, id: '2', name: 'Data Stream', world: 'rivers of light running between floating chips', seconds: 55, newThing: 'Press jump again in the air for a double jump. Jump on drones to pop them!', doubleJump: true, wallJump: false, drone: { range: 5, period: 300 }, map: L2 },
  { n: 3, id: '3', name: 'Byte Bridges', world: 'bridges of glowing bytes over a deep data canyon', seconds: 60, newThing: 'Ride the moving platforms. Run into the door with the answer!', doubleJump: true, wallJump: false, drone: { range: 5, period: 300 }, movers: [{ axis: 'x', range: 7, period: 300 }, { axis: 'y', range: 4, period: 260 }, { axis: 'y', range: 4, period: 260 }, { axis: 'x', range: 7, period: 300 }, { axis: 'x', range: 8, period: 320 }, { axis: 'x', range: 7, period: 300 }], map: L3 },
  { n: 4, id: '4', name: 'Laser Lanes', world: 'a server hall with laser gates that blink to the beat', seconds: 65, newThing: 'Laser gates blink on and off. Wait for the beat, then run through.', doubleJump: true, wallJump: false, drone: { range: 5, period: 280 }, laser: { period: 120, on: 60 }, movers: [{ axis: 'x', range: 7, period: 280 }], map: L4 },
  { n: 5, id: '5', name: 'Glitch Factory', world: 'a robot factory of conveyor belts, sparks and a glitchy giant drone', seconds: 70, newThing: 'Conveyor belts carry you. Beat the Glitch King: answer at the pad, then jump on him!', doubleJump: true, wallJump: false, drone: { range: 5, period: 260 }, boss: { kind: 'glitch-king', arena: arenaAt(L5) }, map: L5 },
  { n: 6, id: '6', name: 'Firewall Falls', world: 'tall orange firewalls with springs and glowing waterfalls of code', seconds: 75, newThing: 'Jump at a wall, then jump again to kick off it. Springs throw you high!', doubleJump: true, wallJump: true, drone: { range: 5, period: 260 }, map: L6 },
  { n: 7, id: '7', name: 'Magnet Mines', world: 'deep mines of magnet rails and falling memory blocks', seconds: 75, newThing: 'Blocks with arrows fall when you stand on them. Keep moving! Magnet rails carry you.', doubleJump: true, wallJump: true, drone: { range: 5, period: 240 }, laser: { period: 120, on: 60 }, movers: [{ axis: 'y', range: 4, period: 260 }, { axis: 'x', range: 7, period: 280 }, { axis: 'x', range: 8, period: 300 }, { axis: 'x', range: 7, period: 260 }], map: L7 },
  { n: 8, id: '8', name: 'Cloud Server', world: 'server racks floating in neon clouds, with big cooling fans', seconds: 80, newThing: 'Fans blow you up. Cracked platforms crumble, so don’t stand still!', doubleJump: true, wallJump: true, drone: { range: 5, period: 240 }, map: L8 },
  { n: 9, id: '9', name: 'Virus Maze', world: 'a dark maze where a virus glitch creeps after you', seconds: 85, newThing: 'It’s dark! Your visor lights the way. Keep ahead of the glitch wall.', doubleJump: true, wallJump: true, drone: { range: 5, period: 220 }, dark: true, chaseWall: 3, map: L9 },
  { n: 10, id: '10', name: 'The Core', world: 'the heart of the computer: a huge glowing core of cubes', seconds: 100, newThing: 'Everything is here! Then beat Mega Core: 5 hits.', doubleJump: true, wallJump: true, drone: { range: 5, period: 220 }, laser: { period: 120, on: 60 }, movers: [{ axis: 'x', range: 7, period: 280 }, { axis: 'x', range: 7, period: 280 }], boss: { kind: 'mega-core', arena: arenaAt(L10) }, map: L10 },
];

/* ------------------------------------------------------------------------------------------------------------------ */

const isEntity = (ch: string) => 'oCG*EcSD@PBmv'.includes(ch);

/** Builds a level's course. `gentle` slows hazards, enemies and moving things to 0.8× and doubles coyote time. */
export function buildCourse(def: LevelDef, gentle = false): Course {
  const rows = def.map;
  const width = rows[0].length;
  if (rows.length !== ROWS || rows.some((r) => r.length !== width)) throw new Error(`neonjump: level ${def.id} map isn't ${ROWS} even rows`);
  const grid = new Uint8Array(width * ROWS);
  const crumbleAt = new Int32Array(width * ROWS).fill(-1);
  const laserOff = new Int32Array(width * ROWS).fill(-1);
  const items: Item[] = [];
  const kinds: Record<ItemKind, number> = { bit: 0, chip: 0, gear: 0, core: 0 };
  const enemies: Enemy[] = [];
  const stations: Station[] = [];
  const fallers: Faller[] = [];
  const movers: Mover[] = [];
  let start = { x: 1.5, y: 12 };
  let portal = { c: width - 2, r: 11 };
  let bossCell: { c: number; r: number } | null = null;
  let crumbles = 0;
  const ch = (c: number, r: number) => (c >= 0 && c < width && r >= 0 && r < ROWS ? rows[r][c] : '#');
  const scale = gentle ? GENTLE_SPEED : 1;
  // Walk in column order, so stations and items are numbered left to right.
  for (let c = 0; c < width; c++) {
    for (let r = 0; r < ROWS; r++) {
      const t = rows[r][c];
      grid[r * width + c] = (isEntity(t) ? '.' : t).charCodeAt(0);
      if (t === 'o' || t === 'C' || t === 'G' || t === '*') {
        const kind: ItemKind = t === 'o' ? 'bit' : t === 'C' ? 'chip' : t === 'G' ? 'gear' : 'core';
        items.push({ i: items.length, kind, k: kinds[kind]++, c, r });
      } else if (t === '%') crumbleAt[r * width + c] = crumbles++;
      else if (t === 'v') fallers.push({ i: fallers.length, c, r });
      else if (t === '@') start = { x: c + 0.5, y: r + 1 };
      else if (t === 'P') portal = { c, r };
      else if (t === 'B') bossCell = { c, r };
      else if (t === 'S') {
        let top = r;
        while (top > Math.max(0, r - 5) && !'#=<>%T'.includes(ch(c, top - 1))) top--;
        stations.push({ i: stations.length, c, r, top });
      }
      else if (t === 'm' && ch(c - 1, r) !== 'm') {
        let w = 1;
        while (ch(c + w, r) === 'm') w++;
        const spec = def.movers?.[movers.length % Math.max(1, def.movers.length)] ?? { axis: 'x' as const, range: 3, period: 240 };
        movers.push({ i: movers.length, x: c, y: r, w, axis: spec.axis, range: spec.range, period: spec.period, offset: (movers.length * 97) % spec.period });
      } else if (t === 'E') {
        const spec = def.drone ?? { range: 4, period: 240 };
        enemies.push({ i: enemies.length, kind: 'drone', x0: c + 0.5 - spec.range / 2, x1: c + 0.5 + spec.range / 2, y: r + 0.8, w: 0.9, h: 0.6, period: spec.period, offset: (enemies.length * 61) % spec.period });
      } else if (t === 'c') {
        // A crawler walks its floor between walls and edges.
        let a = c;
        let b = c;
        const floorOk = (x: number) => '#<>=%'.includes(ch(x, r + 1)) && !'#<>%'.includes(ch(x, r));
        while (floorOk(a - 1) && a - c > -12) a--;
        while (floorOk(b + 1) && b - c < 12) b++;
        const speed = def.crawler ?? 1.5;
        const span = Math.max(0.5, b - a + 1 - 0.9);
        const period = Math.max(60, Math.round(((2 * span) / speed) * STEPS_PER_SECOND));
        enemies.push({ i: enemies.length, kind: 'crawler', x0: a + 0.45, x1: b + 1 - 0.45, y: r + 1, w: 0.9, h: 0.5, period, offset: (enemies.length * 61) % period });
      }
    }
  }
  // Laser gates: each vertical run of L is one gate; every other gate is half a beat behind.
  let gate = 0;
  for (let c = 0; c < width; c++) {
    for (let r = 0; r < ROWS; r++) {
      if (rows[r][c] !== 'L' || ch(c, r - 1) === 'L') continue;
      const off = def.laser && gate % 2 === 1 ? Math.floor(def.laser.period / 2) : 0;
      for (let k = r; ch(c, k) === 'L'; k++) laserOff[k * width + c] = off;
      gate++;
    }
  }
  // Answer doors: each column with D's is a group; each vertical run of D's is a lane (top first).
  const doors: DoorGroup[] = [];
  for (let c = 0; c < width; c++) {
    const lanes: DoorLane[] = [];
    for (let r = 0; r < ROWS; r++) {
      if (rows[r][c] !== 'D' || ch(c, r - 1) === 'D') continue;
      let b = r;
      while (ch(c, b) === 'D') b++;
      lanes.push({ top: r, bottom: b });
    }
    if (lanes.length) doors.push({ i: doors.length, c, lanes, signX: c - RUN_SPEED * SIGN_SECONDS, slot: 0 });
  }
  // A door group can be staggered (its lanes' D's in neighbouring columns): merge groups within 3 columns.
  const merged: DoorGroup[] = [];
  for (const d of doors) {
    const last = merged[merged.length - 1];
    if (last && d.c - last.c <= 3) {
      last.lanes.push(...d.lanes);
      last.lanes.sort((a, b) => a.top - b.top);
      last.c = Math.max(last.c, d.c);
    } else merged.push({ ...d, i: merged.length });
  }
  let pad: Course['pad'] = null;
  let boss: CourseBoss | null = null;
  if (def.boss) {
    const at = stations.findIndex((s) => s.c >= def.boss!.arena);
    if (at < 0 || !bossCell) throw new Error(`neonjump: level ${def.id} boss needs a pad S and a B in its arena`);
    pad = { c: stations[at].c, r: stations[at].r };
    stations.splice(at, 1);
    const size = BOSS_SIZE[def.boss.kind];
    const b = bossCell as { c: number; r: number };
    boss = { kind: def.boss.kind, hits: BOSS_HITS[def.boss.kind], slots: BOSS_SLOTS[def.boss.kind], arena: def.boss.arena, x: b.c + 0.5, bottom: b.r + 1, w: size.w, h: size.h, floor: pad.r + 1 };
  }
  stations.forEach((s, i) => (s.i = i));
  merged.forEach((d, i) => (d.slot = stations.length + i));
  const itemCols: number[][] = Array.from({ length: width }, () => []);
  for (const it of items) itemCols[it.c].push(it.i);
  return {
    def,
    gentle,
    width,
    rows,
    grid,
    worldSpeed: scale,
    coyote: gentle ? COYOTE_STEPS * 2 : COYOTE_STEPS,
    start,
    portal,
    items,
    itemCols,
    bitsOf: kinds.bit,
    chipsOf: kinds.chip,
    coresOf: kinds.core,
    enemies,
    stations,
    pad,
    doors: merged,
    movers,
    fallers,
    crumbleAt,
    crumbles,
    laserOff,
    boss,
    bossBase: stations.length + merged.length,
    medals: MEDALS[def.id] ?? { gold: def.seconds, silver: def.seconds + 20, goldPlain: def.seconds + 10, silverPlain: def.seconds + 30 },
  };
}

/** The static tile at a cell: '#' past the left and right ends, '.' above the top and below the bottom. */
export function tileAt(course: Course, c: number, r: number): number {
  if (c < 0 || c >= course.width) return 35; // '#'
  if (r < 0 || r >= ROWS) return 46; // '.'
  return course.grid[r * course.width + c];
}

export const levelById = (id: string): LevelDef | undefined => LEVELS.find((l) => l.id === id);
export const levelByN = (n: number): LevelDef | undefined => LEVELS.find((l) => l.n === n);
