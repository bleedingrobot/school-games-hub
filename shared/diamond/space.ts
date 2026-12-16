/**
 * The Asteroid Mine (docs/DIAMOND-ASTEROID-PLAN.md): 10 asteroid levels below the Fossil Dig where the claw, on a little
 * mining ship, brings up space finds. What's new is that things move: they drift about, spin round a big rock in a ring,
 * get knocked about by meteor showers, or slide towards a black hole. Every move here is worked out from the level's
 * seed and the tick with + − × ÷ and the fixed angle table only, so the server's replay puts everything exactly where
 * the pupil saw it. The 12 finds, the Shooting Star, how often each turns up, how often one wobbles, the goals and the
 * Star Chart (kept for good in `lifetime.space`) all live here.
 */
import { SIN } from './angles';
import { PIVOT, SHOWER_EVERY, SPACE_TIERS, TICKS_PER_SECOND, levelSpec, type SpaceGoal, type SpaceTier, type Weight } from './config';
import type { Player } from './progress';
import type { Random } from './random';

export interface SpaceFind {
  id: string;
  name: string;
  tier: SpaceTier;
  /** The first asteroid level (31 to 40) it is buried on. */
  from: number;
  /** A short real space fact for its Star Chart page. */
  about: string;
}

/** The 12 space finds, in Star Chart order (the plan's table). */
export const SPACE_FINDS: readonly SpaceFind[] = [
  { id: 'ironMeteorite', name: 'Iron meteorite', tier: 'common', from: 31, about: 'Iron meteorites are mostly iron and nickel. A magnet sticks to them!' },
  { id: 'moonGlass', name: 'Moon glass', tier: 'common', from: 31, about: 'Tiny beads of glass are made when space rocks crash into the Moon. Astronauts brought some home.' },
  { id: 'stardust', name: 'Stardust clump', tier: 'common', from: 32, about: 'Tonnes of tiny space dust land on Earth every day.' },
  { id: 'cometIce', name: 'Comet ice', tier: 'common', from: 33, about: 'A comet is a dirty snowball of ice and dust. Near the Sun it grows a long glowing tail.' },
  { id: 'marsRock', name: 'Mars rock', tier: 'uncommon', from: 34, about: 'Mars looks red because its dust is full of rust.' },
  { id: 'pallasite', name: 'Pallasite', tier: 'uncommon', from: 35, about: 'A gem meteorite: shiny metal full of green olivine crystals.' },
  { id: 'ringShard', name: 'Saturn ring shard', tier: 'uncommon', from: 36, about: 'Saturn’s rings are billions of chunks of ice, some as small as sand and some as big as a house.' },
  { id: 'spaceCrystal', name: 'Glowing space crystal', tier: 'uncommon', from: 36, about: 'Tiny diamonds have been found inside meteorites.' },
  { id: 'nebulaOpal', name: 'Nebula opal', tier: 'rare', from: 37, about: 'A nebula is a giant cloud of gas and dust where new stars are born.' },
  { id: 'blackHolePearl', name: 'Black hole pearl', tier: 'rare', from: 38, about: 'Nothing can escape a black hole’s pull, not even light.' },
  { id: 'sunFragment', name: 'Sun fragment', tier: 'rare', from: 39, about: 'The Sun is so big that about a million Earths could fit inside it.' },
  { id: 'starHeart', name: 'The Star Heart', tier: 'super', from: 40, about: 'Stars shine because they squeeze tiny atoms together in their hot middle, and that makes light.' },
];
export const SPACE_IDS: readonly string[] = SPACE_FINDS.map((f) => f.id);
export const spaceOf = (id: string): SpaceFind | undefined => SPACE_FINDS.find((f) => f.id === id);
/** The Star Heart: level 40's goal, buried deep with big rocks orbiting round it. */
export const STAR_HEART = 'starHeart';
/** The Asteroid Mine's shiny: a find spot sometimes holds one instead. Counted in `lifetime.shootingStars`, not the Star Chart. */
export const SHOOTING_STAR = 'shootingStar';

