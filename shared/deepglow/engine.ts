// Ported from WYRDLOOM src/systems/ai.ts, src/systems/combat.ts and src/systems/skills.ts (MIT, (c) 2026 WYRDLOOM contributors; see shared/deepglow/WYRDLOOM-LICENSE.txt).
/**
 * Deepglow's run engine (docs/plans/deepglow/CONTRACT.md "engine.ts"). Pure and deterministic: the browser plays a floor live
 * and the server replays the same commands with `replayRun`; both must get the same result on Safari/iPad and in Deno. So:
 * only + − × ÷, Math.sqrt/floor/round/ceil/abs/min/max/sign, arrays in index order, no trigonometry, no Math.random, no Date.
 *
 * Fixed step 1/30 s. Positions are floats in tiles (a tile's centre is its whole number). The hero walks a smoothed A* path;
 * awake critters chase with capped A* (wyrdloom's ai.ts tickEnemy) and hit after a short wind-up (shown, so a hit can be
 * walked away from); wyrdloom's combat (canAttack / performAttack) is the range + cooldown check below.
 *
 * Commands (one per step at most; 0 = none): TAP = 1 + tx + ty·64 (makeTap), SKILL_1 5001, SKILL_2 5002, POTION 5003, QUIT 5004.
 * Questions pause the run: a chest, a door try or a boss phase line sets `s.pending` and emits `question`; stepRun does nothing
 * while it is set; resolveQuestion applies the answer. With `opts.maths === false` they are answered right at once.
 *
 * Exports (keep stable):
 *   Outcome, Medal, CritterState, Shot, Bolt, Trail, Tele, BossState, Pending, Intent, RunState, RunEvent, RunOptions, StepContext, Replay
 *   newRun(course, loadout, opts) -> RunState, stepRun(course, s, cmd, ctx?) -> RunEvent[], resolveQuestion(course, s, right) -> RunEvent[]
 *   replayRun(course, loadout, cmds, rights, opts) -> { valid, state, steps }, medalFor(s, course), popRate(s)
 *   encodeInputs(cmds) -> string, decodeInputs(text) -> Array<[step, cmd]> | null, makeTap(tx, ty), tapTile(cmd), stateKey(s)
 *   heroTile(s), isWalkable(course, s, tx, ty), skillReady(s, k) -> 0..1, bossBar(s), bossName(kind), critterGone(c), BOSS_TARGET
 */
import { findPath, type PathfindGrid, type PathTile } from './pathfinding';
import { roomAt } from './procgen';
import { statsOf, type Loadout } from './camp';
import {
  BONES_DOWN_S, BOSS_DAZE_S, BOSS_STUN_HIT, BOSS_WRONG_DAZE_S, BOSSES, CHEST_CONSOLATION, CRITTER_PATH_NODES, CRITTERS, DIR8, DOOR_TRIES, DT,
  FIRST_RUN_FLOOR, FLOOR_DAMAGE_GROWTH, FLOOR_GEM_GROWTH, FLOOR_HP_GROWTH, GOLD_HEALTH, GOLD_RATE, HERO_SAFE_S, HERO_SPEED, HOP, MAX_INPUT_TEXT,
  MAX_RUN_STEPS, PEBBLE, POTION, POTION_CAP, POTION_EVERY, POTION_HEAL, QUIT, REPATH_STEPS, SHARD, SILVER_RATE, SKILL_1, SKILL_2,
  STEPS_PER_SECOND, TAP_BASE, TAP_R, TELEGRAPH_S, TRAIL, WAKE_FRIENDS, type BossKind, type BossMove, type CritterKind,
} from './config';
import { floorTier, type Course, type FloorTier } from './floors';
import { BASH_STUN_S, HEAL_SHARE, HEROES, NOVA_SLOW, type HeroId, type SkillKind } from './heroes';
import { rollLoot, type Item } from './loot';
import { slotOf } from './maths';

export type Outcome = 'playing' | 'cleared' | 'fainted';
export type Medal = 'bronze' | 'silver' | 'gold';

/** `s.target` for the boss. */
export const BOSS_TARGET = -1;

export interface CritterState {
  id: number;
  kind: CritterKind;
  x: number;
  y: number;
  hp: number;
  maxHp: number;
  awake: boolean;
  alive: boolean;
  /** Steps (s.step values) until which it is stunned / slowed. */
  stunUntil: number;
  slowUntil: number;
  facing: 1 | -1;
  room: number;
  sleepy: boolean;
  /** Called by a boss (counted in poppable when it arrives). */
  summoned: boolean;
  damage: number;
  gems: number;
  /** The step it may start its next hit, and the step its wind-up lands (0: not winding up). */
  readyAt: number;
  windupAt: number;
  /** Hopper: 0 none, 1 crouching (the landing spot ax, ay shows), 2 in the air; actAt = when that part ends. */
  act: 0 | 1 | 2;
  actAt: number;
  ax: number;
  ay: number;
  hopAt: number;
  hvx: number;
  hvy: number;
  /** Rattle-bones: down until this step (0: standing), and whether it has got up once. */
  downUntil: number;
  revived: boolean;
  trailAt: number;
  /** Last step it was hit (screens flash it). */
  hurtAt: number;
  path: PathTile[];
  repathAt: number;
}

export interface Shot {
  kind: 'pebble' | 'shard';
  x: number;
  y: number;
  vx: number;
  vy: number;
  until: number;
  damage: number;
}

/** A mage's ice bolt flying at its target (critter id or BOSS_TARGET). */
export interface Bolt {
  x: number;
  y: number;
  target: number;
  damage: number;
  until: number;
}

/** An ember imp's little fire. */
export interface Trail {
  x: number;
  y: number;
  until: number;
}

/** A boss move's ring: shown from `from`, lands at step `at` on everything within `r` of (x, y). */
export interface Tele {
  kind: BossMove;
  x: number;
  y: number;
  r: number;
  from: number;
  at: number;
  damage: number;
}

export interface BossState {
  kind: BossKind;
  x: number;
  y: number;
  hp: number;
  maxHp: number;
  /** 0-based phase; phases is 2 or 3. */
  phase: number;
  phases: number;
  move: BossMove;
  moveIx: number;
  nextAt: number;
  stunUntil: number;
  awake: boolean;
  alive: boolean;
  /** Burrowed (the Crystal Wyrm): can't be hit. */
  hidden: boolean;
  summons: number;
  tele: Tele[];
  facing: 1 | -1;
  hurtAt: number;
}

export interface Pending {
  kind: 'chest' | 'door' | 'boss';
  slot: number;
  /** Chest index, door index or boss phase line. */
  index: number;
  x: number;
  y: number;
}

export type Intent = { kind: 'chest' | 'door' | 'stairs' | 'walk'; index: number } | null;

