/**
 * Falcon Flight's rules (docs/plans/falcon/CONTRACT.md "Engine"). One step is 1/60 s. The input each step is one number
 * (`qx | qy << 8 | bomb << 16 | touching << 17`: the plane's target point ×8, the bomb button, and whether there is a
 * target at all); a flight is the list of masks, sent as changes (`encodeInputs`). The browser plays it live and the server
 * replays the same list (`replayFlight`) with its own crate marks, so both always agree. Pure: no Math.random, no Date, no
 * Math.sin; the same course, loadout, inputs and crate marks always give the same state.
 *
 * Exports (the screens, the bot and the server use these; keep them stable):
 *   newFlight(course, loadout, opts?) -> FlightState        opts = { firstFlight?, maths? }
 *   stepFlight(course, s, mask, ctx?) -> FlightEvent[]      one step; ctx = { crateRight?, firstFlight?, maths? }
 *   resolveCrate(course, s, right) -> FlightEvent[]         applies the pending crate's prize (or the consolation stars)
 *   replayFlight(course, loadout, masks, crateRight, opts?) -> Replay { valid, state, steps }
 *   medalFor(s, course) -> Medal | null, popRate(s), shieldFraction(s)
 *   encodeInputs(masks) -> string, decodeInputs(text) -> number[] | null, makeMask(x, y, bomb, touching), maskTarget(mask)
 *   stateKey(s)   a short text of the state (determinism checks)
 *   drawing helpers: scrollOf, groundY, gunLevel, bombsLeft, bossParts, bossBox, wingPositions, laserBeam, planeSafe,
 *                    bombFlash, partOpen, surfaceMode, foeOpen, beamX, craneBall
 *
 * The Far Islands (docs/plans/falcon-areas/PLAN.md): new robots (see config.ts EnemyKind), robots from below (they wait
 * BELOW_WARN steps under the bottom edge, `foe.wait`, then fly up), hazards in `state.hazards` (each shows its warning while
 * `warn` > 0 and only then acts), and boss moves (BossDef.move; BossState.move/moveT/hidden, the crane's ball in ex/ey).
 *
 * Coordinates: the field is FIELD_W × FIELD_H, y grows down. Foes, enemy shots and your bullets are in screen coordinates
 * (`x`, `y` = their middle). A ground thing (tank, boat, turret) is created when the scroll reaches its worldY and is then
 * moved down with the scroll, so its screen y is `scroll - worldY` (plus any rolling of its own); the painted ground is drawn
 * from `scrollOf(s)`. The scroll stops when a boss arrives.
 *
 * Crates: when a crate opens (its hp reaches 0) the step emits a `crate` event. If `ctx.crateRight[index]` is known (or maths
 * is off) the prize is applied that same step. If not, the crate is left pending in `state.pendingCrate` and
 * **stepFlight does nothing and returns [] until `resolveCrate` is called** (the browser pauses, asks the question, then
 * resolves). `replayFlight` resolves every crate right away from the server's marks (`crateRight[index] ?? true`).
 *
 * Modes (modes.ts): a Boss Rush course (`course.mode === 'rush'`) brings `course.rush`'s bosses one after another (`rushDown`
 * beaten so far, a supply crate dropped after each but the last); an Endless Skies course has a maths checkpoint every
 * `course.checkpointEvery` steps, which waits for its answer exactly like a crate (`pendingCrate.prize === 'gate'`, the same
 * slots in the same opening order) and is resolved the same way.
 *
 * Events (type, x, y, and): 'shot' (an enemy volley; kind = pattern, amount = shots), 'hit' (your bullet hit; kind = what),
 * 'pop' (kind), 'star' (amount), 'crate' (index, prize, right, pending), 'bomb', 'plane-hit' (amount = shield lost, kind =
 * 'shot' | 'ram'), 'boss-in' (kind, name), 'boss-part' (kind, name = part id), 'boss-phase' (amount = new phase), 'boss-down',
 * 'burst' (a mine or the Sand Drill coming up), 'launch' (a carrier's drone), 'flyoff', 'clear', 'limp', 'heal' (a fix-it drone
 * mended a robot), 'alarm' (a searchlight saw the plane), 'zap' (lightning strikes), 'surface' (a sub or burrower starts coming up).
 */
import {
  BELOW_WARN, BELOW_Y, BOMB_BIT, BOMB_CAP, BOMB_DAMAGE, BOMB_FLASH_STEPS, BOSSES, BOSS_ENTRY_SPEED, BOSS_GLIDE, BOSS_START_Y, BURROW,
  CARRIER, CRANE, CRATE_CONSOLATION, CRATE_SHIELD, DIRS, DT, ENEMIES, FIELD_H, FIELD_W, FIRST_FLIGHT_FLOOR, FIXER, FLYOFF_SPEED,
  FLYOFF_STEPS, GOLD_RATE, GOLD_SHIELD, GROUND_ENTRY_Y, GROUND_FIRE_Y, GUN_LEVEL_MAX, HAZARD_WARN, HAZARDS, HIT_SAFE_STEPS,
  HOMING_SPEED, HOMING_TURN, INPUT_SCALE, KITE, LEAVE_MARGIN, MAX_FLIGHT_STEPS, MAX_INPUT_TEXT, ENDLESS, RUSH, MAX_QX, MAX_QY, MINE_FUSE, OWL,
  PLANE_MARGIN_BOTTOM, PLANE_MARGIN_TOP, PLANE_MARGIN_X, PLANE_R, PLANE_SPEED, PLANE_START, PLAYER_SHOT_R, PLAYER_SHOT_SPEED,
  RAM_DAMAGE, RAM_POPS, ROT, SCROLL_SPEED, SHIELDBOT, SHOOTER, SHOT_DAMAGE, SHOT_R, SILVER_RATE, SPAWN_Y, STEPS_PER_SECOND, SURFACE, TOUCH_BIT,
  WING_INTERVAL, WING_OFFSET, ZIG_HALF, ZIG_VX, type BossDef, type BossKind, type EnemyKind, type HazardKind, type ShotPattern,
} from './config';
import { GUN_LEVELS, MAGNET, SPECIALS, TAIL_GUN, WING_DAMAGE, shieldMax, type Loadout } from './gear';
import type { Course, CourseSpawn, Prize } from './waves';

export type Medal = 'bronze' | 'silver' | 'gold';
/** What a crate holds, or 'gate': an Endless Skies maths checkpoint (it waits for its answer the same way). */
export type CratePrize = Prize | 'gate';
export type Outcome = 'flying' | 'cleared' | 'limped';

/** An enemy, a ground thing or a crate. */
export interface Foe {
  id: number;
  kind: EnemyKind;
  x: number;
  y: number;
  vx: number;
  vy: number;
  hp: number;
  maxHp: number;
  age: number;
  /** Steps until its next shot. */
  fire: number;
  /** Shooters and carriers: 0 flying in, 1 holding, 2 leaving. Zigzag: the way it is swinging (1 or −1). */
  mode: number;
  hold: number;
  launched: number;
  prize?: Prize;
  /** Steps since your bullet last hit it (for a hit flash); 99 = long ago. */
  hurt: number;
  /** A robot from below: steps it still waits under the bottom edge (its warning) before it flies up. */
  wait: number;
  /** A shield bot is near it: your shots bounce off. */
  shielded: boolean;
}

/** An enemy round shot. `life`: steps left for one that fades (a spark kite's crackle); `kind` is only for drawing. */
export interface Shot {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life?: number;
  kind?: 'spark' | 'snow';
}

/**
 * A hazard on the screen. `warn` counts down the warning (nothing happens while it is above 0); `n` counts the steps it has been
 * acting (and, for a cannon, `cd` the shots fired; for a searchlight, `cd` the rest after calling drones).
 */
export interface HazardState {
  id: number;
  kind: HazardKind;
  x: number;
  y: number;
  dir: 1 | -1;
  age: number;
  warn: number;
  n: number;
  cd: number;
  done: boolean;
}

/** Your bullet. `kind`: 'gun', 'spread', 'homing', 'wing', 'rocket' (Rocket pods: splash on robots) or 'tail' (Tail gun, flies down). */
export interface Bullet {
  x: number;
  y: number;
  vx: number;
  vy: number;
  dmg: number;
  kind: 'gun' | 'spread' | 'homing' | 'wing' | 'rocket' | 'tail';
}

/** A loose star dropped by a popped robot when the Star magnet is fitted (collected by flying over it, or pulled in by the magnet). */
export interface Drop {
  x: number;
  y: number;
}

export interface PartState {
  id: string;
  hp: number;
  maxHp: number;
  alive: boolean;
  /** Steps until its next shot, and how many it has fired (spins ring patterns). */
  fire: number;
  fired: number;
  /** Steps since a bullet hit it (99 = long ago). */
  hurt: number;
}
export interface BossState {
  kind: BossKind;
  x: number;
  y: number;
  age: number;
  /** In its hover place and fighting. */
  arrived: boolean;
  phase: number;
  parts: PartState[];
  beaten: boolean;
  /** Special moves: which step of the move (burrow: 0 fight, 1 sinking, 2 under, 3 coming up; owl: 0 fight, 1 hiding, 2 eyes, 3 swoop, 4 climb) and steps in it. */
  move: number;
  moveT: number;
  /** Under the sand or hidden in the dark: can't be hit, can't bump you, doesn't fire. */
  hidden: boolean;
  /** Where a burrowing boss comes up next / where the owl swoops; how many times it has burrowed; a swaying fraction (queen). */
  tx: number;
  k: number;
  sw: number;
  /** The crane's wrecking ball (middle and speed). */
  ex: number;
  ey: number;
  evx: number;
  evy: number;
}