export interface SpaceTierRule {
  name: string;
  /** Chance a find spot is this tier, among the tiers buried on the level (scaled to add up to 1). */
  chance: number;
  /** Chance it wobbles loose on the way up (a Hold on! question). */
  wobble: number;
  weight: Weight;
  /** Coins it pays (the plan: 5, 10, 20, 40). */
  coins: number;
  r: number;
}
export const SPACE_RULES: Record<SpaceTier, SpaceTierRule> = {
  common: { name: 'Common', chance: 0.55, wobble: 0.15, weight: 'light', coins: 5, r: 22 },
  uncommon: { name: 'Uncommon', chance: 0.3, wobble: 0.3, weight: 'medium', coins: 10, r: 23 },
  rare: { name: 'Rare', chance: 0.15, wobble: 0.45, weight: 'medium', coins: 20, r: 24 },
  super: { name: 'Super rare', chance: 0, wobble: 1, weight: 'veryHeavy', coins: 40, r: 28 },
};
/** Chance a find spot holds a Shooting Star instead (1 in 80). */
export const SHOOTING_STAR_CHANCE = 1 / 80;
export const SHOOTING_STAR_RULE = { wobble: 0.5, weight: 'light' as Weight, coins: 50, r: 22 };
/** The Star Heart: buried at least this deep near the middle (its ring of rocks needs room below it), and it always wobbles twice (like the Heart Diamond). */
export const STAR_HEART_DEEP = { minY: 420, r: 28 };
export const STAR_HEART_WOBBLES: readonly [number, number][] = [[0.65, 0.8], [0.25, 0.4]];
/** The big rocks orbiting the Star Heart: how many, how far out, and tenths of a degree they turn each tick. */
export const HEART_RING = { rocks: 5, radius: 90, speed: [3.5, 5] as const };
/** An orbit ring: small rocks and a find round a big rock. */
export const ORBIT = { radius: 95, rocks: 2, speed: [2.5, 4.5] as const };
/** Black Hole Edge: where the hole is, how fast finds slide towards it, and how far from its middle they stop. */
export const PULL = { x: PIVOT.x, y: 440, speed: [0.12, 0.22] as const, stop: [45, 110] as const };
/** How far a meteor shower can knock a loose rock (sideways, up or down), and the ticks it takes to slide there. */
export const KNOCK = { dx: 90, dy: 40, slide: 20 };
/** How deep each tier is buried, at the shallowest. */
export const SPACE_MIN_Y: Record<SpaceTier, number> = { common: 200, uncommon: 260, rare: 330, super: 560 };
/** The level's own new find is this many times as likely as others of its tier. */
export const NEW_FAVOUR = 2;

/** A space find in the ground (or a Shooting Star). */
export interface SpaceThing {
  /** A SPACE_FINDS id or SHOOTING_STAR. */
  id: string;
  tier: SpaceTier;
  /** The Star Heart (heavier, wobbles twice). */
  deep?: true;
}

/** The finds that can turn up on an asteroid level (never the Star Heart: that one is placed on its own). */
export const findsOn = (level: number) => SPACE_FINDS.filter((f) => f.from <= level && f.id !== STAR_HEART);

/** Each tier's real chance per find spot on a level (only tiers buried there, scaled to add up to 1). */
export function spaceTierChances(level: number): Record<SpaceTier, number> {
  const here = findsOn(level);
  const out = {} as Record<SpaceTier, number>;
  let sum = 0;
  for (const t of SPACE_TIERS) {
    out[t] = here.some((f) => f.tier === t) ? SPACE_RULES[t].chance : 0;
    sum += out[t];
  }
  for (const t of SPACE_TIERS) out[t] /= sum;
  return out;
}

