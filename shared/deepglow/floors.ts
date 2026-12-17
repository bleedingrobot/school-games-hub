/**
 * Deepglow's 12 floors (docs/DEEPGLOW-PLAN.md section 2) and how a floor is built: wyrdloom's room-and-corridor generator
 * (procgen.ts) from the floor's own seed (`makeRng(hashSeed('deepglow-floor-' + n))`, the same every time so a pupil can learn
 * it), then the stairs in the furthest room, 1 or 2 rune doors on the way there (corridor tiles where a corridor enters a
 * room, each one the only way through), chests in side rooms (a boss floor's last chest in the boss room), and critters
 * spread over the rooms by size. Floor 1's entrance room holds only its 3 sleepy slimes.
 *
 * Deeper floors (stage 4, docs/DEEPGLOW-PLAN.md section 2): once floor 12 is cleared, 12 "Deeper" floors open one a day, ids
 * "13" to "24" (n 13 to 24, so the one-new-floor-a-day rule and the saved `floors` map need nothing new). Deeper floor k is
 * floor k's course again (built from floor k's seed: the same rooms) one tier harder: DEEP in config.ts (tougher critters, a
 * few more of them, better chests and more gems; the bosses on deeper 4, 8 and 12 are tougher too). No sleepy first-go slimes.
 * Floors 1 to 12 are unchanged, so old runs replay the same.
 *
 * Exports (keep stable):
 *   FloorDef, FLOORS (the 12), DEEPER (the 12 deeper floors), ALL_FLOORS (all 24), CAVES, floorById(id), floorByN(n) (both look
 *   in ALL_FLOORS), isDeep(def), floorTitle(def) ("Floor 4: Boss: Mushroom King" / "Deeper 4: Mushroom King"), floorTier(def)
 *   Course, CourseCritter, buildCourse(def, gentle?) -> Course (cached per floor and gentle), checkCourse(course) -> string[] (problems)
 */
import { BOSSES, DEEP, GENTLE_DAMAGE, GENTLE_SPEED, QUIET_S, STEPS_PER_SECOND, type BossKind, type CritterKind } from './config';
import { planFor, type SlotPlan } from './maths';
import { flood, generateOnce, inRect, roomAt, roomCenter, validate, type DungeonMap, type Rect } from './procgen';
import { hashSeed, makeRng, type Rng } from './rng';

export interface FloorDef {
  n: number;
  id: string;
  name: string;
  cave: 1 | 2 | 3;
  rooms: number;
  chests: number;
  doors: 1 | 2;
  critters: Array<{ kind: CritterKind; count: number }>;
  boss?: BossKind;
  /** What is new on this floor, in a pupil's words. */
  news: string;
  /** Floor 1: critters don't attack for QUIET_S. */
  quiet: boolean;
  /** Deeper floors only: the floor (1 to 12) whose course this is, one tier harder. */
  base?: number;
}

export const CAVES = [
  { n: 1, name: 'Mossglow Caves' },
  { n: 2, name: 'Crystal Deep' },
  { n: 3, name: 'Ember Depths' },
] as const;

const f = (n: number, name: string, rooms: number, chests: number, doors: 1 | 2, critters: FloorDef['critters'], news: string, boss?: BossKind): FloorDef => ({
  n, id: String(n), name, cave: (Math.ceil(n / 4) as 1 | 2 | 3), rooms, chests, doors, critters, news, quiet: n === 1, ...(boss ? { boss } : {}),
});