export interface FlightState {
  /** Steps played. */
  step: number;
  outcome: Outcome;
  loadout: Loadout;
  firstFlight: boolean;
  maths: boolean;
  /** The scroll in units, and whether it is moving (it stops when a boss arrives). */
  scroll: number;
  scrolling: boolean;
  x: number;
  y: number;
  shield: number;
  maxShield: number;
  safeUntil: number;
  /** Stock bombs and crate bombs in hand; stockUsed counts the stock ones fired (the saved stock goes down by that). */
  bombs: number;
  crateBombs: number;
  stockUsed: number;
  bombsUsed: number;
  bombFlash: number;
  /** Crate power-ups: +1 gun level each (up to level 5). */
  gunBoost: number;
  foes: Foe[];
  shots: Shot[];
  bullets: Bullet[];
  boss: BossState | null;
  hazards: HazardState[];
  /** Loose stars (Star magnet only). */
  drops: Drop[];
  spawnIdx: number;
  groundIdx: number;
  hazardIdx: number;
  nextId: number;
  gunCd: number;
  specialCd: number;
  wingCd: number;
  tailCd: number;
  prevBomb: boolean;
  popped: number;
  poppable: number;
  starsGot: number;
  /** Times a shot or a ram cost shield. */
  hits: number;
  /** Crates opened so far, how each was answered (index order), and the crate waiting for its answer. */
  crates: boolean[];
  cratesOpened: number;
  pendingCrate: { index: number; prize: CratePrize } | null;
  /** Fly-off steps so far (0: not clearing). */
  flyoff: number;
  /** Boss Rush: bosses beaten, the step the next one arrives, and the step a beaten one leaves (0: none waiting to leave). */
  rushDown: number;
  rushNext: number;
  rushLeave: number;
  /** Endless Skies: checkpoints reached, and the bonus stars their right answers gave. */
  gates: number;
  bonusStars: number;
}

export interface FlightEvent {
  type:
    | 'shot' | 'hit' | 'pop' | 'star' | 'crate' | 'bomb' | 'plane-hit' | 'boss-in' | 'boss-part' | 'boss-phase' | 'boss-down'
    | 'burst' | 'launch' | 'flyoff' | 'clear' | 'limp' | 'heal' | 'alarm' | 'zap' | 'surface';
  x: number;
  y: number;
  kind?: string;
  name?: string;
  amount?: number;
  index?: number;
  prize?: CratePrize;
  right?: boolean;
  pending?: boolean;
}

export interface FlightContext {
  /** Each crate's answer by opening order: true, false, or undefined (not answered yet: the crate waits). */
  crateRight?: ReadonlyArray<boolean | undefined>;
  firstFlight?: boolean;
  maths?: boolean;
}

export interface FlightOptions {
  /** The pupil's very first flight: the shield never drops below 30. */
  firstFlight?: boolean;
  /** Maths off: every crate counts as right at once. */
  maths?: boolean;
}

// ---- input -----------------------------------------------------------------------------------------------------------------

/** One step's input from a target point (field units). `touching` false: no target, keep still. */
export function makeMask(x: number, y: number, bomb = false, touching = true): number {
  const qx = Math.max(0, Math.min(MAX_QX, Math.round(x * INPUT_SCALE)));
  const qy = Math.max(0, Math.min(MAX_QY, Math.round(y * INPUT_SCALE)));
  return qx | (qy << 8) | (bomb ? BOMB_BIT : 0) | (touching ? TOUCH_BIT : 0);
}
export const maskTarget = (mask: number): { x: number; y: number; bomb: boolean; touching: boolean } => ({
  x: (mask & 255) / INPUT_SCALE, y: ((mask >> 8) & 255) / INPUT_SCALE, bomb: (mask & BOMB_BIT) !== 0, touching: (mask & TOUCH_BIT) !== 0,
});

/** Inputs as changes: `step:mask` pairs in base 36, comma separated, ending `length:-`. */
export function encodeInputs(masks: readonly number[]): string {
  const out: string[] = [];
  let last = -1;
  masks.forEach((m, i) => {
    if (m !== last) out.push(`${i.toString(36)}:${m.toString(36)}`);
    last = m;
  });
  out.push(`${masks.length.toString(36)}:-`);
  return out.join(',');
}

const MASK_LIMIT = 1 << 18;

/** `maxSteps`: the longest flight allowed (a wave's 6 minutes; the server passes MODE_MAX_STEPS and the replay checks the rest). */
export function decodeInputs(text: string, maxSteps = MAX_FLIGHT_STEPS): number[] | null {
  if (typeof text !== 'string' || text.length > MAX_INPUT_TEXT || !/^([0-9a-z]{1,4}:[0-9a-z]{1,4},)*[0-9a-z]{1,4}:-$/.test(text)) return null;
  const pairs = text.split(',');
  const length = parseInt(pairs[pairs.length - 1].split(':')[0], 36);
  if (!(length <= maxSteps)) return null;
  const masks: number[] = new Array(length);
  let at = 0;
  let mask = 0;
  for (let p = 0; p < pairs.length - 1; p++) {
    const [stepText, maskText] = pairs[p].split(':');
    const step = parseInt(stepText, 36);
    const next = parseInt(maskText, 36);
    if (step < at || step >= length || (p === 0 && step !== 0) || next >= MASK_LIMIT || (next & 255) > MAX_QX || ((next >> 8) & 255) > MAX_QY) return null;
    for (; at < step; at++) masks[at] = mask;
    mask = next;
  }
  if (pairs.length === 1 && length > 0) return null;
  for (; at < length; at++) masks[at] = mask;
  return masks;
}

// ---- helpers ---------------------------------------------------------------------------------------------------------------

export const gunLevel = (s: FlightState): number => Math.min(GUN_LEVEL_MAX, s.loadout.guns + s.gunBoost);
export const bombsLeft = (s: FlightState): number => s.bombs;
export const scrollOf = (s: FlightState): number => s.scroll;
/** Screen y of a ground thing at world distance `worldY`. */
export const groundY = (s: FlightState, worldY: number): number => s.scroll - worldY;
export const planeSafe = (s: FlightState): boolean => s.step < s.safeUntil;
/** 1 → 0 over the bomb's white flash. */
export const bombFlash = (s: FlightState): number => s.bombFlash / BOMB_FLASH_STEPS;
export const popRate = (s: FlightState): number => (s.poppable > 0 ? s.popped / s.poppable : 1);
export const shieldFraction = (s: FlightState): number => Math.max(0, s.shield) / s.maxShield;

/** Wingmates' places. */
export function wingPositions(s: FlightState): Array<{ x: number; y: number }> {
  const out: Array<{ x: number; y: number }> = [];
  for (let i = 0; i < s.loadout.wingmates; i++) {
    const side = i === 0 ? -1 : 1;
    out.push({ x: Math.max(0.3, Math.min(FIELD_W - 0.3, s.x + side * WING_OFFSET)), y: s.y + 0.45 });
  }
  return out;
}

/** The Sun laser beam now (null: none fitted or the flight is over). */
export function laserBeam(s: FlightState): { x: number; y0: number; y1: number; w: number } | null {
  if (s.loadout.special !== 'laser' || s.loadout.specialLevel < 1 || s.outcome !== 'flying' || s.flyoff > 0) return null;
  const length = SPECIALS.laser.length[s.loadout.specialLevel - 1];
  return { x: s.x, y0: Math.max(0, s.y - 0.4 - length), y1: s.y - 0.4, w: SPECIALS.laser.width };
}

const triangle = (age: number, period: number): number => {
  const ph = (age % period) / period;
  return ph < 0.5 ? ph * 4 - 1 : 3 - ph * 4;
};

/** The boss's parts as they are now: middle, radius, hp, alive, and whether bullets can hurt it (its phase is on). */
export function bossParts(s: FlightState): Array<{ id: string; x: number; y: number; r: number; hp: number; maxHp: number; alive: boolean; exposed: boolean; hurt: number; phase: number }> {
  const b = s.boss;
  if (!b) return [];
  const def = BOSSES[b.kind];
  return def.parts.map((p, i) => ({
    id: p.id, x: b.x + p.dx, y: b.y + p.dy, r: p.r, hp: b.parts[i].hp, maxHp: p.hp, alive: b.parts[i].alive,
    exposed: partOpen(b, def, i), hurt: b.parts[i].hurt, phase: p.phase,
  }));
}

/** Can your shots hurt this boss part now (alive, its phase, not hidden, and for the octopus the arm that is up)? */
export function partOpen(b: BossState, def: BossDef, i: number): boolean {
  const p = def.parts[i];
  if (!b.parts[i].alive || p.phase !== b.phase || b.hidden) return false;
  if (def.move === 'arms') for (let j = 0; j < i; j++) if (def.parts[j].phase === b.phase && b.parts[j].alive) return false;
  return true;
}