export interface RunState {
  step: number;
  seed: string;
  hero: HeroId;
  x: number;
  y: number;
  hp: number;
  maxHp: number;
  power: number;
  /** Percent faster walking, percent more gems, lantern radius (tiles). */
  speed: number;
  luck: number;
  lanternR: number;
  range: number;
  facing: 1 | -1;
  /** Critter id, BOSS_TARGET or null. */
  target: number | null;
  intent: Intent;
  /** Waypoints (tile units) the hero is walking. */
  path: Array<{ x: number; y: number }>;
  repathAt: number;
  attackAt: number;
  /** The step each skill is ready again (index 0, 1). */
  cooldowns: [number, number];
  safeUntil: number;
  slowUntil: number;
  critters: CritterState[];
  shots: Shot[];
  bolts: Bolt[];
  trails: Trail[];
  doorsOpen: boolean[];
  doorTries: number[];
  chestsOpen: boolean[];
  /** Each chest's answer (null: not opened). */
  chestRight: Array<boolean | null>;
  revealed: boolean[];
  boss: BossState | null;
  stairsShown: boolean;
  potions: number;
  potionsUsed: number;
  gems: number;
  popped: number;
  poppable: number;
  loot: Item[];
  outcome: Outcome;
  pending: Pending | null;
  /** No damage taken all run. */
  flawless: boolean;
  firstRun: boolean;
  maths: boolean;
  nextId: number;
  /** Left by the QUIT command. */
  quit: boolean;
}

export interface RunEvent {
  kind: 'step' | 'hit' | 'hurt' | 'pop' | 'gem' | 'potion' | 'skill' | 'question' | 'loot' | 'door' | 'chest' | 'boss-in' | 'boss-phase'
    | 'boss-down' | 'room' | 'clear' | 'faint' | 'shot';
  x: number;
  y: number;
  amount?: number;
  id?: number;
  text?: string;
}

export interface RunOptions {
  /** The run seed (server-made): loot comes from it. */
  seed: string;
  /** The pupil's first run: health never drops below FIRST_RUN_FLOOR. */
  firstRun?: boolean;
  /** Class maths switch (default on). Off: every question is answered right at once. */
  maths?: boolean;
}

export interface StepContext {
  /** false: don't build events (the server's replay). */
  events?: boolean;
}

const S = (seconds: number) => Math.round(seconds * STEPS_PER_SECOND);
const dist = (ax: number, ay: number, bx: number, by: number) => Math.sqrt((ax - bx) * (ax - bx) + (ay - by) * (ay - by));
const NONE = (): RunEvent[] => [];

// ---- small read helpers --------------------------------------------------------------------------------------------------------

export const heroTile = (s: RunState): { tx: number; ty: number } => ({ tx: Math.round(s.x), ty: Math.round(s.y) });
export const critterGone = (c: CritterState): boolean => !c.alive || c.downUntil > 0;
export const popRate = (s: RunState): number => (s.poppable > 0 ? s.popped / s.poppable : 1);
export const bossName = (kind: BossKind): string => BOSSES[kind].name;

export function isWalkable(course: Course, s: RunState, tx: number, ty: number): boolean {
  const m = course.map;
  if (tx < 0 || ty < 0 || tx >= m.w || ty >= m.h || m.tiles[ty * m.w + tx] !== 1) return false;
  for (let k = 0; k < course.doors.length; k++) if (!s.doorsOpen[k] && course.doors[k].tx === tx && course.doors[k].ty === ty) return false;
  return true;
}

/** How ready skill k (0 or 1) is: 1 ready, 0 just used. */
export function skillReady(s: RunState, k: 0 | 1): number {
  const cd = S(HEROES[s.hero].skills[k].cooldownS);
  const left = s.cooldowns[k] - s.step;
  return left <= 0 ? 1 : Math.max(0, 1 - left / cd);
}

/** The boss's bar once it has woken (null before, and on floors without one). `lines` are the phase lines as shares of max health. */
export function bossBar(s: RunState): { kind: BossKind; name: string; hp: number; maxHp: number; phase: number; phases: number; lines: number[]; alive: boolean } | null {
  const b = s.boss;
  if (!b || !b.awake) return null;
  const lines = Array.from({ length: b.phases - 1 }, (_, k) => (b.phases - 1 - k) / b.phases);
  return { kind: b.kind, name: BOSSES[b.kind].name, hp: Math.max(0, b.hp), maxHp: b.maxHp, phase: b.phase, phases: b.phases, lines, alive: b.alive };
}

// ---- inputs ----------------------------------------------------------------------------------------------------------------------

export const makeTap = (tx: number, ty: number): number => TAP_BASE + Math.max(0, Math.min(63, Math.round(tx))) + Math.max(0, Math.min(63, Math.round(ty))) * 64;
/** The tile a tap command names (null: not a tap). */
export function tapTile(cmd: number): { tx: number; ty: number } | null {
  if (!Number.isInteger(cmd) || cmd < TAP_BASE || cmd >= TAP_BASE + 64 * 64) return null;
  const v = cmd - TAP_BASE;
  return { tx: v % 64, ty: Math.floor(v / 64) };
}
const validCmd = (cmd: number) => tapTile(cmd) !== null || cmd === SKILL_1 || cmd === SKILL_2 || cmd === POTION || cmd === QUIT;

/** `step:cmd` in base 36, comma separated, steps rising. */
export function encodeInputs(cmds: ReadonlyArray<readonly [number, number]>): string {
  return cmds.map(([step, cmd]) => `${step.toString(36)}:${cmd.toString(36)}`).join(',');
}

/** The commands from their text; null when malformed, steps not rising, past MAX_RUN_STEPS, or the text is too long. */
export function decodeInputs(text: string): Array<[number, number]> | null {
  if (typeof text !== 'string' || text.length > MAX_INPUT_TEXT) return null;
  if (text === '') return [];
  const out: Array<[number, number]> = [];
  let last = -1;
  for (const part of text.split(',')) {
    const m = /^([0-9a-z]{1,6}):([0-9a-z]{1,4})$/.exec(part);
    if (!m) return null;
    const step = parseInt(m[1], 36);
    const cmd = parseInt(m[2], 36);
    if (!(step > last) || step >= MAX_RUN_STEPS || !validCmd(cmd)) return null;
    out.push([step, cmd]);
    last = step;
  }
  return out;
}

// ---- a new run -------------------------------------------------------------------------------------------------------------------

export function newRun(course: Course, loadout: Loadout, opts: RunOptions): RunState {
  const stats = statsOf(loadout);
  const hero = HEROES[loadout.hero] ?? HEROES.knight;
  const tier = floorTier(course.def);
  const critters: CritterState[] = course.critters.map((c, id) => makeCritter(id, c.kind, c.tx, c.ty, c.room, tier, !!c.sleepy, false));
  const rooms = course.map.rooms.length;
  const b = course.boss;
  const bossHp = b ? Math.round(BOSSES[b.kind].hp * tier.bossHp) : 0;
  return {
    step: 0, seed: opts.seed, hero: hero.id, x: course.start.tx, y: course.start.ty, hp: stats.maxHp, maxHp: stats.maxHp, power: stats.power,
    speed: stats.speed, luck: stats.luck, lanternR: stats.lanternR, range: hero.range, facing: 1,
    target: null, intent: null, path: [], repathAt: 0, attackAt: 0, cooldowns: [0, 0], safeUntil: 0, slowUntil: 0,
    critters, shots: [], bolts: [], trails: [],
    doorsOpen: course.doors.map(() => false), doorTries: course.doors.map(() => 0), chestsOpen: course.chests.map(() => false),
    chestRight: course.chests.map(() => null), revealed: Array.from({ length: rooms }, (_, i) => i === 0),
    boss: b ? {
      kind: b.kind, x: b.tx, y: b.ty, hp: bossHp, maxHp: bossHp, phase: 0, phases: BOSSES[b.kind].phases, move: 'idle', moveIx: 0,
      nextAt: 0, stunUntil: 0, awake: false, alive: true, hidden: false, summons: 0, tele: [], facing: -1, hurtAt: -99,
    } : null,
    stairsShown: !b, potions: Math.max(0, Math.min(POTION_CAP, Math.floor(loadout.potions || 0))), potionsUsed: 0, gems: 0, popped: 0,
    poppable: critters.length, loot: [], outcome: 'playing', pending: null, flawless: true, firstRun: opts.firstRun === true,
    maths: opts.maths !== false, nextId: critters.length, quit: false,
  };
}