export const FLOORS: readonly FloorDef[] = [
  f(1, 'First Light', 5, 3, 1, [{ kind: 'slime', count: 10 }], 'Three sleepy slimes. They can’t hurt you for 20 seconds.'),
  f(2, 'Fern Tunnels', 6, 3, 1, [{ kind: 'slime', count: 7 }, { kind: 'bat', count: 7 }], 'Bats: fast but weak.'),
  f(3, 'Mushroom Hollow', 7, 3, 1, [{ kind: 'slime', count: 5 }, { kind: 'bat', count: 4 }, { kind: 'hopper', count: 7 }], 'Mushroom hoppers jump at you: watch for the spot they land on.'),
  f(4, 'Boss: Mushroom King', 7, 4, 1, [{ kind: 'slime', count: 5 }, { kind: 'hopper', count: 5 }, { kind: 'bat', count: 4 }], 'The Mushroom King: step out of his spore rings.', 'king'),
  f(5, 'Shimmer Halls', 7, 3, 2, [{ kind: 'crab', count: 6 }, { kind: 'bat', count: 5 }, { kind: 'hopper', count: 5 }], 'Crystal crabs are tough.'),
  f(6, 'Frozen Falls', 8, 3, 2, [{ kind: 'wisp', count: 7 }, { kind: 'crab', count: 4 }, { kind: 'bat', count: 5 }], 'Frost wisps slow you down when they hit.'),
  f(7, 'Echo Chasm', 8, 4, 2, [{ kind: 'archer', count: 6 }, { kind: 'wisp', count: 5 }, { kind: 'crab', count: 5 }], 'Pebble archers throw from far away: walk out of the way.'),
  f(8, 'Boss: Crystal Wyrm', 8, 4, 2, [{ kind: 'archer', count: 4 }, { kind: 'crab', count: 4 }, { kind: 'wisp', count: 4 }], 'The Crystal Wyrm burrows and pops up: move off the glowing ring.', 'wyrm'),
  f(9, 'Ash Steps', 8, 4, 2, [{ kind: 'imp', count: 8 }, { kind: 'archer', count: 4 }, { kind: 'bat', count: 5 }], 'Ember imps run fast and leave little fires.'),
  f(10, 'Rattle Crypt', 9, 4, 2, [{ kind: 'bones', count: 9 }, { kind: 'imp', count: 4 }, { kind: 'archer', count: 4 }], 'Rattle-bones get back up once.'),
  f(11, 'Lava Bridges', 9, 4, 2, [{ kind: 'imp', count: 4 }, { kind: 'bones', count: 4 }, { kind: 'archer', count: 4 }, { kind: 'crab', count: 4 }, { kind: 'wisp', count: 3 }], 'Everything mixed together!'),
  f(12, 'Boss: Ember Golem', 9, 4, 2, [{ kind: 'bones', count: 4 }, { kind: 'imp', count: 4 }, { kind: 'archer', count: 3 }, { kind: 'crab', count: 3 }], 'The Ember Golem: ground slams, falling rocks and three phases.', 'golem'),
];

/** The 12 deeper floors (n 13 to 24): floor k's course, one tier harder, a few more critters of each kind. */
export const DEEPER: readonly FloorDef[] = FLOORS.map((b): FloorDef => ({
  n: b.n + FLOORS.length,
  id: String(b.n + FLOORS.length),
  name: `Deeper: ${b.name.replace(/^Boss: /, '')}`,
  cave: b.cave,
  rooms: b.rooms,
  chests: b.chests,
  doors: b.doors,
  critters: b.critters.map((c) => ({ kind: c.kind, count: c.count + Math.ceil(c.count * DEEP.more) })),
  news: b.boss ? `A tougher ${BOSSES[b.boss].name.replace(/^the /, '')} waits down here.` : 'Deeper down: tougher Gloomlings, better treasure.',
  quiet: false,
  base: b.n,
  ...(b.boss ? { boss: b.boss } : {}),
}));

/** Floors 1 to 12, then the deeper floors 13 to 24 (each opens the day after the one before it is first cleared). */
export const ALL_FLOORS: readonly FloorDef[] = [...FLOORS, ...DEEPER];

export const floorById = (id: string): FloorDef | undefined => ALL_FLOORS.find((d) => d.id === id);
export const floorByN = (n: number): FloorDef | undefined => ALL_FLOORS.find((d) => d.n === n);
export const isDeep = (def: Pick<FloorDef, 'base'>): boolean => def.base !== undefined;
/** The floor's heading: "Floor 4: Boss: Mushroom King", or "Deeper 4: Mushroom King". */
export const floorTitle = (def: FloorDef): string => (def.base !== undefined ? `Deeper ${def.base}: ${def.name.replace(/^Deeper: /, '')}` : `Floor ${def.n}: ${def.name}`);

/** How hard a floor is: the floor number critters grow by, and the deeper multipliers (all 1 on floors 1 to 12). */
export interface FloorTier {
  /** Critters grow with this floor number (config FLOOR_*_GROWTH). */
  growthN: number;
  /** Chests roll loot as if on this floor (loot.ts rarityWeights and tiers). */
  lootN: number;
  hp: number;
  damage: number;
  gems: number;
  bossHp: number;
  bossDamage: number;
}