/** Roll one find spot: a Shooting Star now and then, else a tier (rarest first), then a find of it (the level's new one likelier). */
export function rollSpace(rng: Random, level: number, forced?: SpaceTier): SpaceThing {
  if (!forced && rng.fraction() < SHOOTING_STAR_CHANCE) return { id: SHOOTING_STAR, tier: 'rare' };
  const chances = spaceTierChances(level);
  const roll = rng.fraction();
  let tier: SpaceTier = forced ?? 'common';
  let upTo = 0;
  for (let i = SPACE_TIERS.length - 1; i >= 0 && !forced; i--) {
    upTo += chances[SPACE_TIERS[i]];
    if (roll < upTo) { tier = SPACE_TIERS[i]; break; }
  }
  const pool = findsOn(level).filter((f) => f.tier === tier);
  const weights = pool.map((f) => (f.from === level ? NEW_FAVOUR : 1));
  let pick = rng.fraction() * weights.reduce((a, b) => a + b, 0);
  let i = 0;
  while (i < pool.length - 1 && pick >= weights[i]) pick -= weights[i++];
  return { id: pool[i].id, tier };
}

/** The rule for a find in the ground. */
export function spaceRule(f: SpaceThing): { wobble: number; weight: Weight; coins: number; r: number } {
  if (f.id === SHOOTING_STAR) return SHOOTING_STAR_RULE;
  if (f.deep) return { wobble: 1, weight: SPACE_RULES.super.weight, coins: SPACE_RULES.super.coins, r: STAR_HEART_DEEP.r };
  return SPACE_RULES[f.tier];
}

/** A space find brought up in a go. */
export interface Found {
  id: string;
}

const tierOfFind = (id: string): SpaceTier | null => (id === SHOOTING_STAR ? null : spaceOf(id)?.tier ?? null);

/** Has an asteroid level's goal been met by these finds? */
export function spaceGoalMet(goal: SpaceGoal, found: readonly Found[]): boolean {
  if (goal.heart && !found.some((f) => f.id === STAR_HEART)) return false;
  if (found.length < goal.count) return false;
  if (goal.kinds && new Set(found.filter((f) => f.id !== SHOOTING_STAR).map((f) => f.id)).size < goal.kinds) return false;
  if (goal.atLeast) {
    const need = SPACE_TIERS.indexOf(goal.atLeast);
    if (!found.some((f) => { const t = tierOfFind(f.id); return t !== null && SPACE_TIERS.indexOf(t) >= need; })) return false;
  }
  return true;
}

/** The goal as a pupil reads it. */
export function spaceGoalWords(goal: SpaceGoal): string {
  if (goal.heart) return 'Bring up the Star Heart';
  let s = `Bring up ${goal.count} space finds`;
  if (goal.kinds) s += ` of ${goal.kinds} different kinds`;
  if (goal.atLeast) s += `, one of them ${SPACE_RULES[goal.atLeast].name.toLowerCase()} or rarer`;
  return s;
}

/** What a pupil reads for a find: "Moon glass" or "Shooting Star". */
export const spaceName = (id: string) => (id === SHOOTING_STAR ? 'Shooting Star' : spaceOf(id)?.name ?? 'space find');

// ---- The Star Chart (kept for good) ----

/** A find's Star Chart page: how many brought up, and the first date. */
export type StarChart = Record<string, { count: number; first: string }>;
/** Kinds of space find in a Star Chart (only real finds, brought up at least once). */
export const chartKinds = (chart: StarChart | undefined) => SPACE_IDS.filter((id) => (chart?.[id]?.count ?? 0) > 0).length;
/** Kinds of space find in a pupil's Star Chart (other expansions read this too). */
export const starChartKinds = (p: Player): number => chartKinds(p.lifetime.space);

// ---- Moving things ----

/**
 * How a thing moves on an asteroid level. Everything is fixed when the field is made, so a position needs only the tick.
 *   drift  floats there and back inside a box (x and y each bounce between their ends);
 *   orbit  goes round a point, `deg` tenths of a degree at tick 0, turning `speed` tenths a tick (minus: the other way);
 *   pull   slides in a straight line (ux, uy) towards the black hole, `v` a tick, stopping after `far`;
 *   knock  sits still until each meteor shower knocks it to the next spot in `at` (x, y pairs, the first is where it starts).
 */