/** A critter on a floor of this tier (floors.ts floorTier: deeper floors multiply health, damage and gems; floors 1 to 12 by 1). */
function makeCritter(id: number, kind: CritterKind, x: number, y: number, room: number, tier: FloorTier, sleepy: boolean, summoned: boolean): CritterState {
  const def = CRITTERS[kind];
  const floorN = tier.growthN;
  const hp = Math.round(def.hp * (1 + FLOOR_HP_GROWTH * (floorN - 1)) * tier.hp);
  return {
    id, kind, x, y, hp, maxHp: hp, awake: summoned, alive: true, stunUntil: 0, slowUntil: 0, facing: 1, room, sleepy, summoned,
    damage: def.damage * (1 + FLOOR_DAMAGE_GROWTH * (floorN - 1)) * tier.damage, gems: Math.round(def.gems * (1 + FLOOR_GEM_GROWTH * (floorN - 1)) * tier.gems),
    readyAt: 0, windupAt: 0, act: 0, actAt: 0, ax: x, ay: y, hopAt: 0, hvx: 0, hvy: 0, downUntil: 0, revived: false, trailAt: 0, hurtAt: -99,
    path: [], repathAt: 0,
  };
}

// ---- walking ----------------------------------------------------------------------------------------------------------------------

const gridOf = (course: Course, s: RunState): PathfindGrid => ({ w: course.map.w, h: course.map.h, isWalkable: (x, y) => isWalkable(course, s, x, y) });

/** Can something walk straight from a to b (sampled every 0.25 tiles, with a little body width)? */
function lineClear(course: Course, s: RunState, ax: number, ay: number, bx: number, by: number, width = 0.3): boolean {
  const d = dist(ax, ay, bx, by);
  const n = Math.max(1, Math.ceil(d / 0.25));
  for (let i = 0; i <= n; i++) {
    const x = ax + ((bx - ax) * i) / n;
    const y = ay + ((by - ay) * i) / n;
    if (!isWalkable(course, s, Math.round(x - width), Math.round(y - width)) || !isWalkable(course, s, Math.round(x + width), Math.round(y - width))
      || !isWalkable(course, s, Math.round(x - width), Math.round(y + width)) || !isWalkable(course, s, Math.round(x + width), Math.round(y + width))) return false;
  }
  return true;
}

/** The hero's path to a tile as smoothed waypoints; false if there is no way. */
function planPath(course: Course, s: RunState, gx: number, gy: number): boolean {
  const start = heroTile(s);
  const tiles = findPath(gridOf(course, s), start, { tx: gx, ty: gy });
  if (!tiles) return false;
  const way: Array<{ x: number; y: number }> = [];
  let ax = s.x;
  let ay = s.y;
  let i = 1;
  while (i < tiles.length) {
    let j = i;
    while (j + 1 < tiles.length && lineClear(course, s, ax, ay, tiles[j + 1].tx, tiles[j + 1].ty)) j++;
    way.push({ x: tiles[j].tx, y: tiles[j].ty });
    ax = tiles[j].tx;
    ay = tiles[j].ty;
    i = j + 1;
  }
  if (tiles.length === 1 && (s.x !== gx || s.y !== gy)) way.push({ x: gx, y: gy });
  s.path = way;
  return true;
}

/** The nearest walkable tile to (tx, ty) within 3 (null: none). */
function nearestWalkable(course: Course, s: RunState, tx: number, ty: number): { tx: number; ty: number } | null {
  if (isWalkable(course, s, tx, ty)) return { tx, ty };
  let best: { tx: number; ty: number } | null = null;
  let bestD = Infinity;
  for (let dy = -3; dy <= 3; dy++) {
    for (let dx = -3; dx <= 3; dx++) {
      const d = dx * dx + dy * dy;
      if (d < bestD && isWalkable(course, s, tx + dx, ty + dy)) {
        bestD = d;
        best = { tx: tx + dx, ty: ty + dy };
      }
    }
  }
  return best;
}

/** Moves a body by (dx, dy) if it stays on walkable tiles (each axis on its own, so it slides along walls). */
function slide(course: Course, s: RunState, c: { x: number; y: number }, dx: number, dy: number): boolean {
  let moved = false;
  if (dx !== 0 && isWalkable(course, s, Math.round(c.x + dx), Math.round(c.y))) {
    c.x += dx;
    moved = true;
  }
  if (dy !== 0 && isWalkable(course, s, Math.round(c.x), Math.round(c.y + dy))) {
    c.y += dy;
    moved = true;
  }
  return moved;
}

// ---- the step --------------------------------------------------------------------------------------------------------------------

interface Ctx {
  course: Course;
  s: RunState;
  ev: RunEvent[];
  emit: (e: RunEvent) => void;
}

export function stepRun(course: Course, s: RunState, cmd: number, ctx: StepContext = {}): RunEvent[] {
  if (s.outcome !== 'playing' || s.pending) return NONE();
  const ev: RunEvent[] = [];
  const c: Ctx = { course, s, ev, emit: ctx.events === false ? () => undefined : (e) => ev.push(e) };

  // The command, at this step.
  if (cmd === QUIT) {
    s.quit = true;
    s.outcome = 'fainted';
    c.emit({ kind: 'faint', x: s.x, y: s.y, text: 'quit' });
    return ev;
  }
  if (cmd === SKILL_1 || cmd === SKILL_2) useSkill(c, cmd === SKILL_1 ? 0 : 1);
  else if (cmd === POTION) drinkPotion(c);
  else {
    const tap = tapTile(cmd);
    if (tap) handleTap(c, tap.tx, tap.ty);
  }

  s.step++;
  heroAct(c);
  if (!s.pending) heroWalk(c);
  moveBolts(c);
  for (const k of s.critters) critterAct(c, k);
  separate(c);
  moveShots(c);
  bossAct(c);
  // Rooms light up when the hero walks in; the boss wakes when the hero reaches its room.
  const room = roomAt(course.map, Math.round(s.x), Math.round(s.y));
  if (room >= 0 && !s.revealed[room]) {
    s.revealed[room] = true;
    c.emit({ kind: 'room', x: s.x, y: s.y, id: room });
  }
  if (s.boss && !s.boss.awake && s.boss.alive && room === course.map.rooms.length - 1) {
    s.boss.awake = true;
    s.boss.nextAt = s.step + S(1.2);
    c.emit({ kind: 'boss-in', x: s.boss.x, y: s.boss.y, text: BOSSES[s.boss.kind].name });
  }
  if (s.outcome === 'playing' && s.stairsShown && !s.pending && s.path.length === 0 && Math.round(s.x) === course.stairs.tx && Math.round(s.y) === course.stairs.ty) {
    s.outcome = 'cleared';
    c.emit({ kind: 'clear', x: s.x, y: s.y });
  }
  if (s.outcome === 'playing' && s.step >= MAX_RUN_STEPS) {
    s.outcome = 'fainted';
    c.emit({ kind: 'faint', x: s.x, y: s.y, text: 'time' });
  }
  return ev;
}

