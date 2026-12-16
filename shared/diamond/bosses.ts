/**
 * Burrow Boss (docs/DIAMOND-BOSS-PLAN.md): a boss at the bottom of each part of Diamond Drop (Grumble the Giant Mole,
 * Queen Wriggla, Old Bonejaw, the Meteor Mole King), fought in its own 90-second level (ids 101 to 104). The boss tunnels
 * side to side, three weak spots glow on it, and every few seconds it kicks a rock up into the field. A claw on a weak
 * spot is a Strike!: a question from the pupil's own ladder (the same maker as Hold on!). Right: a hit, and the spot
 * cracks and glows somewhere else. Wrong: the boss shrugs and the spot moves. After 12 questions a weak-spot hit counts
 * on its own.
 *
 * Everything here is worked out from the fight's seed and the tick with + − × ÷ and the fixed angle table only, so the
 * server's replay puts the boss, its spots and its rocks exactly where the pupil saw them. The numbers for each boss
 * live in config.ts (`BOSSES`); the field is made in field.ts and the fight runs in engine.ts like any level.
 */
import { SIN } from './angles';
import { BOSSES, BOSS_IDS, FIRST_BOSS, SPEED_STRIKE_SECONDS, TICKS_PER_SECOND, bossSpec, isBoss, levelSpec, type BossId, type BossSpec } from './config';
import type { Random } from './random';

/** Side to side at one depth: x bounces between xMin and xMax, `speed` a tick, starting `phase` along the walk (there and back). */
export interface Patrol {
  xMin: number;
  xMax: number;
  y: number;
  speed: number;
  phase: number;
}

/** Where a patrolling boss is at a tick. */
export function patrolAt(p: Patrol, tick: number): { x: number; y: number } {
  const span = p.xMax - p.xMin;
  if (span <= 0) return { x: p.xMin, y: p.y };
  const q = (p.phase + tick * p.speed) % (2 * span);
  return { x: q < span ? p.xMin + q : p.xMax - (q - span), y: p.y };
}

/** Which way the boss is heading at a tick (for the screen: it faces that way). */
export const patrolDir = (p: Patrol, tick: number): 1 | -1 => ((p.phase + tick * p.speed) % (2 * (p.xMax - p.xMin)) < p.xMax - p.xMin ? 1 : -1);

/** A weak spot: glowing on the boss at `anchor` (one of ANCHORS), so it moves with the boss. */
export interface WeakSpot {
  patrol: Patrol;
  anchor: number;
  dx: number;
  dy: number;
}

/** A rock the boss kicks up: unseen until tick `at`, then it flies from (fx, fy) and lands at (x, y) KICK_FLIGHT ticks later. */
export interface Kick {
  at: number;
  fx: number;
  fy: number;
  x: number;
  y: number;
}

/** Where weak spots can glow: degrees round the boss from straight up (minus is to the left). */
export const ANCHORS: readonly number[] = [-80, -55, -30, -8, 14, 36, 60, 84];
/** Ticks a kicked rock flies before it lands. */
export const KICK_FLIGHT = 18;
/** Weak spots on a boss at once. */
export const SPOTS = 3;

/** Where an anchor sits from the boss's middle: just outside its body, so the claw touches the spot before the body. */
export function anchorAt(b: Pick<BossSpec, 'r' | 'spot'>, anchor: number): { dx: number; dy: number } {
  const deg = ANCHORS[anchor];
  const a = deg < 0 ? -deg : deg;
  const out = b.r + b.spot * 0.35;
  // SIN[a] sideways, SIN[90 − a] (cos) upwards.
  return { dx: (deg < 0 ? -1 : 1) * out * SIN[a], dy: -out * SIN[90 - a] };
}

/** Where a weak spot is at a tick. */
export function spotAt(s: WeakSpot, tick: number): { x: number; y: number } {
  const p = patrolAt(s.patrol, tick);
  return { x: p.x + s.dx, y: p.y + s.dy };
}

/** Where a kicked rock is at a tick (its landing spot once it has landed; the boss's back before it's kicked). */
export function kickAt(k: Kick, tick: number): { x: number; y: number } {
  const since = tick - k.at;
  if (since >= KICK_FLIGHT) return { x: k.x, y: k.y };
  if (since <= 0) return { x: k.fx, y: k.fy };
  const f = since / KICK_FLIGHT;
  // An arc: up out of the burrow, over and down onto its spot.
  const lift = 120 * f * (1 - f) * 4;
  return { x: k.fx + (k.x - k.fx) * f, y: k.fy + (k.y - k.fy) * f - lift };
}

/** A new anchor for a spot that was struck: not one another spot is on, and not where it was (from the fight's seed). */
export function nextAnchor(rng: Random, taken: readonly number[], from: number): number {
  const free = ANCHORS.map((_, i) => i).filter((i) => i !== from && !taken.includes(i));
  return free[rng.int(free.length)];
}

/** The boss of a fight level. */
export const bossOf = (level: number): BossSpec | undefined => (isBoss(level) ? levelSpec(level).boss : undefined);
/** The fight level of a boss. */
export const bossLevel = (id: BossId) => FIRST_BOSS + BOSS_IDS.indexOf(id);
export { BOSSES, BOSS_IDS, bossSpec };

/** Seconds a won fight took on the clock (questions don't count: the clock stops for them). */
export const winSeconds = (leftAtPass: number, seconds: number) => Math.ceil((seconds * TICKS_PER_SECOND - leftAtPass) / TICKS_PER_SECOND);
/** Speed Strike: a win this fast. */
export const isSpeedStrike = (best: number | undefined, seconds = BOSSES[0].seconds) => best !== undefined && best > 0 && best <= seconds - SPEED_STRIKE_SECONDS;

/** A boss's page in `lifetime.bosses`, kept for good: wins, the fastest win in seconds, and the NZ date of the last counted win. */
export interface BossRecord {
  wins: number;
  best?: number;
  last?: string;
}
export type BossHall = Partial<Record<BossId, BossRecord>>;
/** Bosses beaten at least once. */
export const bossesBeaten = (hall: BossHall | undefined) => BOSS_IDS.filter((id) => (hall?.[id]?.wins ?? 0) > 0).length;
/** Coins a fight pays before the share for a win that doesn't count: the chest for a win, else the chest's share for the hits landed. */
export const fightCoins = (b: BossSpec, hits: number) => (hits >= b.health ? b.chest : Math.floor((b.chest * hits) / b.health));