export type Move =
  | { kind: 'drift'; xMin: number; xMax: number; yMin: number; yMax: number; vx: number; vy: number; px: number; py: number }
  | { kind: 'orbit'; cx: number; cy: number; radius: number; deg: number; speed: number }
  | { kind: 'pull'; x: number; y: number; ux: number; uy: number; v: number; far: number }
  | { kind: 'knock'; at: number[] };

/** sin of a whole degree, any degree from 0 to 359 (from the fixed table). */
function sinDeg(d: number): number {
  if (d <= 90) return SIN[d];
  if (d <= 180) return SIN[180 - d];
  if (d <= 270) return -SIN[d - 180];
  return -SIN[360 - d];
}
/** sin and cos at an angle in tenths of a degree, between the table's whole degrees. Only + − × ÷. */
export function turn(tenths: number): { s: number; c: number } {
  let a = tenths % 3600;
  if (a < 0) a += 3600;
  const d = Math.floor(a / 10);
  const f = a / 10 - d;
  const d1 = (d + 1) % 360;
  const s = sinDeg(d) + (sinDeg(d1) - sinDeg(d)) * f;
  const c = sinDeg((d + 90) % 360) + (sinDeg((d1 + 90) % 360) - sinDeg((d + 90) % 360)) * f;
  return { s, c };
}

/** Back and forth between lo and hi: where something is after travelling `p` from lo. */
function bounce(lo: number, hi: number, p: number): number {
  const span = hi - lo;
  if (span <= 0) return lo;
  const q = p % (2 * span);
  return q < span ? lo + q : hi - (q - span);
}

/** Meteor showers that have hit by this tick (the first at SHOWER_EVERY). */
export const showersBy = (tick: number) => Math.floor(tick / SHOWER_EVERY);
/** How far into the current shower's warning and streaks we are: 0 to 1 while one is sweeping through, else null (for the screen). */
export function showerNow(tick: number): number | null {
  const next = (showersBy(tick) + 1) * SHOWER_EVERY;
  const lead = 2 * TICKS_PER_SECOND;
  if (tick >= next - lead) return (tick - (next - lead)) / (lead + KNOCK.slide);
  const since = tick - showersBy(tick) * SHOWER_EVERY;
  return showersBy(tick) > 0 && since < KNOCK.slide ? (lead + since) / (lead + KNOCK.slide) : null;
}

/** Where a moving thing is at a tick. */
export function moveAt(m: Move, tick: number): { x: number; y: number } {
  switch (m.kind) {
    case 'drift':
      return { x: bounce(m.xMin, m.xMax, m.px + tick * m.vx), y: bounce(m.yMin, m.yMax, m.py + tick * m.vy) };
    case 'orbit': {
      const { s, c } = turn(m.deg + tick * m.speed);
      return { x: m.cx + m.radius * c, y: m.cy + m.radius * s };
    }
    case 'pull': {
      const go = Math.min(m.far, tick * m.v);
      return { x: m.x + m.ux * go, y: m.y + m.uy * go };
    }
    case 'knock': {
      const last = m.at.length / 2 - 1;
      const n = Math.min(last, showersBy(tick));
      const x = m.at[2 * n], y = m.at[2 * n + 1];
      const since = tick - n * SHOWER_EVERY;
      if (n === 0 || since >= KNOCK.slide) return { x, y };
      const k = since / KNOCK.slide;
      const px = m.at[2 * n - 2], py = m.at[2 * n - 1];
      return { x: px + (x - px) * k, y: py + (y - py) * k };
    }
  }
}

/** Is this an asteroid level whose things move (for the screen's first-time tip)? */
export const movesOn = (level: number) => {
  const a = levelSpec(level).asteroid;
  return !!a && (!!a.drift || a.orbits > 0 || !!a.showers || !!a.pull || !!a.heart);
};