function handleTap(c: Ctx, tx: number, ty: number): void {
  const { course, s } = c;
  // A critter near the tapped tile.
  let pick: CritterState | null = null;
  let best = TAP_R;
  for (const k of s.critters) {
    if (critterGone(k)) continue;
    const d = dist(k.x, k.y, tx, ty);
    if (d <= best) {
      best = d;
      pick = k;
    }
  }
  s.intent = null;
  if (pick) {
    s.target = pick.id;
    s.path = [];
    s.repathAt = s.step;
    return;
  }
  const b = s.boss;
  if (b && b.alive && !b.hidden && b.awake && dist(b.x, b.y, tx, ty) <= BOSSES[b.kind].r + 0.6) {
    s.target = BOSS_TARGET;
    s.path = [];
    s.repathAt = s.step;
    return;
  }
  s.target = null;
  const chest = course.chests.findIndex((ch) => ch.tx === tx && ch.ty === ty);
  if (chest >= 0 && !s.chestsOpen[chest]) {
    if (planPath(course, s, tx, ty)) s.intent = { kind: 'chest', index: chest };
    return;
  }
  const door = course.doors.findIndex((d) => d.tx === tx && d.ty === ty);
  if (door >= 0 && !s.doorsOpen[door]) {
    // Walk to the door's nearest open side that can be reached.
    const sides = [[1, 0], [-1, 0], [0, 1], [0, -1]]
      .map(([dx, dy]) => ({ tx: tx + dx, ty: ty + dy }))
      .filter((p) => isWalkable(course, s, p.tx, p.ty))
      .sort((a, b) => dist(a.tx, a.ty, s.x, s.y) - dist(b.tx, b.ty, s.x, s.y));
    const goal = sides.find((p) => planPath(course, s, p.tx, p.ty));
    if (goal) s.intent = { kind: 'door', index: door };
    return;
  }
  const spot = nearestWalkable(course, s, tx, ty);
  if (!spot) return;
  if (planPath(course, s, spot.tx, spot.ty)) {
    s.intent = s.stairsShown && spot.tx === course.stairs.tx && spot.ty === course.stairs.ty ? { kind: 'stairs', index: 0 } : { kind: 'walk', index: 0 };
  }
}

/** Where the hero's target is, and its body radius (null: gone). */
function targetSpot(s: RunState): { x: number; y: number; r: number } | null {
  if (s.target === null) return null;
  if (s.target === BOSS_TARGET) {
    const b = s.boss;
    return b && b.alive && !b.hidden ? { x: b.x, y: b.y, r: BOSSES[b.kind].r } : null;
  }
  const k = s.critters[s.target];
  return k && !critterGone(k) ? { x: k.x, y: k.y, r: CRITTERS[k.kind].r } : null;
}

/** Fights the target, opens what the hero walked to, or picks a fight with a critter in reach when standing still. */
function heroAct(c: Ctx): void {
  const { course, s } = c;
  const hero = HEROES[s.hero];
  // Standing still with nothing to do: fight the nearest awake critter (or the boss) in reach.
  if (s.target === null && s.intent === null && s.path.length === 0) {
    let best = Infinity;
    for (const k of s.critters) {
      if (critterGone(k) || !k.awake) continue;
      const d = dist(k.x, k.y, s.x, s.y) - CRITTERS[k.kind].r;
      if (d <= s.range + 0.2 && d < best && (!hero.projectile || lineClear(course, s, s.x, s.y, k.x, k.y, 0))) {
        best = d;
        s.target = k.id;
      }
    }
    const b = s.boss;
    if (s.target === null && b && b.awake && b.alive && !b.hidden && dist(b.x, b.y, s.x, s.y) - BOSSES[b.kind].r <= s.range + 0.2) s.target = BOSS_TARGET;
  }
  const t = targetSpot(s);
  if (s.target !== null && !t) {
    s.target = null;
    s.path = [];
  }
  if (t) {
    const d = dist(t.x, t.y, s.x, s.y) - t.r;
    const sees = !hero.projectile || lineClear(course, s, s.x, s.y, t.x, t.y, 0);
    if (d <= s.range && sees) {
      s.path = [];
      s.facing = t.x >= s.x ? 1 : -1;
      if (s.step >= s.attackAt) {
        s.attackAt = s.step + S(hero.cooldownS);
        if (hero.projectile) s.bolts.push({ x: s.x, y: s.y, target: s.target!, damage: s.power, until: s.step + S(1.5) });
        else hitTarget(c, s.target!, s.power);
      }
    } else if (s.step >= s.repathAt || s.path.length === 0) {
      s.repathAt = s.step + 6;
      const spot = nearestWalkable(course, s, Math.round(t.x), Math.round(t.y));
      if (!spot || !planPath(course, s, spot.tx, spot.ty)) {
        s.target = null;
        s.path = [];
      }
    }
    return;
  }
  // Chests and doors open when the hero gets there.
  const it = s.intent;
  if (it && it.kind === 'chest') {
    const ch = course.chests[it.index];
    if (dist(ch.tx, ch.ty, s.x, s.y) <= 0.8 || (s.path.length === 0 && dist(ch.tx, ch.ty, s.x, s.y) <= 1.5)) {
      s.intent = null;
      s.path = [];
      openChest(c, it.index);
    } else if (s.path.length === 0) s.intent = null;
  } else if (it && it.kind === 'door') {
    const dr = course.doors[it.index];
    if (!s.doorsOpen[it.index] && dist(dr.tx, dr.ty, s.x, s.y) <= 1.3) {
      s.intent = null;
      s.path = [];
      ask(c, 'door', it.index, dr.tx, dr.ty);
    } else if (s.path.length === 0) s.intent = null;
  } else if (it && s.path.length === 0) s.intent = null;
}

function heroWalk(c: Ctx): void {
  const { s } = c;
  if (s.path.length === 0) return;
  let left = HERO_SPEED * (1 + s.speed / 100) * (s.slowUntil > s.step ? 0.6 : 1) * DT;
  const tx0 = Math.round(s.x);
  const ty0 = Math.round(s.y);
  while (left > 0 && s.path.length > 0) {
    const p = s.path[0];
    const d = dist(p.x, p.y, s.x, s.y);
    if (d <= left) {
      s.x = p.x;
      s.y = p.y;
      left -= d;
      s.path.shift();
    } else {
      s.x += ((p.x - s.x) / d) * left;
      s.y += ((p.y - s.y) / d) * left;
      left = 0;
    }
    if (Math.abs(p.x - s.x) > 0.01) s.facing = p.x > s.x ? 1 : -1;
  }
  if (Math.round(s.x) !== tx0 || Math.round(s.y) !== ty0) c.emit({ kind: 'step', x: s.x, y: s.y });
}

function hitTarget(c: Ctx, target: number, amount: number): void {
  if (target === BOSS_TARGET) hurtBoss(c, amount);
  else hurtCritter(c, c.s.critters[target], amount);
}