/** A sub's or burrower's place in its cycle: 0 under, 1 coming up (the warning), 2 up (can be hit). Other robots: always 2. */
export function surfaceMode(f: { kind: EnemyKind; age: number }): 0 | 1 | 2 {
  if (f.kind !== 'sub' && f.kind !== 'burrower') return 2;
  const c = SURFACE[f.kind];
  const ph = f.age % (c.hidden + c.warn + c.up);
  return ph < c.hidden ? 0 : ph < c.hidden + c.warn ? 1 : 2;
}
/** Can your shots hurt this robot now? */
export const foeOpen = (f: Foe): boolean => f.wait === 0 && surfaceMode(f) === 2;

/** The searchlight beam's middle now. */
export function beamX(h: HazardState): number {
  const c = HAZARDS.searchlight;
  return h.x + c.sway * triangle(Math.max(0, h.n) + c.period / 4, c.period);
}

/** The crane's wrecking ball (null: no crane, or beaten), and whether it is resting (glowing before its next swing). */
export function craneBall(s: FlightState): { x: number; y: number; r: number; resting: boolean } | null {
  const b = s.boss;
  if (!b || b.kind !== 'crane' || b.beaten) return null;
  const ph = b.arrived ? b.age % (CRANE.rest + CRANE.swings * CRANE.period) : 0;
  return { x: b.ex, y: b.ey, r: CRANE.r, resting: ph < CRANE.rest };
}
export const bossBox = (s: FlightState): { x: number; y: number; w: number; h: number; name: string; phase: number; phases: number } | null =>
  s.boss ? { x: s.boss.x, y: s.boss.y, w: BOSSES[s.boss.kind].w, h: BOSSES[s.boss.kind].h, name: BOSSES[s.boss.kind].name, phase: s.boss.phase, phases: BOSSES[s.boss.kind].phases } : null;

// ---- starting a flight -----------------------------------------------------------------------------------------------------

export function newFlight(_course: Course, loadout: Loadout, opts: FlightOptions = {}): FlightState {
  const maxShield = shieldMax(loadout.shield);
  return {
    step: 0, outcome: 'flying', loadout: { ...loadout, magnet: loadout.magnet ?? 0, tail: loadout.tail ?? 0, paint: loadout.paint ?? null }, firstFlight: opts.firstFlight === true, maths: opts.maths !== false,
    scroll: 0, scrolling: true, x: PLANE_START.x, y: PLANE_START.y, shield: maxShield, maxShield, safeUntil: 0,
    bombs: loadout.bombs, crateBombs: 0, stockUsed: 0, bombsUsed: 0, bombFlash: 0, gunBoost: 0,
    foes: [], shots: [], bullets: [], boss: null, hazards: [], drops: [], spawnIdx: 0, groundIdx: 0, hazardIdx: 0, nextId: 1, gunCd: 1, specialCd: 20, wingCd: 10, tailCd: 8,
    prevBomb: false, popped: 0, poppable: 0, starsGot: 0, hits: 0, crates: [], cratesOpened: 0, pendingCrate: null, flyoff: 0,
    rushDown: 0, rushNext: _course.mode === 'rush' ? RUSH.first : 0, rushLeave: 0, gates: 0, bonusStars: 0,
  };
}

// ---- shooting --------------------------------------------------------------------------------------------------------------

/** A unit vector from (x, y) toward the plane (straight down if they are on the same spot). */
function aimAt(s: FlightState, x: number, y: number): [number, number] {
  const dx = s.x - x;
  const dy = s.y - y;
  const len = Math.sqrt(dx * dx + dy * dy);
  return len < 1e-6 ? [0, 1] : [dx / len, dy / len];
}
const rot = (v: [number, number], c: number, sn: number): [number, number] => [v[0] * c - v[1] * sn, v[0] * sn + v[1] * c];

function fireShots(course: Course, s: FlightState, ev: FlightEvent[], x: number, y: number, pattern: ShotPattern, speed: number, spin: number): void {
  const sp = speed * course.shotScale * (course.mode === 'endless' ? 1 + ENDLESS.faster * Math.min(9, Math.floor(s.step / (60 * STEPS_PER_SECOND))) : 1);
  const add = (dx: number, dy: number, ox = 0) => s.shots.push({ x: x + ox, y, vx: dx * sp, vy: dy * sp });
  const a = aimAt(s, x, y);
  let n = 1;
  if (pattern === 'aim') add(a[0], a[1]);
  else if (pattern === 'fan3' || pattern === 'fan5') {
    const left = rot(a, ROT.a18.c, ROT.a18.s);
    const right = rot(a, ROT.a18.c, -ROT.a18.s);
    add(a[0], a[1]);
    add(left[0], left[1]);
    add(right[0], right[1]);
    n = 3;
    if (pattern === 'fan5') {
      const l2 = rot(a, ROT.a36.c, ROT.a36.s);
      const r2 = rot(a, ROT.a36.c, -ROT.a36.s);
      add(l2[0], l2[1]);
      add(r2[0], r2[1]);
      n = 5;
    }
  } else if (pattern === 'ring8') {
    for (let k = 0; k < 8; k++) {
      const d = DIRS[(k * 8 + (spin % 2) * 4) % 64];
      add(d[0], d[1]);
    }
    n = 8;
  } else if (pattern === 'spray5') {
    for (const k of [-6, -3, 0, 3, 6]) {
      const d = DIRS[(k + 64) % 64];
      add(d[0], d[1]);
    }
    n = 5;
  } else if (pattern === 'spiral') {
    for (let k = 0; k < 3; k++) {
      const d = DIRS[(k * 21 + spin * 5) % 64];
      add(d[0], d[1]);
    }
    n = 3;
  } else {
    add(0, 1, -0.8);
    add(0, 1);
    add(0, 1, 0.8);
    n = 3;
  }
  ev.push({ type: 'shot', x, y, kind: pattern, amount: n });
}

// ---- damage ----------------------------------------------------------------------------------------------------------------

/** The plane takes damage (not while safe). Returns true when it did. */
function hurtPlane(course: Course, s: FlightState, ev: FlightEvent[], base: number, kind: string): boolean {
  if (s.step < s.safeUntil || s.flyoff > 0) return false;
  const dmg = Math.max(1, Math.round(base * course.damageScale));
  const floor = s.firstFlight ? Math.min(s.shield, FIRST_FLIGHT_FLOOR) : 0;
  const lost = s.shield - Math.max(floor, s.shield - dmg);
  s.shield -= lost;
  s.safeUntil = s.step + HIT_SAFE_STEPS;
  s.hits++;
  ev.push({ type: 'plane-hit', x: s.x, y: s.y, amount: lost, kind });
  if (s.shield <= 0) {
    s.shield = 0;
    s.outcome = 'limped';
    ev.push({ type: 'limp', x: s.x, y: s.y });
  }
  return true;
}

/** A foe falls: stars, the pop, a mine's ring. `ram` pops don't need your guns. */
function popFoe(course: Course, s: FlightState, ev: FlightEvent[], f: Foe): void {
  const def = ENEMIES[f.kind];
  s.popped++;
  s.starsGot += def.stars;
  ev.push({ type: 'pop', x: f.x, y: f.y, kind: f.kind });
  if (def.stars > 0) ev.push({ type: 'star', x: f.x, y: f.y, amount: def.stars });
  // Star magnet: a popped robot also drops a few loose stars (more from the big ones) that fall until picked up.
  if ((s.loadout.magnet ?? 0) > 0 && def.stars > 0) {
    const n = 1 + Math.floor(def.stars / MAGNET.per);
    for (let k = 0; k < n; k++) s.drops.push({ x: f.x + (k - (n - 1) / 2) * 0.35, y: f.y });
    if (s.drops.length > MAGNET.cap) s.drops.splice(0, s.drops.length - MAGNET.cap);
  }
  if (f.kind === 'mine') burstMine(course, s, ev, f);
}
function burstMine(course: Course, s: FlightState, ev: FlightEvent[], f: Foe): void {
  fireShots(course, s, ev, f.x, f.y, 'ring8', ENEMIES.mine.shotSpeed, 0);
  ev.push({ type: 'burst', x: f.x, y: f.y });
}

// ---- spawning ---------------------------------------------------------------------------------------------------------------

function makeFoe(s: FlightState, kind: EnemyKind, x: number, y: number): Foe {
  const def = ENEMIES[kind];
  return {
    id: s.nextId++, kind, x, y, vx: 0, vy: def.speed, hp: def.hp, maxHp: def.hp, age: 0, fire: Math.floor(def.fireEvery * 0.7),
    mode: kind === 'zig' || kind === 'kite' ? (x < FIELD_W / 2 ? 1 : -1) : 0, hold: 0, launched: 0, hurt: 99, wait: 0, shielded: false,
  };
}