export function floorTier(def: Pick<FloorDef, 'n' | 'base'>): FloorTier {
  if (def.base === undefined) return { growthN: def.n, lootN: def.n, hp: 1, damage: 1, gems: 1, bossHp: 1, bossDamage: 1 };
  return { growthN: def.base, lootN: def.base + DEEP.lootFloors, hp: DEEP.hp, damage: DEEP.damage, gems: DEEP.gems, bossHp: DEEP.bossHp, bossDamage: DEEP.bossDamage };
}

export interface CourseCritter {
  kind: CritterKind;
  tx: number;
  ty: number;
  room: number;
  /** Floor 1's entrance slimes: they wake only when you are right next to them (or hit them). */
  sleepy?: boolean;
}

export interface Course {
  def: FloorDef;
  gentle: boolean;
  map: DungeonMap;
  /** The entrance room's centre. */
  start: { tx: number; ty: number };
  /** In the last room; on a boss floor hidden until the boss falls. */
  stairs: { tx: number; ty: number };
  /** Index order = id order. */
  critters: CourseCritter[];
  /** Chest index = position here (not opening order). On a boss floor the last one is in the boss room and opens once the boss falls. */
  chests: Array<{ tx: number; ty: number; room: number }>;
  /** Corridor tiles next to a room, on the way to the stairs, unwalkable until opened. */
  doors: Array<{ tx: number; ty: number; room: number }>;
  boss: { kind: BossKind; tx: number; ty: number } | null;
  damageScale: number;
  speedScale: number;
  quietSteps: number;
  slots: SlotPlan;
}

const cache = new Map<string, Course>();

/** The floor's course (the same every time). Gentle only changes the scales. */
export function buildCourse(def: FloorDef, gentle = false): Course {
  const key = `${def.id}:${gentle ? 1 : 0}`;
  const had = cache.get(key);
  if (had && had.def === def) return had;
  const base = layout(def);
  const course: Course = {
    ...base, gentle, damageScale: gentle ? GENTLE_DAMAGE : 1, speedScale: gentle ? GENTLE_SPEED : 1,
  };
  cache.set(key, course);
  return course;
}

type Layout = Omit<Course, 'gentle' | 'damageScale' | 'speedScale'>;

function layout(def: FloorDef): Layout {
  // A deeper floor uses its base floor's seed, so it is the same course (more critters can move where they stand).
  const rng = makeRng(hashSeed(`deepglow-floor-${def.base ?? def.n}`));
  const w = Math.min(48, 22 + 3 * def.rooms);
  const h = Math.min(48, 20 + 3 * def.rooms);
  for (let attempt = 0; attempt < 80; attempt++) {
    const seed = Math.floor(rng.next() * 4294967296) >>> 0;
    const map = generateOnce({ w, h, seed, rooms: def.rooms, minLeaf: 9, minRoom: 4, maxRoom: 11 });
    if (!map || !validate(map) || map.rooms.length !== def.rooms) continue;
    const made = place(def, map, rng);
    if (made) return made;
  }
  throw new Error(`deepglow: floor ${def.n} could not be built`);
}

const area = (r: Rect) => r.w * r.h;