function moveBolts(c: Ctx): void {
  const { s } = c;
  const hero = HEROES[s.hero];
  const keep: Bolt[] = [];
  for (const b of s.bolts) {
    const prev = s.target;
    s.target = b.target;
    const t = targetSpot(s);
    s.target = prev;
    if (!t || s.step > b.until) continue;
    const d = dist(t.x, t.y, b.x, b.y);
    const v = hero.boltSpeed * DT;
    if (d <= v + t.r * 0.6) {
      hitTarget(c, b.target, b.damage);
      continue;
    }
    b.x += ((t.x - b.x) / d) * v;
    b.y += ((t.y - b.y) / d) * v;
    keep.push(b);
  }
  s.bolts = keep;
}

// ---- skills and potions --------------------------------------------------------------------------------------------------------

/** The nearest critter (or the boss) whose body edge is within `within` of the hero; `d` is the centre distance. */
function nearestFoe(s: RunState, within: number, awakeOnly: boolean): { id: number; x: number; y: number; d: number } | null {
  let best: { id: number; x: number; y: number; d: number; e: number } | null = null;
  for (const k of s.critters) {
    if (critterGone(k) || (awakeOnly && !k.awake)) continue;
    const d = dist(k.x, k.y, s.x, s.y);
    const e = d - CRITTERS[k.kind].r;
    if (e <= within && (!best || e < best.e)) best = { id: k.id, x: k.x, y: k.y, d, e };
  }
  const b = s.boss;
  if (b && b.alive && b.awake && !b.hidden) {
    const d = dist(b.x, b.y, s.x, s.y);
    const e = d - BOSSES[b.kind].r;
    if (e <= within && (!best || e < best.e)) best = { id: BOSS_TARGET, x: b.x, y: b.y, d, e };
  }
  return best;
}

/** Everything within r of the hero (critters standing, and the boss) gets `amount`; returns how many. */
function hitAround(c: Ctx, r: number, amount: number, slow: number): number {
  const { s } = c;
  let n = 0;
  for (const k of s.critters) {
    if (critterGone(k) || dist(k.x, k.y, s.x, s.y) > r + CRITTERS[k.kind].r) continue;
    if (slow > 0) k.slowUntil = s.step + slow;
    hurtCritter(c, k, amount);
    n++;
  }
  const b = s.boss;
  if (b && b.alive && b.awake && !b.hidden && dist(b.x, b.y, s.x, s.y) <= r + BOSSES[b.kind].r) {
    hurtBoss(c, amount);
    n++;
  }
  return n;
}

function useSkill(c: Ctx, k: 0 | 1): void {
  const { course, s } = c;
  if (s.step < s.cooldowns[k]) return;
  const skill = HEROES[s.hero].skills[k];
  const kind: SkillKind = skill.kind;
  const amount = Math.round(s.power * skill.power);
  let used = true;
  if (kind === 'spin') hitAround(c, skill.reach, amount, 0);
  else if (kind === 'nova') hitAround(c, skill.reach, amount, S(NOVA_SLOW.seconds));
  else if (kind === 'heal') {
    const add = Math.min(s.maxHp - s.hp, Math.round(s.maxHp * HEAL_SHARE));
    s.hp += add;
    c.emit({ kind: 'potion', x: s.x, y: s.y, amount: add, text: 'heal' });
  } else if (kind === 'bash') {
    const f = nearestFoe(s, skill.reach, false);
    if (!f) used = false;
    else {
      if (f.id !== BOSS_TARGET) s.critters[f.id].stunUntil = s.step + S(BASH_STUN_S);
      hitTarget(c, f.id, amount);
      s.target = f.id;
    }
  } else if (kind === 'dash') {
    const f = nearestFoe(s, 6, true);
    if (!f || f.d < 0.01) used = false;
    else {
      const ux = (f.x - s.x) / f.d;
      const uy = (f.y - s.y) / f.d;
      const go = Math.min(skill.reach, Math.max(0, f.d - 0.8));
      for (let m = 0.1; m <= go + 1e-9; m += 0.1) {
        const x = s.x + ux * 0.1;
        const y = s.y + uy * 0.1;
        if (!isWalkable(course, s, Math.round(x), Math.round(y))) break;
        s.x = x;
        s.y = y;
      }
      s.path = [];
      s.target = f.id;
      if (dist(f.x, f.y, s.x, s.y) <= 1.6) hitTarget(c, f.id, amount);
    }
  } else if (kind === 'blink') {
    const f = nearestFoe(s, 6, true);
    if (!f) used = false;
    else {
      let ux = 1;
      let uy = 0;
      if (f.d > 0.01) {
        ux = (s.x - f.x) / f.d;
        uy = (s.y - f.y) / f.d;
      }
      let gone = 0;
      for (let m = 0.1; m <= skill.reach + 1e-9; m += 0.1) {
        const x = s.x + ux * 0.1;
        const y = s.y + uy * 0.1;
        if (!isWalkable(course, s, Math.round(x), Math.round(y))) break;
        s.x = x;
        s.y = y;
        gone += 0.1;
      }
      if (gone < 0.5) used = false;
      s.path = [];
      s.target = null;
      s.intent = null;
    }
  }
  if (!used) return;
  s.cooldowns[k] = s.step + S(skill.cooldownS);
  c.emit({ kind: 'skill', x: s.x, y: s.y, id: k, text: kind });
}

function drinkPotion(c: Ctx): void {
  const { s } = c;
  if (s.potions <= 0 || s.hp >= s.maxHp) return;
  const add = Math.min(s.maxHp - s.hp, Math.round(s.maxHp * POTION_HEAL));
  s.hp += add;
  s.potions--;
  s.potionsUsed++;
  c.emit({ kind: 'potion', x: s.x, y: s.y, amount: add, text: 'drink' });
}

// ---- damage ----------------------------------------------------------------------------------------------------------------------

function hurtHero(c: Ctx, amount: number, x: number, y: number, source: string): void {
  const { course, s } = c;
  if (s.outcome !== 'playing' || s.step < s.safeUntil) return;
  const dmg = Math.max(1, Math.round(amount * course.damageScale));
  s.hp -= dmg;
  if (s.firstRun && s.hp < FIRST_RUN_FLOOR) s.hp = FIRST_RUN_FLOOR;
  s.flawless = false;
  s.safeUntil = s.step + S(HERO_SAFE_S);
  c.emit({ kind: 'hurt', x, y, amount: dmg, text: source });
  if (s.hp <= 0) {
    s.hp = 0;
    s.outcome = 'fainted';
    c.emit({ kind: 'faint', x: s.x, y: s.y });
  }
}

function hurtCritter(c: Ctx, k: CritterState, amount: number): void {
  const { s } = c;
  if (critterGone(k)) return;
  k.hp -= amount;
  k.hurtAt = s.step;
  if (!k.awake) wake(s, k);
  c.emit({ kind: 'hit', x: k.x, y: k.y, amount, id: k.id });
  if (k.hp > 0) return;
  if (k.kind === 'bones' && !k.revived) {
    k.hp = 0;
    k.revived = true;
    k.downUntil = s.step + S(BONES_DOWN_S);
    k.windupAt = 0;
    if (s.target === k.id) s.target = null;
    return;
  }
  k.alive = false;
  k.hp = 0;
  if (s.target === k.id) s.target = null;
  s.popped++;
  const gems = Math.round(k.gems * (1 + s.luck / 100));
  s.gems += gems;
  c.emit({ kind: 'pop', x: k.x, y: k.y, id: k.id, text: k.kind });
  c.emit({ kind: 'gem', x: k.x, y: k.y, amount: gems });
  if (s.popped % POTION_EVERY === 0 && s.potions < POTION_CAP) {
    s.potions++;
    c.emit({ kind: 'potion', x: k.x, y: k.y, amount: 1, text: 'found' });
  }
}