function spawn(s: FlightState, sp: CourseSpawn): void {
  const f = makeFoe(s, sp.kind, sp.x, SPAWN_Y);
  f.vx = sp.vx;
  if (sp.kind === 'diver') {
    const dx = s.x - f.x;
    const dy = s.y - f.y;
    const len = Math.sqrt(dx * dx + dy * dy) || 1;
    f.vx = (dx / len) * ENEMIES.diver.speed;
    f.vy = (dy / len) * ENEMIES.diver.speed;
  }
  if (sp.kind === 'zig' || sp.kind === 'kite') f.vx = 0;
  if (sp.below) {
    // From below: it waits just under the bottom edge (a flashing warning), then flies up.
    f.y = BELOW_Y;
    f.vy = -ENEMIES[sp.kind].speed;
    f.wait = BELOW_WARN;
  }
  if (sp.prize) f.prize = sp.prize;
  if (sp.kind !== 'crate') s.poppable++;
  s.foes.push(f);
}

// ---- the step --------------------------------------------------------------------------------------------------------------

export function stepFlight(course: Course, s: FlightState, mask: number, ctx: FlightContext = {}): FlightEvent[] {
  if (s.outcome !== 'flying' || s.pendingCrate) return [];
  const ev: FlightEvent[] = [];
  s.step++;
  const t = s.step;
  const target = maskTarget(mask);

  // The plane flies toward its target (or climbs away when clearing).
  if (s.flyoff > 0) {
    s.y -= FLYOFF_SPEED * DT;
  } else if (target.touching) {
    const tx = Math.max(PLANE_MARGIN_X, Math.min(FIELD_W - PLANE_MARGIN_X, target.x));
    const ty = Math.max(PLANE_MARGIN_TOP, Math.min(FIELD_H - PLANE_MARGIN_BOTTOM, target.y));
    const dx = tx - s.x;
    const dy = ty - s.y;
    const len = Math.sqrt(dx * dx + dy * dy);
    const reach = PLANE_SPEED * DT;
    if (len <= reach) {
      s.x = tx;
      s.y = ty;
    } else {
      s.x += (dx / len) * reach;
      s.y += (dy / len) * reach;
    }
  }

  // Bomb: on the step the button turns on.
  if (target.bomb && !s.prevBomb && s.bombs > 0 && s.flyoff === 0) useBomb(s, ev);
  s.prevBomb = target.bomb;
  if (s.bombFlash > 0) s.bombFlash--;

  // The scroll, new arrivals, the boss.
  const scrollDy = s.scrolling ? SCROLL_SPEED * DT : 0;
  s.scroll += scrollDy;
  while (s.spawnIdx < course.spawns.length && course.spawns[s.spawnIdx].step <= t) spawn(s, course.spawns[s.spawnIdx++]);
  while (s.groundIdx < course.ground.length && s.scroll - course.ground[s.groundIdx].worldY >= GROUND_ENTRY_Y) {
    const g = course.ground[s.groundIdx++];
    const f = makeFoe(s, g.kind, g.x, s.scroll - g.worldY);
    f.vx = ENEMIES[g.kind].speed * (g.kind === 'turret' ? 0 : g.x < FIELD_W / 2 ? 1 : -1);
    f.vy = 0;
    s.poppable++;
    s.foes.push(f);
  }
  if (course.mode === 'rush') {
    if (!s.boss && s.rushDown < course.rush.length && t >= s.rushNext) bringBoss(s, ev, course.rush[s.rushDown]);
  } else if (course.bossStep !== null && !s.boss && t >= course.bossStep && course.def.boss) bringBoss(s, ev, course.def.boss.kind);

  while (s.hazardIdx < course.hazards.length && course.hazards[s.hazardIdx].step <= t) {
    const h = course.hazards[s.hazardIdx++];
    addHazard(s, h.kind, h.x, h.y, h.dir);
  }

  const quiet = t < course.quietSteps || s.flyoff > 0;
  updateFoes(course, s, ev, scrollDy, quiet);
  if (s.boss) updateBoss(course, s, ev, quiet);
  if (s.hazards.length > 0) updateHazards(course, s, ev, scrollDy, quiet);

  // Enemy shots move.
  let k = 0;
  for (let i = 0; i < s.shots.length; i++) {
    const sh = s.shots[i];
    sh.x += sh.vx * DT;
    sh.y += sh.vy * DT;
    if (sh.life !== undefined && --sh.life <= 0) continue;
    if (sh.x > -1 && sh.x < FIELD_W + 1 && sh.y > -1 && sh.y < FIELD_H + 1) s.shots[k++] = sh;
  }
  s.shots.length = k;

  if (s.flyoff === 0) playerFire(s);
  moveBullets(s);
  bulletHits(s, ev);
  if (s.flyoff === 0) laserTick(s, ev);
  finishFoes(course, s, ev, ctx);
  if (s.boss) checkBoss(s, ev);
  if (s.flyoff === 0) planeHits(course, s, ev);
  if (s.drops.length > 0) updateDrops(s, ev);
  tidy(s);
  if (course.mode === 'rush') rushTick(course, s, t);
  if (course.checkpointEvery > 0) checkpoint(course, s, ev, ctx, t);

  // Clear or limp.
  if (s.outcome === 'flying') {
    if (s.flyoff > 0) {
      s.flyoff++;
      if (s.flyoff > FLYOFF_STEPS) {
        s.outcome = 'cleared';
        ev.push({ type: 'clear', x: s.x, y: s.y });
      }
    } else if (course.mode === 'rush' ? s.rushDown >= course.rush.length : course.bossStep === null ? t >= course.lengthSteps : s.boss !== null && s.boss.beaten) {
      s.flyoff = 1;
      s.shots.length = 0;
      ev.push({ type: 'flyoff', x: s.x, y: s.y });
    } else if (t >= course.maxSteps) {
      s.outcome = 'limped';
      ev.push({ type: 'limp', x: s.x, y: s.y });
    }
  }
  return ev;
}

function bringBoss(s: FlightState, ev: FlightEvent[], kind: BossKind): void {
  const def = BOSSES[kind];
  s.boss = {
    kind, x: FIELD_W / 2, y: BOSS_START_Y, age: 0, arrived: false, phase: 1, beaten: false,
    parts: def.parts.map((p) => ({ id: p.id, hp: p.hp, maxHp: p.hp, alive: true, fire: p.offset, fired: 0, hurt: 99 })),
    move: 0, moveT: 0, hidden: false, tx: FIELD_W / 2, k: 0, sw: 0.25, ex: FIELD_W / 2, ey: BOSS_START_Y + CRANE.drop + CRANE.length, evx: 0, evy: 0,
  };
  s.scrolling = false;
  ev.push({ type: 'boss-in', x: FIELD_W / 2, y: 0, kind, name: def.name });
}

/**
 * Boss Rush: a beaten boss counts at once, stays RUSH.leave steps (its fall), then goes; the supply crate drops (when the run has
 * crate questions) and the next boss comes RUSH.gap steps later. The last one beaten starts the fly-off (stepFlight).
 */
function rushTick(course: Course, s: FlightState, t: number): void {
  const b = s.boss;
  if (!b || !b.beaten) return;
  if (s.rushLeave === 0) {
    s.rushDown++;
    s.rushLeave = t + RUSH.leave;
    return;
  }
  if (t < s.rushLeave || s.rushDown >= course.rush.length) return;
  s.boss = null;
  s.rushLeave = 0;
  s.scrolling = true;
  s.rushNext = t + RUSH.gap;
  if (course.crateCount > 0 && s.rushDown <= course.crateCount) {
    const f = makeFoe(s, 'crate', RUSH.crateX, SPAWN_Y);
    f.prize = RUSH.prizes[(s.rushDown - 1) % RUSH.prizes.length];
    s.foes.push(f);
  }
}

/**
 * Endless Skies: every `checkpointEvery` steps a maths checkpoint waits for its answer exactly like a crate (the same slots, in
 * the same opening order). The enemy shots are cleared and the plane is safe for a moment, so the pause never costs shield.
 */
function checkpoint(course: Course, s: FlightState, ev: FlightEvent[], ctx: FlightContext, t: number): void {
  if (s.outcome !== 'flying' || s.flyoff > 0 || s.pendingCrate || t >= course.lengthSteps || s.gates >= Math.floor(t / course.checkpointEvery)) return;
  s.gates++;
  s.shots.length = 0;
  s.safeUntil = Math.max(s.safeUntil, t + ENDLESS.safe);
  const index = s.cratesOpened++;
  s.pendingCrate = { index, prize: 'gate' };
  const known = (ctx.maths ?? s.maths) ? ctx.crateRight?.[index] : true;
  if (known === undefined) ev.push({ type: 'crate', x: s.x, y: s.y - 2, index, prize: 'gate', pending: true });
  else ev.push(...resolveCrate(course, s, known));
}

function useBomb(s: FlightState, ev: FlightEvent[]): void {
  if (s.crateBombs > 0) s.crateBombs--;
  else s.stockUsed++;
  s.bombs--;
  s.bombsUsed++;
  s.bombFlash = BOMB_FLASH_STEPS;
  s.shots.length = 0;
  for (const f of s.foes) if (f.y > -0.5 && f.y < FIELD_H && foeOpen(f) && !f.shielded) hitFoe(f, BOMB_DAMAGE);
  const b = s.boss;
  if (b && b.arrived) {
    const def = BOSSES[b.kind];
    def.parts.forEach((_p, i) => {
      if (partOpen(b, def, i)) hurtPart(b, i, BOMB_DAMAGE);
    });
  }
  ev.push({ type: 'bomb', x: s.x, y: s.y });
}