function place(def: FloorDef, map: DungeonMap, rng: Rng): Layout | null {
  const { w, tiles } = map;
  const last = map.rooms.length - 1;
  const bossRoom = map.rooms[last];
  if (def.boss && (bossRoom.w < 7 || bossRoom.h < 7)) return null;
  if (map.entrance.w < 5 || map.entrance.h < 5) return null;
  const start = roomCenter(map.entrance);
  const stairs = roomCenter(bossRoom);
  const at = (x: number, y: number) => y * w + x;

  // The way from the start to the stairs (walking down the stairs' distance field).
  const fromStairs = flood(tiles, w, map.h, stairs.tx, stairs.ty);
  if (fromStairs[at(start.tx, start.ty)] < 0) return null;
  const path: Array<{ x: number; y: number }> = [{ x: start.tx, y: start.ty }];
  for (let cur = path[0]; fromStairs[at(cur.x, cur.y)] > 0;) {
    const d = fromStairs[at(cur.x, cur.y)];
    const next = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => ({ x: cur.x + dx, y: cur.y + dy }))
      .find((p) => p.x >= 0 && p.y >= 0 && p.x < w && p.y < map.h && fromStairs[at(p.x, p.y)] === d - 1)!;
    path.push(next);
    cur = next;
  }

  // Rune doors: a corridor tile (outside rooms) where the way enters a room, and the only way through.
  const doors: Array<{ tx: number; ty: number; room: number }> = [];
  const blocks = (extra: number[]) => {
    const dist = flood(tiles, w, map.h, start.tx, start.ty, (j) => extra.includes(j));
    return dist[at(stairs.tx, stairs.ty)] < 0;
  };
  const candidates: Array<{ i: number; room: number }> = [];
  for (let i = 1; i < path.length - 1; i++) {
    const p = path[i];
    if (roomAt(map, p.x, p.y) >= 0) continue;
    const room = roomAt(map, path[i + 1].x, path[i + 1].y);
    if (room <= 0) continue;
    if (blocks([at(p.x, p.y)])) candidates.push({ i, room });
  }
  const want = def.doors === 1 ? [0.55] : [0.35, 0.8];
  for (const share of want) {
    let best: { i: number; room: number } | null = null;
    for (const c of candidates) {
      if (doors.some((d) => d.room === c.room || Math.abs(path.findIndex((p) => p.x === d.tx && p.y === d.ty) - c.i) < 10)) continue;
      if (!best || Math.abs(c.i - share * path.length) < Math.abs(best.i - share * path.length)) best = c;
    }
    if (!best) return null;
    doors.push({ tx: path[best.i].x, ty: path[best.i].y, room: best.room });
  }
  doors.sort((a, b) => path.findIndex((p) => p.x === a.tx && p.y === a.ty) - path.findIndex((p) => p.x === b.tx && p.y === b.ty));

  // Rooms on the way, and side rooms (for chests).
  const onWay = new Set<number>();
  for (const p of path) {
    const r = roomAt(map, p.x, p.y);
    if (r >= 0) onWay.add(r);
  }
  const shuffled = (xs: number[]) => {
    const out = xs.slice();
    for (let i = out.length - 1; i > 0; i--) {
      const j = rng.int(i + 1);
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  };
  const middle = Array.from({ length: map.rooms.length }, (_, i) => i).filter((i) => i !== 0 && i !== last);
  const chestRooms = [...shuffled(middle.filter((i) => !onWay.has(i))), ...shuffled(middle.filter((i) => onWay.has(i)))];
  const plainChests = def.chests - (def.boss ? 1 : 0);
  if (chestRooms.length < plainChests) return null;
  const taken = new Set<number>([at(start.tx, start.ty), at(stairs.tx, stairs.ty), ...doors.map((d) => at(d.tx, d.ty))]);
  const nearDoor = (x: number, y: number) => doors.some((d) => Math.abs(d.tx - x) + Math.abs(d.ty - y) <= 1);
  const corner = (room: number) => {
    const r = map.rooms[room];
    const spots = shuffled([0, 1, 2, 3]).map((k) => ({ x: k % 2 ? r.x + r.w - 2 : r.x + 1, y: k < 2 ? r.y + 1 : r.y + r.h - 2 }));
    return spots.find((s) => !taken.has(at(s.x, s.y)) && !nearDoor(s.x, s.y)) ?? null;
  };
  const chests: Array<{ tx: number; ty: number; room: number }> = [];
  for (let k = 0; k < plainChests; k++) {
    const room = chestRooms[k];
    const s = corner(room);
    if (!s) return null;
    taken.add(at(s.x, s.y));
    chests.push({ tx: s.x, ty: s.y, room });
  }
  // Chests in index order by room order, so chest 0 is usually the first one found.
  chests.sort((a, b) => a.room - b.room);
  if (def.boss) {
    const s = corner(last);
    if (!s) return null;
    taken.add(at(s.x, s.y));
    chests.push({ tx: s.x, ty: s.y, room: last });
  }

  // Critters: kinds mixed, each one to the room with the fewest for its size; floor 1's first 3 in the entrance (sleepy).
  const kinds: CritterKind[] = [];
  const left = def.critters.map((c) => c.count);
  for (let any = true; any;) {
    any = false;
    def.critters.forEach((c, i) => {
      if (left[i] > 0) {
        kinds.push(c.kind);
        left[i]--;
        any = true;
      }
    });
  }
  const critters: CourseCritter[] = [];
  const count = new Array<number>(map.rooms.length).fill(0);
  const homes = Array.from({ length: map.rooms.length }, (_, i) => i).filter((i) => i !== 0 && !(def.boss && i === last));
  const spot = (room: number, minStart: number, inset: number) => {
    const r = map.rooms[room];
    const free = (x: number, y: number, gap: number) => !taken.has(at(x, y)) && !nearDoor(x, y)
      && Math.abs(x - start.tx) + Math.abs(y - start.ty) >= minStart && critters.every((c) => Math.abs(c.tx - x) + Math.abs(c.ty - y) >= gap);
    for (let tries = 0; tries < 40; tries++) {
      const x = r.x + inset + rng.int(Math.max(1, r.w - 2 * inset));
      const y = r.y + inset + rng.int(Math.max(1, r.h - 2 * inset));
      if (free(x, y, 2)) return { x, y };
    }
    for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) if (free(x, y, 1)) return { x, y };
    return null;
  };
  for (let k = 0; k < kinds.length; k++) {
    let room: number;
    if (def.quiet && k < 3) room = 0;
    else {
      room = homes[0];
      let best = Infinity;
      for (const r of homes) {
        const score = ((count[r] + 1) * 100) / area(map.rooms[r]) + rng.next() * 0.2;
        if (score < best) {
          best = score;
          room = r;
        }
      }
    }
    const s = spot(room, room === 0 ? 3 : 0, map.rooms[room].w >= 5 && map.rooms[room].h >= 5 ? 1 : 0);
    if (!s) return null;
    taken.add(at(s.x, s.y));
    count[room]++;
    critters.push({ kind: kinds[k], tx: s.x, ty: s.y, room, ...(def.quiet && k < 3 ? { sleepy: true } : {}) });
  }

  return {
    def, map, start, stairs, critters, chests, doors,
    boss: def.boss ? { kind: def.boss, tx: stairs.tx, ty: stairs.ty } : null,
    quietSteps: def.quiet ? QUIET_S * STEPS_PER_SECOND : 0,
    slots: planFor(def.chests, def.doors, def.boss ? BOSSES[def.boss].phases : 0),
  };
}