function bossLine(b: BossState, phase: number): number {
  return Math.round((b.maxHp * (b.phases - 1 - phase)) / b.phases);
}

function hurtBoss(c: Ctx, amount: number): void {
  const { s } = c;
  const b = s.boss;
  if (!b || !b.alive || b.hidden || s.pending) return;
  b.hurtAt = s.step;
  if (!b.awake) {
    b.awake = true;
    b.nextAt = s.step + S(1.2);
  }
  c.emit({ kind: 'hit', x: b.x, y: b.y, amount, id: BOSS_TARGET });
  if (b.phase < b.phases - 1 && b.hp - amount <= bossLine(b, b.phase)) {
    // The weak spot: stunned at the phase line, and a question.
    b.hp = bossLine(b, b.phase);
    b.tele = [];
    b.move = 'idle';
    b.stunUntil = s.step + MAX_RUN_STEPS;
    ask(c, 'boss', b.phase, b.x, b.y);
    return;
  }
  b.hp -= amount;
  if (b.hp <= 0) bossDown(c);
}

function bossDown(c: Ctx): void {
  const { course, s } = c;
  const b = s.boss!;
  b.hp = 0;
  b.alive = false;
  b.tele = [];
  b.move = 'idle';
  if (s.target === BOSS_TARGET) s.target = null;
  const gems = Math.round(BOSSES[b.kind].gems * floorTier(course.def).gems * (1 + s.luck / 100));
  s.gems += gems;
  s.stairsShown = true;
  c.emit({ kind: 'boss-down', x: b.x, y: b.y, text: BOSSES[b.kind].name });
  c.emit({ kind: 'gem', x: b.x, y: b.y, amount: gems });
}

// ---- questions --------------------------------------------------------------------------------------------------------------------

function ask(c: Ctx, kind: Pending['kind'], index: number, x: number, y: number): void {
  const { course, s } = c;
  const slot = kind === 'door' ? slotOf(course.slots, 'door', index, s.doorTries[index]) : slotOf(course.slots, kind, index);
  s.pending = { kind, slot, index, x, y };
  if (!s.maths) {
    c.ev.push(...resolveQuestion(course, s, true));
    return;
  }
  c.emit({ kind: 'question', x, y, id: slot, text: kind });
}

function openChest(c: Ctx, index: number): void {
  const { course, s } = c;
  const ch = course.chests[index];
  if (s.chestsOpen[index]) return;
  const bossChest = !!course.boss && index === course.chests.length - 1;
  if (bossChest && s.boss?.alive) {
    c.emit({ kind: 'chest', x: ch.tx, y: ch.ty, id: index, amount: 0, text: 'locked' });
    return;
  }
  s.chestsOpen[index] = true;
  c.emit({ kind: 'chest', x: ch.tx, y: ch.ty, id: index, text: 'open' });
  ask(c, 'chest', index, ch.tx, ch.ty);
}

/** Applies the answer to the question waiting in `s.pending`. */
export function resolveQuestion(course: Course, s: RunState, right: boolean): RunEvent[] {
  const p = s.pending;
  if (!p) return NONE();
  const ev: RunEvent[] = [];
  const c: Ctx = { course, s, ev, emit: (e) => ev.push(e) };
  s.pending = null;
  if (p.kind === 'chest') {
    s.chestRight[p.index] = right;
    if (right) {
      const item = rollLoot(s.seed, p.index, floorTier(course.def).lootN, !!course.boss && p.index === course.chests.length - 1);
      s.loot.push(item);
      c.emit({ kind: 'loot', x: p.x, y: p.y, id: p.index, text: item.name });
    } else {
      s.gems += CHEST_CONSOLATION;
      c.emit({ kind: 'gem', x: p.x, y: p.y, amount: CHEST_CONSOLATION });
    }
  } else if (p.kind === 'door') {
    if (!right) s.doorTries[p.index]++;
    if (right || s.doorTries[p.index] >= DOOR_TRIES) {
      s.doorsOpen[p.index] = true;
      c.emit({ kind: 'door', x: p.x, y: p.y, id: p.index, text: right ? 'open' : 'crack' });
    } else ask(c, 'door', p.index, p.x, p.y);
  } else {
    const b = s.boss!;
    b.phase++;
    c.emit({ kind: 'boss-phase', x: b.x, y: b.y, id: b.phase, text: right ? 'right' : 'wrong' });
    b.stunUntil = s.step + S(right ? BOSS_DAZE_S : BOSS_WRONG_DAZE_S);
    b.nextAt = b.stunUntil + S(0.6);
    if (right) {
      const hit = Math.round(b.maxHp * BOSS_STUN_HIT);
      c.emit({ kind: 'hit', x: b.x, y: b.y, amount: hit, id: BOSS_TARGET, text: 'weak spot' });
      b.hp -= hit;
      if (b.phase < b.phases - 1) b.hp = Math.max(b.hp, bossLine(b, b.phase) + 1);
      if (b.hp <= 0) bossDown(c);
    }
  }
  return ev;
}

// ---- critters (wyrdloom's tickEnemy, with wind-ups) -----------------------------------------------------------------------------