function hitFoe(f: Foe, dmg: number): void {
  f.hp -= dmg;
  f.hurt = 0;
}
function hurtPart(b: BossState, i: number, dmg: number): void {
  b.parts[i].hp -= dmg;
  b.parts[i].hurt = 0;
}

const HOVER: Partial<Record<EnemyKind, { stopY: number; hold: number }>> = { shooter: SHOOTER, carrier: CARRIER, fixer: FIXER, shieldbot: SHIELDBOT };

function updateFoes(course: Course, s: FlightState, ev: FlightEvent[], scrollDy: number, quiet: boolean): void {
  let menders = false;
  let shielders = false;
  for (let i = 0; i < s.foes.length; i++) {
    const f = s.foes[i];
    const def = ENEMIES[f.kind];
    f.age++;
    if (f.hurt < 99) f.hurt++;
    if (f.wait > 0) {
      // A robot from below shows its warning under the bottom edge before it flies up.
      f.wait--;
      continue;
    }
    if (f.kind === 'fixer' && f.hp > 0) menders = true;
    if (f.kind === 'shieldbot' && f.hp > 0) shielders = true;
    const hover = HOVER[f.kind];
    switch (f.kind) {
      case 'zig':
      case 'kite': {
        const half = f.kind === 'zig' ? ZIG_HALF : KITE.half;
        if ((f.age % half) === 0 || f.x < 0.6 || f.x > FIELD_W - 0.6) f.mode = f.x < 0.6 ? 1 : f.x > FIELD_W - 0.6 ? -1 : -f.mode;
        f.vx = f.mode * (f.kind === 'zig' ? ZIG_VX : KITE.vx);
        f.x += f.vx * DT;
        f.y += f.vy * DT;
        // A spark kite's crackle trail: sparks that hang in the air for a moment and hurt.
        if (f.kind === 'kite' && !quiet && f.hp > 0 && f.age % KITE.every === 0 && f.y > 0.2 && f.y < FIELD_H - 0.2) {
          s.shots.push({ x: f.x, y: f.y, vx: 0, vy: KITE.drift, life: KITE.life, kind: 'spark' });
        }
        break;
      }
      case 'shooter':
      case 'carrier':
      case 'fixer':
      case 'shieldbot': {
        const h = hover!;
        if (f.mode === 0) {
          f.y += def.speed * DT;
          if (f.y >= h.stopY) {
            f.mode = 1;
            f.hold = h.hold;
          }
        } else if (f.mode === 1) {
          if (--f.hold <= 0) f.mode = 2;
          if (f.kind === 'carrier' && f.launched < CARRIER.launches && f.age % CARRIER.every === 0) {
            const d = makeFoe(s, 'drone', f.x, f.y + 0.8);
            s.poppable++;
            s.foes.push(d);
            f.launched++;
            ev.push({ type: 'launch', x: f.x, y: f.y });
          }
        } else f.y += def.speed * DT;
        f.x += f.vx * DT;
        break;
      }
      case 'tank':
      case 'boat':
      case 'skater':
        f.y += scrollDy;
        f.x += f.vx * DT;
        if (f.x < 1 || f.x > FIELD_W - 1) f.vx = -f.vx;
        break;
      case 'turret':
        f.y += scrollDy;
        break;
      case 'sub':
      case 'burrower': {
        f.y += scrollDy;
        const c = SURFACE[f.kind];
        const ph = f.age % (c.hidden + c.warn + c.up);
        if (ph === c.hidden) ev.push({ type: 'surface', x: f.x, y: f.y, kind: f.kind });
        if (ph === c.hidden + c.warn + c.fireAt && !quiet && f.hp > 0 && f.y > GROUND_FIRE_Y.min && f.y < GROUND_FIRE_Y.max) {
          fireShots(course, s, ev, f.x, f.y, def.pattern!, def.shotSpeed, f.id);
        }
        break;
      }
      case 'mine':
        f.x += f.vx * DT;
        f.y += def.speed * DT;
        if (f.age >= MINE_FUSE && f.y > 0.3 && f.y < FIELD_H) {
          burstMine(course, s, ev, f);
          f.hp = -1000;
        }
        break;
      default:
        // drone, diver, lantern, crate: a straight line at their velocity.
        f.x += f.vx * DT;
        f.y += f.vy * DT;
    }
    // Firing.
    if (def.fireEvery > 0 && def.pattern && f.hp > 0) {
      const canFire = (f.kind === 'shooter' ? f.mode === 1 : !def.ground || (f.y > GROUND_FIRE_Y.min && f.y < GROUND_FIRE_Y.max));
      if (quiet) f.fire = Math.max(f.fire, 30);
      else if (canFire && --f.fire <= 0) {
        fireShots(course, s, ev, f.x, f.y, def.pattern, def.shotSpeed, 0);
        f.fire = def.fireEvery;
      }
    }
  }
  if (menders) mend(s, ev);
  if (shielders || s.foes.some((f) => f.shielded)) shieldFoes(s);
}

/** Fix-it drones mend every hurt robot near them (not crates, not each other). */
function mend(s: FlightState, ev: FlightEvent[]): void {
  const r2 = FIXER.r * FIXER.r;
  for (const m of s.foes) {
    if (m.kind !== 'fixer' || m.hp <= 0 || m.wait > 0 || m.age % FIXER.every !== 0 || m.y < 0) continue;
    for (const f of s.foes) {
      if (f.kind === 'fixer' || f.kind === 'crate' || f.hp <= 0 || f.hp >= f.maxHp) continue;
      const dx = f.x - m.x;
      const dy = f.y - m.y;
      if (dx * dx + dy * dy < r2) {
        f.hp = Math.min(f.maxHp, f.hp + FIXER.heal);
        ev.push({ type: 'heal', x: f.x, y: f.y, kind: f.kind });
      }
    }
  }
}

/** Every robot near a shield bot (not crates, not shield bots) is shielded this step. */
function shieldFoes(s: FlightState): void {
  const r2 = SHIELDBOT.r * SHIELDBOT.r;
  for (const f of s.foes) {
    f.shielded = false;
    if (f.kind === 'shieldbot' || f.kind === 'crate' || f.hp <= 0) continue;
    for (const g of s.foes) {
      if (g.kind !== 'shieldbot' || g.hp <= 0 || g.wait > 0) continue;
      const dx = f.x - g.x;
      const dy = f.y - g.y;
      if (dx * dx + dy * dy < r2) {
        f.shielded = true;
        break;
      }
    }
  }
}

// ---- hazards ---------------------------------------------------------------------------------------------------------------

function addHazard(s: FlightState, kind: HazardKind, x: number, y: number, dir: 1 | -1): void {
  s.hazards.push({ id: s.nextId++, kind, x, y, dir, age: 0, warn: HAZARD_WARN, n: 0, cd: 0, done: false });
}

const clampPlane = (s: FlightState): void => {
  s.x = Math.max(PLANE_MARGIN_X, Math.min(FIELD_W - PLANE_MARGIN_X, s.x));
  s.y = Math.max(PLANE_MARGIN_TOP, Math.min(FIELD_H - PLANE_MARGIN_BOTTOM, s.y));
};