/** What is wrong with a course (empty: it can be cleared). Used by the tests for every floor. */
export function checkCourse(course: Course): string[] {
  const { map, start, stairs } = course;
  const problems: string[] = [];
  const at = (x: number, y: number) => y * map.w + x;
  const floor = (x: number, y: number) => x >= 0 && y >= 0 && x < map.w && y < map.h && map.tiles[at(x, y)] === 1;
  const doorAt = (x: number, y: number) => course.doors.some((d) => d.tx === x && d.ty === y);
  const open = flood(map.tiles, map.w, map.h, start.tx, start.ty);
  if (open[at(stairs.tx, stairs.ty)] < 0) problems.push('stairs not reachable with the doors open');
  const shut = flood(map.tiles, map.w, map.h, start.tx, start.ty, (j) => course.doors.some((d) => at(d.tx, d.ty) === j));
  for (const d of course.doors) {
    if (!floor(d.tx, d.ty) || roomAt(map, d.tx, d.ty) >= 0) problems.push(`door ${d.tx},${d.ty} not a corridor tile`);
    if (![[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => roomAt(map, d.tx + dx, d.ty + dy) >= 0)) problems.push(`door ${d.tx},${d.ty} not next to a room`);
  }
  if (course.doors.length !== course.def.doors) problems.push('door count');
  if (course.doors.length && shut[at(stairs.tx, stairs.ty)] >= 0) problems.push('the doors are not on the only way to the stairs');
  const things = [...course.chests.map((c) => ['chest', c.tx, c.ty] as const), ...course.critters.map((c) => ['critter', c.tx, c.ty] as const)];
  for (const [what, x, y] of things) {
    if (!floor(x, y)) problems.push(`${what} ${x},${y} not on the floor`);
    if (doorAt(x, y) || (x === start.tx && y === start.ty) || (x === stairs.tx && y === stairs.ty)) problems.push(`${what} ${x},${y} on a door, the start or the stairs`);
    if (open[at(x, y)] < 0) problems.push(`${what} ${x},${y} can't be reached`);
  }
  if (course.chests.length !== course.def.chests) problems.push('chest count');
  if (course.critters.length !== course.def.critters.reduce((n, c) => n + c.count, 0)) problems.push('critter count');
  if (course.def.quiet) {
    const inEntrance = course.critters.filter((c) => inRect(map.entrance, c.tx, c.ty));
    if (inEntrance.length !== 3 || inEntrance.some((c) => c.kind !== 'slime' || !c.sleepy)) problems.push('floor 1 entrance: 3 sleepy slimes only');
  } else if (course.critters.some((c) => inRect(map.entrance, c.tx, c.ty))) problems.push('a critter in the entrance room');
  if (course.boss && course.critters.some((c) => c.room === map.rooms.length - 1)) problems.push('a critter in the boss room');
  return problems;
}