function critterAct(c: Ctx, k: CritterState): void {
  const { course, s } = c;
  if (!k.alive || s.outcome !== 'playing') return;
  const def = CRITTERS[k.kind];
  if (k.downUntil > 0) {
    if (s.step >= k.downUntil) {
      k.downUntil = 0;
      k.hp = Math.round(k.maxHp / 2);
      k.readyAt = s.step + S(0.8);
      c.emit({ kind: 'hit', x: k.x, y: k.y, id: k.id, amount: 0, text: 'up' });
    }
    return;
  }
  const d = dist(k.x, k.y, s.x, s.y);
  if (!k.awake) {
    if (d <= (k.sleepy ? 1.8 : def.wake) && lineClear(course, s, k.x, k.y, s.x, s.y, 0)) wake(s, k);
    else return;
  }
  if (k.stunUntil > s.step) {
    k.windupAt = 0;
    if (k.act === 1) k.act = 0;
    return;
  }
  k.facing = s.x >= k.x ? 1 : -1;
  const quiet = s.step < course.quietSteps;
  const speed = def.speed * course.speedScale * (k.slowUntil > s.step ? NOVA_SLOW.factor : 1);
  const slowWind = (sec: number) => S(sec / course.speedScale);

  // A hopper's jump: crouch (its landing spot shows), fly, land.
  if (k.kind === 'hopper' && k.act > 0) {
    if (k.act === 1 && s.step >= k.actAt) {
      k.act = 2;
      const steps = S(HOP.flight);
      k.actAt = s.step + steps;
      k.hvx = (k.ax - k.x) / steps;
      k.hvy = (k.ay - k.y) / steps;
    } else if (k.act === 2) {
      k.x += k.hvx;
      k.y += k.hvy;
      if (s.step >= k.actAt) {
        k.x = k.ax;
        k.y = k.ay;
        k.act = 0;
        k.hopAt = s.step + S(HOP.every);
        k.readyAt = s.step + S(0.6);
        if (dist(k.x, k.y, s.x, s.y) <= HOP.r) hurtHero(c, HOP.damage * (k.damage / def.damage), k.x, k.y, 'hopper');
      }
    }
    return;
  }

  // A wind-up lands now (only if the hero is still there).
  if (k.windupAt > 0) {
    if (s.step < k.windupAt) return;
    k.windupAt = 0;
    k.readyAt = s.step + S(def.cooldown);
    if (k.kind === 'archer') {
      const dd = Math.max(0.01, d);
      const v = PEBBLE.speed * course.speedScale;
      s.shots.push({ kind: 'pebble', x: k.x, y: k.y, vx: ((s.x - k.x) / dd) * v, vy: ((s.y - k.y) / dd) * v, until: s.step + S(PEBBLE.life / course.speedScale), damage: k.damage * (PEBBLE.damage / def.damage) });
      c.emit({ kind: 'shot', x: k.x, y: k.y, id: k.id });
    } else if (d <= def.reach + 0.35) {
      hurtHero(c, k.damage, k.x, k.y, k.kind);
      if (k.kind === 'wisp') s.slowUntil = s.step + S(2);
    }
    return;
  }

  const sees = d < 8 && lineClear(course, s, k.x, k.y, s.x, s.y, 0);
  if (k.kind === 'hopper' && !quiet && s.step >= k.hopAt && d >= HOP.min && d <= HOP.max && sees) {
    const spot = nearestWalkable(course, s, Math.round(s.x), Math.round(s.y));
    k.act = 1;
    k.actAt = s.step + slowWind(HOP.windup);
    k.ax = spot && spot.tx === Math.round(s.x) && spot.ty === Math.round(s.y) ? s.x : spot ? spot.tx : k.x;
    k.ay = spot && spot.tx === Math.round(s.x) && spot.ty === Math.round(s.y) ? s.y : spot ? spot.ty : k.y;
    return;
  }
  if (k.kind === 'archer') {
    if (!quiet && d <= def.reach && sees && s.step >= k.readyAt) {
      k.windupAt = s.step + slowWind(def.windup);
      return;
    }
    if (d < PEBBLE.keepAway && sees) {
      const dd = Math.max(0.01, d);
      move(c, k, -(s.x - k.x) / dd, -(s.y - k.y) / dd, speed * 0.8);
    } else if (d > def.reach - 0.5 || !sees) chase(c, k, d, sees, speed);
    return;
  }
  if (!quiet && d <= def.reach && s.step >= k.readyAt) {
    k.windupAt = s.step + slowWind(def.windup);
    return;
  }
  if (d > def.reach * 0.8) chase(c, k, d, sees, speed);
}

/** A critter wakes, and wakes its room-mates close by (not floor 1's sleepy ones). */
function wake(s: RunState, k: CritterState): void {
  k.awake = true;
  k.readyAt = Math.max(k.readyAt, s.step + S(0.5));
  for (const o of s.critters) {
    if (o.awake || !o.alive || o.sleepy || o.room !== k.room || dist(o.x, o.y, k.x, k.y) > WAKE_FRIENDS) continue;
    o.awake = true;
    o.readyAt = Math.max(o.readyAt, s.step + S(0.8));
  }
}

function move(c: Ctx, k: CritterState, ux: number, uy: number, speed: number): void {
  const { course, s } = c;
  const step = speed * DT;
  if (slide(course, s, k, ux * step, uy * step) && k.kind === 'imp' && s.step >= k.trailAt) {
    k.trailAt = s.step + S(TRAIL.every);
    s.trails.push({ x: k.x, y: k.y, until: s.step + S(TRAIL.life) });
    if (s.trails.length > TRAIL.max) s.trails.shift();
  }
}

function chase(c: Ctx, k: CritterState, d: number, sees: boolean, speed: number): void {
  const { course, s } = c;
  if (sees && d < 6) {
    k.path = [];
    move(c, k, (s.x - k.x) / Math.max(0.01, d), (s.y - k.y) / Math.max(0.01, d), speed);
    return;
  }
  if (s.step >= k.repathAt || k.path.length === 0) {
    k.repathAt = s.step + REPATH_STEPS + (k.id % 5);
    const p = findPath(gridOf(course, s), { tx: Math.round(k.x), ty: Math.round(k.y) }, { tx: Math.round(s.x), ty: Math.round(s.y) }, CRITTER_PATH_NODES);
    k.path = p ? p.slice(1) : [];
  }
  const next = k.path[0];
  if (!next) return;
  const nd = dist(next.tx, next.ty, k.x, k.y);
  if (nd < 0.1) {
    k.path.shift();
    return;
  }
  move(c, k, (next.tx - k.x) / nd, (next.ty - k.y) / nd, speed);
}

/** Awake critters don't stand inside each other. */
function separate(c: Ctx): void {
  const { course, s } = c;
  const live = s.critters.filter((k) => k.alive && k.awake && k.downUntil === 0 && k.act === 0);
  for (let i = 0; i < live.length; i++) {
    for (let j = i + 1; j < live.length; j++) {
      const a = live[i];
      const b = live[j];
      const d = dist(a.x, a.y, b.x, b.y);
      if (d >= 0.6) continue;
      const ux = d > 0.001 ? (a.x - b.x) / d : 1;
      const uy = d > 0.001 ? (a.y - b.y) / d : 0;
      const push = (0.6 - d) / 2;
      slide(course, s, a, ux * push, uy * push);
      slide(course, s, b, -ux * push, -uy * push);
    }
  }
}

function moveShots(c: Ctx): void {
  const { course, s } = c;
  const keep: Shot[] = [];
  for (const sh of s.shots) {
    sh.x += sh.vx * DT;
    sh.y += sh.vy * DT;
    if (s.step > sh.until || !isWalkable(course, s, Math.round(sh.x), Math.round(sh.y))) continue;
    const r = sh.kind === 'pebble' ? PEBBLE.r : SHARD.r;
    if (dist(sh.x, sh.y, s.x, s.y) <= r) {
      hurtHero(c, sh.damage, sh.x, sh.y, sh.kind);
      continue;
    }
    keep.push(sh);
  }
  s.shots = keep;
  if (s.trails.length) {
    s.trails = s.trails.filter((t) => t.until > s.step);
    for (const t of s.trails) {
      if (dist(t.x, t.y, s.x, s.y) <= TRAIL.r) {
        hurtHero(c, TRAIL.damage, t.x, t.y, 'fire');
        break;
      }
    }
  }
}

// ---- bosses ------------------------------------------------------------------------------------------------------------------