/** Every hazard warns for HAZARD_WARN steps, then acts. Pushes and pulls move the plane a little; it can always fly out. */
function updateHazards(course: Course, s: FlightState, ev: FlightEvent[], scrollDy: number, quiet: boolean): void {
  const flying = s.flyoff === 0;
  for (const h of s.hazards) {
    h.age++;
    if (h.kind === 'whirlpool') h.y += scrollDy;
    if (h.warn > 0) {
      h.warn--;
      continue;
    }
    h.n++;
    switch (h.kind) {
      case 'whirlpool': {
        const c = HAZARDS.whirlpool;
        if (h.n >= c.life || h.y > FIELD_H + 2.5) h.done = true;
        const dx = h.x - s.x;
        const dy = h.y - s.y;
        const d = Math.sqrt(dx * dx + dy * dy);
        if (flying && d < c.r && d > 0.05) {
          const k = c.pull * (1 - (d / c.r) * 0.5) * DT;
          s.x += (dx / d) * k;
          s.y += (dy / d) * k;
        }
        break;
      }
      case 'lightning': {
        const c = HAZARDS.lightning;
        if (h.n === 1) ev.push({ type: 'zap', x: h.x, y: FIELD_H / 2 });
        if (flying && Math.abs(s.x - h.x) < c.half + PLANE_R) hurtPlane(course, s, ev, c.damage, 'zap');
        if (h.n >= c.strike) h.done = true;
        break;
      }
      case 'wind': {
        const c = HAZARDS.wind;
        if (flying && Math.abs(s.y - h.y) < c.half) s.x += h.dir * c.push * DT;
        if (h.n >= c.life) h.done = true;
        break;
      }
      case 'devil': {
        const c = HAZARDS.devil;
        h.x += h.dir * c.speed * DT;
        h.y += c.drift * DT;
        const dx = s.x - h.x;
        const dy = s.y - h.y;
        const d = Math.sqrt(dx * dx + dy * dy);
        if (flying && d < c.reach) {
          const k = c.push * DT;
          if (d > 0.05) {
            s.x += (dx / d) * k;
            s.y += (dy / d) * k;
          } else s.x += h.dir * k;
        }
        if (h.x < -1.5 || h.x > FIELD_W + 1.5 || h.y > FIELD_H + 1.5) h.done = true;
        break;
      }
      case 'sparks': {
        const c = HAZARDS.sparks;
        // Two rows of sparks rise from the chimney, half a second apart.
        if ((h.n === 1 || h.n === 30) && !quiet) {
          const sp = c.speed * course.shotScale;
          for (let k = 0; k < c.count; k++) s.shots.push({ x: h.x + (k - (c.count - 1) / 2) * c.gap, y: FIELD_H + 0.3, vx: 0, vy: -sp, kind: 'spark' });
          ev.push({ type: 'shot', x: h.x, y: FIELD_H, kind: 'sparks', amount: c.count });
        }
        if (h.n >= 30) h.done = true;
        break;
      }
      case 'searchlight': {
        const c = HAZARDS.searchlight;
        if (h.cd > 0) h.cd--;
        else if (flying && Math.abs(s.x - beamX(h)) < c.half + PLANE_R) {
          // Seen! A few more drones come.
          for (let k = 0; k < c.drones; k++) {
            const f = makeFoe(s, 'drone', Math.max(0.9, Math.min(FIELD_W - 0.9, s.x + (k - (c.drones - 1) / 2) * 1.5)), SPAWN_Y - k * 0.6);
            s.poppable++;
            s.foes.push(f);
          }
          h.cd = c.cooldown;
          ev.push({ type: 'alarm', x: beamX(h), y: 1 });
        }
        if (h.n >= c.life) h.done = true;
        break;
      }
      case 'cannon': {
        const c = HAZARDS.cannon;
        if ((h.n - 1) % c.every === 0 && h.cd < c.shots) {
          h.cd++;
          if (!quiet) {
            const sp = c.speed * course.shotScale;
            s.shots.push({ x: h.dir > 0 ? -0.4 : FIELD_W + 0.4, y: h.y, vx: h.dir * sp, vy: 0 });
            if (h.cd === 1) ev.push({ type: 'shot', x: h.dir > 0 ? 0 : FIELD_W, y: h.y, kind: 'cannon', amount: c.shots });
          }
        }
        if (h.cd >= c.shots) h.done = true;
        break;
      }
    }
  }
  if (flying) clampPlane(s);
  let k = 0;
  for (const h of s.hazards) if (!h.done) s.hazards[k++] = h;
  s.hazards.length = k;
}

// ---- the boss ------------------------------------------------------------------------------------------------------------

/** Moves a boss with a special move toward `x` at most BOSS_GLIDE units/s. */
const glide = (b: BossState, x: number): void => {
  const step = BOSS_GLIDE * DT;
  b.x += Math.max(-step, Math.min(step, x - b.x));
};
const triFrac = (f: number): number => {
  const ph = f - Math.floor(f);
  return ph < 0.5 ? ph * 4 - 1 : 3 - ph * 4;
};

function updateBoss(course: Course, s: FlightState, ev: FlightEvent[], quiet: boolean): void {
  const b = s.boss!;
  const def = BOSSES[b.kind];
  b.age++;
  for (const p of b.parts) if (p.hurt < 99) p.hurt++;
  if (!b.arrived) {
    b.y += BOSS_ENTRY_SPEED * DT;
    if (b.y >= def.y) {
      b.y = def.y;
      b.arrived = true;
      b.age = 0;
    }
    if (def.move === 'crane') swingBall(b, 0);
    return;
  }
  let fights = true;
  switch (def.move) {
    case 'burrow':
      fights = burrow(course, s, ev, b, def);
      break;
    case 'owl':
      fights = owl(s, b, def);
      break;
    case 'queen': {
      const ps = def.phaseSway![b.phase - 1];
      b.sw += 1 / ps.period;
      glide(b, FIELD_W / 2 + ps.sway * triFrac(b.sw));
      break;
    }
    case undefined:
      b.x = FIELD_W / 2 + def.sway * triangle(b.age, def.period);
      break;
    default:
      b.x = FIELD_W / 2 + def.sway * triangle(b.age, def.period);
  }
  if (def.move === 'crane') swingBall(b, b.age);
  if (b.beaten) return;
  if (!quiet && fights && (def.move === 'lightning' || def.move === 'spray') && ++b.moveT >= def.moveEvery!) {
    b.moveT = 0;
    if (def.move === 'lightning') addHazard(s, 'lightning', Math.max(0.6, Math.min(FIELD_W - 0.6, s.x)), 0, 1);
    else {
      fireShots(course, s, ev, b.x, b.y + def.h * 0.45, 'spray5', 2.4, 0);
      for (let i = s.shots.length - 5; i < s.shots.length; i++) s.shots[i].kind = 'snow';
    }
  }
  if (!fights || quiet) return;
  def.parts.forEach((p, i) => {
    const ps = b.parts[i];
    if (!p.pattern || p.every === 0 || !partOpen(b, def, i)) return;
    if (--ps.fire <= 0) {
      fireShots(course, s, ev, b.x + p.dx, b.y + p.dy + p.r * 0.6, p.pattern, p.shotSpeed, ps.fired++);
      ps.fire = p.every;
    }
  });
}

/** The crane's wrecking ball: hangs still (glowing) for CRANE.rest steps, then swings CRANE.swings times. */
function swingBall(b: BossState, age: number): void {
  const ph = age % (CRANE.rest + CRANE.swings * CRANE.period);
  const a = ph < CRANE.rest ? 0 : CRANE.amp * triFrac((ph - CRANE.rest) / CRANE.period + 0.25);
  const i = Math.floor(a);
  const fr = a - i;
  const d0 = DIRS[(i + 64) % 64];
  const d1 = DIRS[(i + 65) % 64];
  let dx = d0[0] + (d1[0] - d0[0]) * fr;
  let dy = d0[1] + (d1[1] - d0[1]) * fr;
  const len = Math.sqrt(dx * dx + dy * dy) || 1;
  dx /= len;
  dy /= len;
  const x = b.x + dx * CRANE.length;
  const y = b.y + CRANE.drop + dy * CRANE.length;
  b.evx = (x - b.ex) / DT;
  b.evy = (y - b.ey) / DT;
  b.ex = x;
  b.ey = y;
}

/** Sand Drill: fights, sinks, waits under, shows where it will come up, then bursts up there with a ring of shots. */
function burrow(course: Course, s: FlightState, ev: FlightEvent[], b: BossState, def: BossDef): boolean {
  b.moveT++;
  if (b.move === 0) {
    glide(b, b.tx + def.sway * triangle(b.age, def.period));
    if (b.moveT >= def.moveEvery! && !b.beaten) {
      b.move = 1;
      b.moveT = 0;
      b.hidden = true;
    }
    return true;
  }
  if (b.move === 1 && b.moveT >= BURROW.sink) {
    b.move = 2;
    b.moveT = 0;
  } else if (b.move === 2 && b.moveT >= BURROW.under) {
    b.move = 3;
    b.moveT = 0;
    b.tx = BURROW.xs[b.k++ % BURROW.xs.length];
    b.x = b.tx;
  } else if (b.move === 3 && b.moveT >= BURROW.rise) {
    b.move = 0;
    b.moveT = 0;
    b.hidden = false;
    b.age = 0;
    b.x = b.tx - def.sway;
    if (!b.beaten && s.flyoff === 0) {
      fireShots(course, s, ev, b.x, b.y, 'ring8', 2.2, b.k);
      ev.push({ type: 'burst', x: b.x, y: b.y });
    }
  }
  return false;
}

/** Owl-bot: fights, hides, shows its eyes over where the plane was, swoops down there and climbs back. */
function owl(s: FlightState, b: BossState, def: BossDef): boolean {
  b.moveT++;
  switch (b.move) {
    case 0:
      glide(b, FIELD_W / 2 + def.sway * triangle(b.age, def.period));
      if (b.moveT >= def.moveEvery! && !b.beaten) {
        b.move = 1;
        b.moveT = 0;
        b.hidden = true;
      }
      return true;
    case 1:
      if (b.moveT >= OWL.hide) {
        b.move = 2;
        b.moveT = 0;
        b.tx = Math.max(OWL.minX, Math.min(OWL.maxX, s.x));
        b.x = b.tx;
      }
      return false;
    case 2:
      if (b.moveT >= OWL.eyes) {
        b.move = 3;
        b.moveT = 0;
        b.hidden = false;
      }
      return false;
    case 3:
      b.y += OWL.swoop * DT;
      if (b.y >= OWL.low) {
        b.y = OWL.low;
        b.move = 4;
        b.moveT = 0;
      }
      return false;
    default:
      b.y -= OWL.climb * DT;
      if (b.y <= def.y) {
        b.y = def.y;
        b.move = 0;
        b.moveT = 0;
      }
      return false;
  }
}

// ---- your guns -------------------------------------------------------------------------------------------------------------