function bossAct(c: Ctx): void {
  const { course, s } = c;
  const b = s.boss;
  if (!b || !b.alive || !b.awake || s.pending || s.outcome !== 'playing') return;
  const def = BOSSES[b.kind];
  const room = course.map.rooms[course.map.rooms.length - 1];
  if (b.stunUntil > s.step) return;
  const t = s.step;

  // Rings that land now.
  if (b.tele.length) {
    const keep: Tele[] = [];
    for (const r of b.tele) {
      if (r.at > t) {
        keep.push(r);
        continue;
      }
      if (r.kind === 'burrow') {
        b.x = r.x;
        b.y = r.y;
        b.hidden = false;
      }
      if (r.kind === 'shards') {
        const v = SHARD.speed * course.speedScale;
        // Four shards (straight, then slanted, by turns), all eight in the last phase.
        const dirs = b.phase >= 2 ? DIR8 : DIR8.filter((_, i) => i % 2 === b.moveIx % 2);
        for (const [dx, dy] of dirs) s.shots.push({ kind: 'shard', x: b.x, y: b.y, vx: dx * v, vy: dy * v, until: t + S(SHARD.life / course.speedScale), damage: SHARD.damage * floorTier(course.def).bossDamage });
        c.emit({ kind: 'shot', x: b.x, y: b.y, id: BOSS_TARGET, text: 'shards' });
      } else if (dist(r.x, r.y, s.x, s.y) <= r.r + 0.2) hurtHero(c, r.damage, r.x, r.y, r.kind);
    }
    b.tele = keep;
    if (!keep.length) b.move = 'idle';
    if (keep.length || s.outcome !== 'playing') return;
  }

  // Walk toward the hero, staying in the room.
  const d = dist(b.x, b.y, s.x, s.y);
  b.facing = s.x >= b.x ? 1 : -1;
  if (!b.hidden && d > 1.6) {
    const v = def.speed * course.speedScale * DT;
    const nx = Math.max(room.x + 0.5, Math.min(room.x + room.w - 1.5, b.x + ((s.x - b.x) / d) * v));
    const ny = Math.max(room.y + 0.5, Math.min(room.y + room.h - 1.5, b.y + ((s.y - b.y) / d) * v));
    b.x = nx;
    b.y = ny;
  }
  if (t < b.nextAt) return;

  // The next move.
  const list = def.moves[Math.min(b.phase, def.moves.length - 1)];
  let move = list[b.moveIx % list.length];
  b.moveIx++;
  if (move === 'summon' && b.summons >= 2) move = list[b.moveIx++ % list.length];
  const tele = S(TELEGRAPH_S / course.speedScale);
  const gap = S(def.gap[Math.min(b.phase, def.gap.length - 1)]);
  const ring = (kind: BossMove, x: number, y: number, at: number) =>
    b.tele.push({ kind, x, y, r: def.radius[kind] ?? 1, from: t, at, damage: (def.damage[kind] ?? 0) * floorTier(course.def).bossDamage });
  const inRoom = (x: number, y: number) => ({
    x: Math.max(room.x + 0.5, Math.min(room.x + room.w - 1.5, x)), y: Math.max(room.y + 0.5, Math.min(room.y + room.h - 1.5, y)),
  });
  b.move = move;
  if (move === 'spore' || move === 'slam' || move === 'shards') ring(move, b.x, b.y, t + tele);
  else if (move === 'bonk' || move === 'bite') {
    const dd = Math.max(0.01, d);
    const reach = Math.min(1.1, dd);
    ring(move, b.x + ((s.x - b.x) / dd) * reach, b.y + ((s.y - b.y) / dd) * reach, t + tele);
  } else if (move === 'burrow') {
    b.hidden = true;
    if (s.target === BOSS_TARGET) s.target = null;
    const p = inRoom(s.x, s.y);
    ring(move, p.x, p.y, t + tele + S(0.4));
  } else if (move === 'rocks') {
    const n = b.phase >= 2 ? 5 : 3;
    for (let i = 0; i < n; i++) {
      const [dx, dy] = i === 0 ? [0, 0] : DIR8[(b.moveIx * 3 + i * 2) % 8];
      const p = inRoom(s.x + dx * 1.8, s.y + dy * 1.8);
      ring(move, p.x, p.y, t + tele + S(0.2) + i * 3);
    }
  } else if (move === 'summon') {
    b.summons++;
    for (const [dx, dy] of [DIR8[0], DIR8[4]]) {
      const spot = nearestWalkable(course, s, Math.round(b.x + dx * 1.5), Math.round(b.y + dy * 1.5));
      if (!spot) continue;
      const k = makeCritter(s.nextId++, 'slime', spot.tx, spot.ty, course.map.rooms.length - 1, floorTier(course.def), false, true);
      k.readyAt = t + S(1);
      s.critters.push(k);
      s.poppable++;
    }
    c.emit({ kind: 'skill', x: b.x, y: b.y, id: BOSS_TARGET, text: 'summon' });
    b.move = 'idle';
  }
  const lands = b.tele.reduce((m, r) => Math.max(m, r.at), t);
  b.nextAt = lands + gap;
}

// ---- results -------------------------------------------------------------------------------------------------------------------

/** Bronze for a clear, silver for popping 60% of the floor's critters, gold for 85% with half health left and not Gentle. */
export function medalFor(s: RunState, course: Course): Medal | null {
  if (s.outcome !== 'cleared') return null;
  const rate = popRate(s);
  if (rate >= GOLD_RATE && s.hp >= s.maxHp * GOLD_HEALTH && !course.gentle) return 'gold';
  if (rate >= SILVER_RATE) return 'silver';
  return 'bronze';
}

export interface Replay {
  /** The run ended (cleared or fainted) and every command was used. */
  valid: boolean;
  state: RunState;
  steps: number;
}

/** Plays the commands again with the server's answers (`rights` by slot; missing counts wrong). */
export function replayRun(course: Course, loadout: Loadout, cmds: ReadonlyArray<readonly [number, number]>, rights: ReadonlyArray<boolean | undefined>, opts: RunOptions): Replay {
  const s = newRun(course, loadout, opts);
  const ctx: StepContext = { events: false };
  let i = 0;
  while (s.outcome === 'playing') {
    let cmd = 0;
    if (i < cmds.length && cmds[i][0] === s.step) cmd = cmds[i++][1];
    else if (i < cmds.length && cmds[i][0] < s.step) break;
    stepRun(course, s, cmd, ctx);
    for (let guard = 0; s.pending && guard < 10; guard++) resolveQuestion(course, s, rights[s.pending.slot] === true);
  }
  return { valid: s.outcome !== 'playing' && i === cmds.length, state: s, steps: s.step };
}

/** A short text of the whole state, for determinism checks. */
export const stateKey = (s: RunState): string =>
  [
    s.step, s.outcome, s.x.toFixed(4), s.y.toFixed(4), s.hp, s.maxHp, s.gems, s.popped, s.poppable, s.potions, s.potionsUsed, s.flawless ? 1 : 0,
    s.critters.map((k) => `${k.alive ? 1 : 0}${k.awake ? 1 : 0}${k.hp}@${k.x.toFixed(3)},${k.y.toFixed(3)}`).join(';'),
    s.boss ? `${s.boss.hp}/${s.boss.phase}/${s.boss.x.toFixed(3)},${s.boss.y.toFixed(3)}/${s.boss.move}/${s.boss.tele.length}` : '-',
    s.chestsOpen.map((o) => (o ? 1 : 0)).join(''), s.doorsOpen.map((o) => (o ? 1 : 0)).join(''), s.doorTries.join(''),
    s.chestRight.map((r) => (r === null ? '-' : r ? 1 : 0)).join(''), s.loot.map((l) => l.id).join(','), s.shots.length, s.trails.length,
    s.revealed.map((r) => (r ? 1 : 0)).join(''),
  ].join('|');