function playerFire(s: FlightState): void {
  const lvl = gunLevel(s);
  if (--s.gunCd <= 0) {
    const g = GUN_LEVELS[lvl];
    for (const ox of g.barrels) s.bullets.push({ x: s.x + ox, y: s.y - 0.5, vx: 0, vy: -PLAYER_SHOT_SPEED, dmg: g.damage, kind: 'gun' });
    s.gunCd = g.interval;
  }
  const sp = s.loadout.special;
  const L = s.loadout.specialLevel;
  if (sp && L > 0 && sp !== 'laser' && --s.specialCd <= 0) {
    if (sp === 'rockets') {
      // A volley of strong rockets, fanned out a little, flying straight up.
      const n = SPECIALS.rockets.count[L - 1];
      for (let k = 0; k < n; k++) {
        const ox = (k - (n - 1) / 2) * SPECIALS.rockets.fan;
        s.bullets.push({ x: s.x + ox * 0.5, y: s.y - 0.5, vx: ox * 1.2, vy: -SPECIALS.rockets.speed, dmg: SPECIALS.rockets.damage, kind: 'rocket' });
      }
      s.specialCd = SPECIALS.rockets.interval;
    } else if (sp === 'spread') {
      const n = SPECIALS.spread.shots[L - 1];
      const half = (n - 1) / 2;
      for (let k = -half; k <= half; k++) {
        const d = DIRS[32 + k * SPECIALS.spread.step];
        s.bullets.push({ x: s.x, y: s.y - 0.5, vx: d[0] * PLAYER_SHOT_SPEED, vy: d[1] * PLAYER_SHOT_SPEED, dmg: SPECIALS.spread.damage, kind: 'spread' });
      }
      s.specialCd = SPECIALS.spread.interval;
    } else {
      const n = SPECIALS.homing.sparks[L - 1];
      for (let k = 0; k < n; k++) {
        const ox = (k - (n - 1) / 2) * 0.45;
        s.bullets.push({ x: s.x + ox, y: s.y - 0.4, vx: ox * 3, vy: -HOMING_SPEED, dmg: SPECIALS.homing.damage, kind: 'homing' });
      }
      s.specialCd = SPECIALS.homing.interval;
    }
  }
  const tail = s.loadout.tail ?? 0;
  if (tail > 0 && --s.tailCd <= 0) {
    const g = TAIL_GUN[tail];
    for (const ox of g.barrels) s.bullets.push({ x: s.x + ox, y: s.y + 0.5, vx: 0, vy: PLAYER_SHOT_SPEED, dmg: g.damage, kind: 'tail' });
    s.tailCd = g.interval;
  }
  if (s.loadout.wingmates > 0 && --s.wingCd <= 0) {
    for (const w of wingPositions(s)) s.bullets.push({ x: w.x, y: w.y - 0.3, vx: 0, vy: -PLAYER_SHOT_SPEED, dmg: WING_DAMAGE, kind: 'wing' });
    s.wingCd = WING_INTERVAL;
  }
}

function moveBullets(s: FlightState): void {
  let k = 0;
  for (let i = 0; i < s.bullets.length; i++) {
    const b = s.bullets[i];
    if (b.kind === 'homing') steerHoming(s, b);
    b.x += b.vx * DT;
    b.y += b.vy * DT;
    if (b.y > -0.5 && b.y < FIELD_H + 1 && b.x > -1 && b.x < FIELD_W + 1) s.bullets[k++] = b;
  }
  s.bullets.length = k;
}

/** A homing spark curves toward the nearest enemy above it. */
function steerHoming(s: FlightState, b: Bullet): void {
  let best = Infinity;
  let tx = 0;
  let ty = 0;
  for (const f of s.foes) {
    if (f.kind === 'crate' || f.hp <= 0 || f.y < 0.2 || f.y > b.y || !foeOpen(f)) continue;
    const d = (f.x - b.x) * (f.x - b.x) + (f.y - b.y) * (f.y - b.y);
    if (d < best) {
      best = d;
      tx = f.x;
      ty = f.y;
    }
  }
  const bo = s.boss;
  if (bo && bo.arrived && !bo.beaten) {
    const bd = BOSSES[bo.kind];
    bd.parts.forEach((p, i) => {
      if (!partOpen(bo, bd, i)) return;
      const px = bo.x + p.dx;
      const py = bo.y + p.dy;
      const d = (px - b.x) * (px - b.x) + (py - b.y) * (py - b.y);
      if (py < b.y && d < best) {
        best = d;
        tx = px;
        ty = py;
      }
    });
  }
  if (best === Infinity) return;
  const len = Math.sqrt(best) || 1;
  const nvx = b.vx * (1 - HOMING_TURN) + ((tx - b.x) / len) * HOMING_SPEED * HOMING_TURN;
  const nvy = b.vy * (1 - HOMING_TURN) + ((ty - b.y) / len) * HOMING_SPEED * HOMING_TURN;
  const nl = Math.sqrt(nvx * nvx + nvy * nvy) || 1;
  b.vx = (nvx / nl) * HOMING_SPEED;
  b.vy = (nvy / nl) * HOMING_SPEED;
}

function bulletHits(s: FlightState, ev: FlightEvent[]): void {
  const bo = s.boss && s.boss.arrived && !s.boss.beaten && !s.boss.hidden ? s.boss : null;
  const bossDef = bo ? BOSSES[bo.kind] : null;
  let k = 0;
  for (let i = 0; i < s.bullets.length; i++) {
    const b = s.bullets[i];
    let used = false;
    for (let j = 0; j < s.foes.length && !used; j++) {
      const f = s.foes[j];
      if (f.hp <= 0 || !foeOpen(f)) continue;
      const r = ENEMIES[f.kind].r + PLAYER_SHOT_R;
      const dx = f.x - b.x;
      const dy = f.y - b.y;
      if (dx * dx + dy * dy < r * r && f.y > -0.3) {
        if (f.shielded) ev.push({ type: 'hit', x: b.x, y: b.y, kind: 'shielded' });
        else {
          hitFoe(f, b.dmg);
          ev.push({ type: 'hit', x: b.x, y: b.y, kind: f.kind });
          if (b.kind === 'rocket') {
            // The blast hurts the robots close by for half.
            const sr = SPECIALS.rockets.splash * SPECIALS.rockets.splash;
            for (const o of s.foes) {
              if (o === f || o.hp <= 0 || o.kind === 'crate' || o.shielded || !foeOpen(o) || o.y < -0.3) continue;
              if ((o.x - f.x) * (o.x - f.x) + (o.y - f.y) * (o.y - f.y) < sr) hitFoe(o, Math.floor(b.dmg / 2));
            }
          }
        }
        used = true;
      }
    }
    if (!used && bo && bossDef) {
      for (let p = 0; p < bossDef.parts.length && !used; p++) {
        const ps = bo.parts[p];
        if (!ps.alive) continue;
        const def = bossDef.parts[p];
        const r = def.r + PLAYER_SHOT_R;
        const dx = bo.x + def.dx - b.x;
        const dy = bo.y + def.dy - b.y;
        if (dx * dx + dy * dy < r * r) {
          const open = partOpen(bo, bossDef, p);
          if (open) hurtPart(bo, p, b.dmg);
          ev.push({ type: 'hit', x: b.x, y: b.y, kind: open ? 'boss' : 'shielded' });
          used = true;
        }
      }
    }
    if (!used) s.bullets[k++] = b;
  }
  s.bullets.length = k;
}

/** The Sun laser: every `interval` steps everything in the beam takes its damage. */
function laserTick(s: FlightState, ev: FlightEvent[]): void {
  const beam = laserBeam(s);
  if (!beam || s.step % SPECIALS.laser.interval !== 0) return;
  const dmg = SPECIALS.laser.damage[s.loadout.specialLevel - 1];
  for (const f of s.foes) {
    if (f.hp <= 0 || f.y < 0.1 || !foeOpen(f) || f.shielded) continue;
    const r = ENEMIES[f.kind].r;
    if (Math.abs(f.x - beam.x) < beam.w + r && f.y + r > beam.y0 && f.y - r < beam.y1) {
      hitFoe(f, dmg);
      ev.push({ type: 'hit', x: f.x, y: f.y, kind: f.kind });
    }
  }
  const bo = s.boss;
  if (bo && bo.arrived && !bo.beaten) {
    const bd = BOSSES[bo.kind];
    bd.parts.forEach((p, i) => {
      if (!partOpen(bo, bd, i)) return;
      const px = bo.x + p.dx;
      const py = bo.y + p.dy;
      if (Math.abs(px - beam.x) < beam.w + p.r && py + p.r > beam.y0 && py - p.r < beam.y1) {
        hurtPart(bo, i, dmg);
        ev.push({ type: 'hit', x: px, y: py + p.r, kind: 'boss' });
      }
    });
  }
}

/** Loose stars (Star magnet): they fall; the magnet pulls those within its radius toward the plane; the plane picks up any it touches. */
function updateDrops(s: FlightState, ev: FlightEvent[]): void {
  const mag = s.loadout.magnet ?? 0;
  const reach = mag > 0 ? MAGNET.radius[Math.min(mag, MAGNET.radius.length) - 1] : 0;
  let k = 0;
  for (let i = 0; i < s.drops.length; i++) {
    const d = s.drops[i];
    const dx = s.x - d.x;
    const dy = s.y - d.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    if (dist < MAGNET.pick) {
      s.starsGot += MAGNET.value;
      ev.push({ type: 'star', x: d.x, y: d.y, amount: MAGNET.value });
      continue;
    }
    if (dist < reach) {
      d.x += (dx / dist) * MAGNET.pull * DT;
      d.y += (dy / dist) * MAGNET.pull * DT;
    } else d.y += MAGNET.fall * DT;
    if (d.y < FIELD_H + 0.6) s.drops[k++] = d;
  }
  s.drops.length = k;
}

// ---- what falls, crates, the boss ------------------------------------------------------------------------------------------

function finishFoes(course: Course, s: FlightState, ev: FlightEvent[], ctx: FlightContext): void {
  for (let i = 0; i < s.foes.length; i++) {
    const f = s.foes[i];
    if (f.hp > 0 || f.hp < -500) continue;
    if (f.kind === 'crate') {
      if (s.pendingCrate) continue; // another crate waits for its answer: this one opens next step
      f.hp = -1000;
      const index = s.cratesOpened++;
      const prize = f.prize ?? 'guns';
      const maths = ctx.maths ?? s.maths;
      const known = maths ? ctx.crateRight?.[index] : true;
      s.pendingCrate = { index, prize };
      if (known === undefined) ev.push({ type: 'crate', x: f.x, y: f.y, index, prize, pending: true });
      else ev.push(...resolveCrate(course, s, known, f.x, f.y));
    } else {
      f.hp = -1000;
      popFoe(course, s, ev, f);
    }
  }
}

/** Applies the pending crate: its prize if `right`, else the consolation stars. Does nothing if no crate is waiting. */
export function resolveCrate(_course: Course, s: FlightState, right: boolean, x = s.x, y = s.y - 2): FlightEvent[] {
  const pending = s.pendingCrate;
  if (!pending) return [];
  s.pendingCrate = null;
  s.crates[pending.index] = right;
  const ev: FlightEvent[] = [];
  if (pending.prize === 'gate') {
    // A checkpoint: right tops up the shield and gives bonus stars; wrong just flies on.
    if (right) {
      s.shield = Math.min(s.maxShield, s.shield + ENDLESS.shield);
      s.starsGot += ENDLESS.stars;
      s.bonusStars += ENDLESS.stars;
      ev.push({ type: 'star', x, y, amount: ENDLESS.stars });
    }
  } else if (right) {
    if (pending.prize === 'guns') s.gunBoost++;
    else if (pending.prize === 'shield') s.shield = Math.min(s.maxShield, s.shield + CRATE_SHIELD);
    else if (s.bombs < BOMB_CAP) {
      s.bombs++;
      s.crateBombs++;
    }
  } else {
    s.starsGot += CRATE_CONSOLATION;
    ev.push({ type: 'star', x, y, amount: CRATE_CONSOLATION });
  }
  ev.push({ type: 'crate', x, y, index: pending.index, prize: pending.prize, right });
  return ev;
}

function checkBoss(s: FlightState, ev: FlightEvent[]): void {
  const b = s.boss!;
  if (b.beaten) return;
  const def = BOSSES[b.kind];
  def.parts.forEach((p, i) => {
    const ps = b.parts[i];
    if (ps.alive && ps.hp <= 0) {
      ps.alive = false;
      ps.hp = 0;
      s.starsGot += p.stars;
      ev.push({ type: 'boss-part', x: b.x + p.dx, y: b.y + p.dy, kind: b.kind, name: p.id });
      ev.push({ type: 'star', x: b.x + p.dx, y: b.y + p.dy, amount: p.stars });
    }
  });
  while (b.phase <= def.phases && !def.parts.some((p, i) => p.phase === b.phase && b.parts[i].alive)) {
    if (b.phase === def.phases) {
      b.beaten = true;
      s.starsGot += def.stars;
      s.shots.length = 0;
      ev.push({ type: 'boss-down', x: b.x, y: b.y, kind: b.kind, name: def.name });
      ev.push({ type: 'star', x: b.x, y: b.y, amount: def.stars });
      return;
    }
    b.phase++;
    s.shots.length = 0;
    ev.push({ type: 'boss-phase', x: b.x, y: b.y, kind: b.kind, amount: b.phase });
  }
}

// ---- hurting the plane ------------------------------------------------------------------------------------------------------

function planeHits(course: Course, s: FlightState, ev: FlightEvent[]): void {
  const sr = SHOT_R + PLANE_R;
  let k = 0;
  for (let i = 0; i < s.shots.length; i++) {
    const sh = s.shots[i];
    const dx = sh.x - s.x;
    const dy = sh.y - s.y;
    if (dx * dx + dy * dy < sr * sr) {
      hurtPlane(course, s, ev, SHOT_DAMAGE, 'shot');
      if (s.outcome !== 'flying') return;
      continue;
    }
    s.shots[k++] = sh;
  }
  s.shots.length = k;
  // Ramming: air enemies and the boss's parts (ground things are below the plane; crates are harmless).
  for (const f of s.foes) {
    if (f.hp <= 0 || f.kind === 'crate' || ENEMIES[f.kind].ground) continue;
    const r = ENEMIES[f.kind].r + PLANE_R * 0.8;
    const dx = f.x - s.x;
    const dy = f.y - s.y;
    if (dx * dx + dy * dy < r * r && hurtPlane(course, s, ev, RAM_DAMAGE, 'ram')) {
      if (s.outcome !== 'flying') return;
      if (RAM_POPS.has(f.kind)) {
        f.hp = -1000;
        popFoe(course, s, ev, f);
      }
    }
  }
  const b = s.boss;
  if (b && !b.hidden) {
    const def = BOSSES[b.kind];
    for (let p = 0; p < def.parts.length; p++) {
      if (!b.parts[p].alive) continue;
      const r = def.parts[p].r + PLANE_R * 0.8;
      const dx = b.x + def.parts[p].dx - s.x;
      const dy = b.y + def.parts[p].dy - s.y;
      if (dx * dx + dy * dy < r * r) {
        hurtPlane(course, s, ev, RAM_DAMAGE, 'ram');
        break;
      }
    }
  }
  // The crane's wrecking ball.
  const ball = craneBall(s);
  if (ball && s.outcome === 'flying') {
    const r = ball.r + PLANE_R * 0.8;
    const dx = ball.x - s.x;
    const dy = ball.y - s.y;
    if (dx * dx + dy * dy < r * r) hurtPlane(course, s, ev, RAM_DAMAGE, 'ram');
  }
}

/** Takes away the fallen and the gone. */
function tidy(s: FlightState): void {
  let k = 0;
  for (let i = 0; i < s.foes.length; i++) {
    const f = s.foes[i];
    // Dead ones are -1000; a crate that has to wait its turn to open is between -500 and 0 and stays.
    if (f.hp <= -500) continue;
    if (f.y > FIELD_H + LEAVE_MARGIN || f.x < -LEAVE_MARGIN - 1 || f.x > FIELD_W + LEAVE_MARGIN + 1 || f.y < -6) continue;
    if (f.vy < 0 && f.wait === 0 && f.y < -LEAVE_MARGIN) continue; // a robot from below flew off the top
    s.foes[k++] = f;
  }
  s.foes.length = k;
}

// ---- results ---------------------------------------------------------------------------------------------------------------

/** Bronze for a clear, silver at 60% of the Swarm popped, gold at 85% with at least half the shield (never in gentle mode). */
export function medalFor(s: FlightState, course: Course): Medal | null {
  if (s.outcome !== 'cleared') return null;
  const rate = popRate(s);
  if (!course.gentle && rate >= GOLD_RATE && s.shield >= s.maxShield * GOLD_SHIELD) return 'gold';
  if (rate >= SILVER_RATE) return 'silver';
  return 'bronze';
}

export interface Replay {
  /** The inputs end exactly when the flight does (cleared or limped home). */
  valid: boolean;
  state: FlightState;
  steps: number;
}

/**
 * Plays the inputs from the start with the server's crate marks (`crateRight[index]`, a crate with no mark counts as right:
 * the server fills in `false` for questions the pupil never answered). Valid when the flight ends on the very last input.
 */
export function replayFlight(
  course: Course, loadout: Loadout, masks: readonly number[], crateRight: ReadonlyArray<boolean | undefined>, opts: FlightOptions = {},
): Replay {
  const s = newFlight(course, loadout, opts);
  const ctx: FlightContext = { crateRight };
  let steps = 0;
  while (steps < masks.length && s.outcome === 'flying') {
    stepFlight(course, s, masks[steps], ctx);
    if (s.pendingCrate) resolveCrate(course, s, crateRight[s.pendingCrate.index] ?? true);
    steps++;
  }
  return { valid: s.outcome !== 'flying' && steps === masks.length, state: s, steps };
}

/** A short text of the whole state, for determinism checks. */
export const stateKey = (s: FlightState): string =>
  [
    s.step, s.outcome, s.x.toFixed(5), s.y.toFixed(5), s.shield, s.popped, s.poppable, s.starsGot, s.hits, s.bombs, s.bombsUsed, s.gunBoost,
    s.foes.length, s.shots.length, s.bullets.length, s.cratesOpened, s.crates.map((c) => (c ? 1 : 0)).join(''), s.scroll.toFixed(4),
    s.boss ? `${s.boss.phase}:${s.boss.parts.map((p) => p.hp).join('/')}:${s.boss.x.toFixed(4)}:${s.boss.move}` : '', s.hazards.length, s.drops.length,
    s.rushDown, s.gates, s.bonusStars,
  ].join('|');
