/**
 * The buried field for a level, made from the level's seed: gems (rarer ones fewer, smaller and deeper), rocks,
 * mystery sacks and cave crabs. The same seed always gives the same field, so the server can replay a level.
 */
import { COS, SIN } from './angles';
import {
  CLAW_R, CRAB_GEM_CHANCE, CRAB_R, CRAB_SPEED, DIAMOND_CORRIDOR, DIAMOND_GUARDS, DIAMOND_OPENING, FIELD_H, FIELD_VALUE_MARGIN, FIELD_W, GAP,
  FOSSIL_TIERS, SPACE_TIERS, GEMS, GROUND_Y, LAST_LEVEL, PIVOT, RARE_GEMS, REACH_SLOPE, ROCKS, SACK, SACK_BOOST_IDS, SACK_R, STARTER, SWING_RANGE, TICKS_PER_SECOND, gemOf, levelSpec,
  type DigTier, type GemId, type RareId, type BoostId,
} from './config';
import { TIER_RULES, rollMonster } from './caverns';
import { AMMONITE, FIND_AS_FOSSIL, FOSSIL_MIN_Y, MEGALODON_DEEP, boneId, fossilRule, rareFindFor, rollFossil, type Fossil } from './fossils';
import { HEART_RING, KNOCK, ORBIT, PULL, SPACE_MIN_Y, STAR_HEART, STAR_HEART_DEEP, moveAt, rollSpace, spaceRule, type Move, type SpaceThing } from './space';
import { ANCHORS, KICK_FLIGHT, SPOTS, anchorAt, kickAt, patrolAt, spotAt, type Kick, type Patrol, type WeakSpot } from './bosses';
import { STREAM, makeRandom, mixSeed, type Random } from './random';

export type SackPrize = { coins: number } | { seconds: number } | { boost: BoostId };

export interface Crab {
  xMin: number;
  xMax: number;
  /** Field units a tick. */
  speed: number;
  /** How far along its walk (there and back) it starts. */
  phase: number;
  /** The gem it carries, if any. */
  gem?: GemId;
}

/** A Monster Dig monster (levels 11 to 20). */
export interface Monster {
  species: string;
  tier: DigTier;
  shiny: boolean;
  /** The rarest pop out of the rock for `on` ticks, then burrow away for `off`, starting `phase` ticks into that. */
  pop?: { on: number; off: number; phase: number };
}

export interface Thing {
  id: number;
  kind: 'gem' | 'rock' | 'sack' | 'crab' | 'monster' | 'fossil' | 'space' | 'boss' | 'spot';
  gem?: GemId;
  /** Only the guided first go's big quartz is worth something other than its gem's value. */
  value?: number;
  rock?: 'small' | 'big';
  sack?: SackPrize;
  /** A crab's walk, or a moving monster's (a monster's walk carries no gem). */
  crab?: Crab;
  monster?: Monster;
  /** A Fossil Dig bone or Golden Ammonite (levels 21 to 30). */
  fossil?: Fossil;
  /** An Asteroid Mine space find, Shooting Star or the Star Heart (levels 31 to 40). */
  space?: SpaceThing;
  /** How it moves on an asteroid level (drift, orbit, pull or meteor knocks; see space.ts). */
  move?: Move;
  /** A Burrow Boss's body (boss fights, levels 101 to 104): it tunnels side to side, and the claw bonks off it. */
  patrol?: Patrol;
  /** A boss's glowing weak spot: it rides on the boss; touching it is a Strike! (see bosses.ts). */
  spot?: WeakSpot;
  /** A rock the boss kicks up: it can't be touched before it's kicked, then flies onto its spot. */
  kick?: Kick;
  /** Where it is (a crab: where its walk starts; a moving thing: where it is at tick 0; use `thingAt`). */
  x: number;
  y: number;
  r: number;
}

/** Where a thing is at a tick (crabs walk there and back; on the asteroids things drift, orbit, slide and get knocked about). */
export function thingAt(t: Thing, tick: number): { x: number; y: number } {
  if (t.move) return moveAt(t.move, tick);
  if (t.spot) return spotAt(t.spot, tick);
  if (t.patrol) return patrolAt(t.patrol, tick);
  if (t.kick) return kickAt(t.kick, tick);
  if (!t.crab) return { x: t.x, y: t.y };
  const span = t.crab.xMax - t.crab.xMin;
  const p = (t.crab.phase + tick * t.crab.speed) % (2 * span);
  return { x: p < span ? t.crab.xMin + p : t.crab.xMax - (p - span), y: t.y };
}

/** Can the claw touch it at this tick? Everything can, except a popping monster while it's burrowed away. */
export function shownAt(t: Thing, tick: number): boolean {
  if (t.kick) return tick >= t.kick.at;
  const pop = t.monster?.pop;
  if (!pop) return true;
  return (tick + pop.phase) % (pop.on + pop.off) < pop.on;
}

/** Which way a whole degree points, from the fixed table (0 is straight down, positive is to the right). */
export function direction(degree: number): { dx: number; dy: number } {
  const a = degree < 0 ? -degree : degree;
  return { dx: degree < 0 ? -SIN[a] : SIN[a], dy: COS[a] };
}

/** The widest whole degree the claw reaches. */
export const MAX_DEGREE = SWING_RANGE / 10;

/**
 * The first thing a claw sent out at this degree would touch if everything stayed where it is at `tick`, and how far
 * out. Worked out in one go (with a square root), so it's for planning (making fields, bots), not for the replay.
 */
export function firstHit(things: readonly Thing[], degree: number, tick = 0): { thing: Thing; length: number } | null {
  const { dx, dy } = direction(degree);
  let best: { thing: Thing; length: number } | null = null;
  for (const t of things) {
    const at = thingAt(t, tick);
    const cx = at.x - PIVOT.x;
    const cy = at.y - PIVOT.y;
    const along = cx * dx + cy * dy;
    if (along <= 0) continue;
    const reach = t.r + CLAW_R;
    const side2 = cx * cx + cy * cy - along * along;
    if (side2 > reach * reach) continue;
    const length = along - Math.sqrt(reach * reach - side2);
    if (!best || length < best.length) best = { thing: t, length };
  }
  return best;
}

/** Would a thing at (x, y), walking right as far as xMax, come too close to anything already buried? */
function overlaps(list: readonly Thing[], x: number, y: number, r: number, xMax = x): boolean {
  for (const p of list) {
    // Nearest points of two flat walks (a still thing is a walk of no length; a crab's is its whole walk).
    const px = Math.max(p.x, Math.min(x, p.crab ? p.crab.xMax : p.x));
    const qx = Math.max(x, Math.min(px, xMax));
    const ddx = px - qx;
    const ddy = p.y - y;
    const need = p.r + r + GAP;
    if (ddx * ddx + ddy * ddy < need * need) return true;
  }
  return false;
}

/** The left and right edges a thing of size r can be buried between at depth y. */
function rowAt(y: number, r: number): [number, number] {
  const half = REACH_SLOPE * (y - PIVOT.y);
  return [Math.max(r + 4, PIVOT.x - half), Math.min(FIELD_W - r - 4, PIVOT.x + half)];
}

/** How close a thing of size r at (x, y) comes to the clear line from the winch down to `to` (by the claw's reach). */
function inCorridor(to: { x: number; y: number }, x: number, y: number, r: number): boolean {
  const ax = to.x - PIVOT.x;
  const ay = to.y - PIVOT.y;
  const along = Math.max(0, Math.min(1, ((x - PIVOT.x) * ax + (y - PIVOT.y) * ay) / (ax * ax + ay * ay)));
  const dx = x - (PIVOT.x + along * ax);
  const dy = y - (PIVOT.y + along * ay);
  const need = r + CLAW_R + DIAMOND_CORRIDOR;
  return dx * dx + dy * dy < need * need;
}

function spot(rng: Random, placed: readonly Thing[], r: number, minY: number, maxY: number, clear: Thing | null): { x: number; y: number } | null {
  for (let i = 0; i < 80; i++) {
    const y = rng.between(minY, maxY);
    const [lo, hi] = rowAt(y, r);
    if (hi <= lo) continue;
    const x = rng.between(lo, hi);
    if (!overlaps(placed, x, y, r) && !(clear && inCorridor(clear, x, y, r))) return { x, y };
  }
  return null;
}

function sackPrize(rng: Random, level: number): SackPrize {
  const roll = rng.fraction();
  if (roll < SACK.coinsChance) {
    const low = SACK.coinsLow + level * SACK.coinsPerLevel;
    return { coins: low + rng.int(low + 1) };
  }
  if (roll < SACK.coinsChance + SACK.secondsChance) return { seconds: SACK.seconds };
  return { boost: SACK_BOOST_IDS[rng.int(SACK_BOOST_IDS.length)] };
}

function buildField(level: number, rng: Random): Thing[] {
  const spec = levelSpec(level);
  const things: Thing[] = [];
  const add = (t: Omit<Thing, 'id'>) => things.push({ id: things.length, ...t });
  const bottom = (r: number) => FIELD_H - r - 6;

  // The Heart Diamond first, low and near the middle, with a clear line down to it that nothing else is buried in,
  // and big rocks guarding both sides of that line just above it.
  let guards = 0;
  let clear: Thing | null = null;
  if (spec.gems[GEMS.length - 1]) {
    const d = GEMS[GEMS.length - 1];
    const y = rng.between(d.minY, bottom(d.r));
    const x = PIVOT.x + rng.between(-150, 150);
    add({ kind: 'gem', gem: d.id, x, y, r: d.r });
    clear = things[0];
    for (let g = 0; g < DIAMOND_GUARDS; g++) {
      const side = g % 2 === 0 ? -1 : 1;
      const gy = y - rng.between(70, 110);
      const lineX = PIVOT.x + ((x - PIVOT.x) * (gy - PIVOT.y)) / (y - PIVOT.y);
      const gx = lineX + side * (ROCKS.big.r + CLAW_R + DIAMOND_CORRIDOR + rng.between(4, 30));
      if (!overlaps(things, gx, gy, ROCKS.big.r)) {
        add({ kind: 'rock', rock: 'big', x: gx, y: gy, r: ROCKS.big.r });
        guards++;
      }
    }
  }
  // Rarest gems next, so they get the deep spots.
  for (let i = Math.min(spec.gems.length, GEMS.length - 1) - 1; i >= 0; i--) {
    const g = GEMS[i];
    for (let n = 0; n < spec.gems[i]; n++) {
      const at = spot(rng, things, g.r, g.minY, bottom(g.r), clear);
      if (at) add({ kind: 'gem', gem: g.id, ...at, r: g.r });
    }
  }
  for (const [size, count] of [['big', spec.bigRocks - guards], ['small', spec.smallRocks]] as const) {
    const r = ROCKS[size].r;
    for (let n = 0; n < count; n++) {
      const at = spot(rng, things, r, GROUND_Y + 20, bottom(r), clear);
      if (at) add({ kind: 'rock', rock: size, ...at, r });
    }
  }
  for (let n = 0; n < spec.sacks; n++) {
    const at = spot(rng, things, SACK_R, 200, bottom(SACK_R), clear);
    if (at) add({ kind: 'sack', sack: sackPrize(rng, level), ...at, r: SACK_R });
  }
  const kinds = GEMS.slice(0, Math.min(level, GEMS.length - 1));
  for (let n = 0; n < spec.crabs; n++) {
    for (let tries = 0; tries < 40; tries++) {
      const y = rng.between(300, bottom(CRAB_R));
      const [lo, hi] = rowAt(y, CRAB_R);
      const walk = rng.between(150, 300);
      if (hi - lo < walk) continue;
      const xMin = rng.between(lo, hi - walk);
      if (overlaps(things, xMin, y, CRAB_R, xMin + walk)) continue;
      // Crabs carry the rarer gems of the level more often than the common ones.
      const gem = rng.fraction() < CRAB_GEM_CHANCE ? kinds[Math.max(rng.int(kinds.length), rng.int(kinds.length))].id : undefined;
      const crab: Crab = { xMin, xMax: xMin + walk, speed: rng.between(CRAB_SPEED[0], CRAB_SPEED[1]), phase: rng.between(0, 2 * walk), gem };
      add({ kind: 'crab', crab, x: xMin, y, r: CRAB_R });
      break;
    }
  }
  return things;
}

/** Gem value buried in a field (crabs' gems not counted). */
export function fieldValue(things: readonly Thing[]): number {
  let total = 0;
  for (const t of things) if (t.kind === 'gem' && t.gem) total += t.value ?? gemOf(t.gem).value;
  return total;
}

/** Can the claw reach the Heart Diamond without touching anything else first (crabs aside), at DIAMOND_OPENING degrees or more? */
export function diamondReachable(things: readonly Thing[]): boolean {
  const still = things.filter((t) => t.kind !== 'crab');
  let open = 0;
  for (let d = -MAX_DEGREE; d <= MAX_DEGREE; d++) if (firstHit(still, d)?.thing.gem === 'heartDiamond') open++;
  return open >= DIAMOND_OPENING;
}

function fieldOk(level: number, things: readonly Thing[]): boolean {
  const spec = levelSpec(level);
  const gems = things.filter((t) => t.kind === 'gem').length;
  if (gems !== spec.gems.reduce((a, b) => a + b, 0)) return false;
  if (level === LAST_LEVEL) return diamondReachable(things);
  return fieldValue(things) >= FIELD_VALUE_MARGIN * spec.target;
}

/** Which rare gem (if any) turns up on a go with this seed: one roll, so each gem's chance is its real chance on a go. */
export function rareFor(seed: number): RareId | null {
  const roll = makeRandom(mixSeed(seed, STREAM.rare)).fraction();
  let upTo = 0;
  for (let i = RARE_GEMS.length - 1; i >= 0; i--) {
    upTo += RARE_GEMS[i].chance;
    if (roll < upTo) return RARE_GEMS[i].id;
  }
  return null;
}

/**
 * Buries the go's rare gem (if one turned up) somewhere the claw can reach, clear of everything else and of the line down
 * to the Heart Diamond. Its own random stream, so the rest of the field is exactly as it would be without it.
 */
function addRare(things: Thing[], seed: number): Thing[] {
  const id = rareFor(seed);
  if (!id) return things;
  const g = gemOf(id);
  const rng = makeRandom(mixSeed(seed, STREAM.rare + 1));
  const clear = things.find((t) => t.gem === 'heartDiamond') ?? null;
  // Near the bottom; if the deep rock is too full, a little higher (never above the middle).
  const at = spot(rng, things, g.r, g.minY, FIELD_H - g.r - 6, clear) ?? spot(rng, things, g.r, 380, FIELD_H - g.r - 6, clear);
  return at ? [...things, { id: things.length, kind: 'gem', gem: id, ...at, r: g.r }] : things;
}

/**
 * Buries a cavern's monsters (Monster Dig, levels 11 to 20), after everything else and from their own random stream, so
 * the gems, rocks and sacks are made exactly as on any level. Common ones sit still, uncommon and rare ones walk, and
 * the rarest pop out and burrow away again. The Monster Lure makes the rarer tiers likelier.
 */
function addMonsters(things: Thing[], level: number, seed: number, lure: boolean): Thing[] {
  const cavern = levelSpec(level).cavern;
  if (!cavern) return things;
  const rng = makeRandom(mixSeed(seed, STREAM.monster));
  const out = [...things];
  const bottom = (r: number) => FIELD_H - r - 6;
  for (let n = 0; n < cavern.monsters; n++) {
    const m = rollMonster(rng, level, lure);
    const rule = TIER_RULES[m.tier];
    const r = rule.r;
    // Rarer monsters live deeper.
    const minY = 200 + 60 * ['common', 'uncommon', 'rare', 'giant', 'ultra'].indexOf(m.tier);
    const monster: Monster = { species: m.species, tier: m.tier, shiny: m.shiny };
    const move = rule.move;
    if (move !== 'still' && 'walk' in move) {
      for (let tries = 0; tries < 40; tries++) {
        const y = rng.between(minY, bottom(r));
        const [lo, hi] = rowAt(y, r);
        const walk = rng.between(120, 240);
        if (hi - lo < walk) continue;
        const xMin = rng.between(lo, hi - walk);
        if (overlaps(out, xMin, y, r, xMin + walk)) continue;
        const crab: Crab = { xMin, xMax: xMin + walk, speed: rng.between(move.walk[0], move.walk[1]), phase: rng.between(0, 2 * walk) };
        out.push({ id: out.length, kind: 'monster', monster, crab, x: xMin, y, r });
        break;
      }
      if (out[out.length - 1]?.monster === monster) continue;
      // No room to walk: it sits still instead.
    }
    if (move !== 'still' && 'pop' in move) monster.pop = { ...move.pop, phase: rng.int(move.pop.on + move.pop.off) };
    const at = spot(rng, out, r, minY, bottom(r), null) ?? spot(rng, out, r, GROUND_Y + 20, bottom(r), null);
    if (at) out.push({ id: out.length, kind: 'monster', monster, ...at, r });
  }
  return out;
}

/**
 * Buries a bed's fossils (Fossil Dig, levels 21 to 30), after everything else and from their own random stream, so the
 * rest of the field is made exactly as on any level. Rarer bones lie deeper. Bed 10 also gets its Megalodon bone, deep down.
 */
function addFossils(things: Thing[], level: number, seed: number): Thing[] {
  const bed = levelSpec(level).bed;
  if (!bed) return things;
  const rng = makeRandom(mixSeed(seed, STREAM.fossil));
  const out = [...things];
  const bottom = (r: number) => FIELD_H - r - 6;
  if (bed.goal.megalodon) {
    const r = MEGALODON_DEEP.r;
    const fossil: Fossil = { bone: boneId('megalodon', 1 + rng.int(12)), tier: 'super', deep: true };
    const at = spot(rng, out, r, MEGALODON_DEEP.minY, bottom(r), null) ?? spot(rng, out, r, 420, bottom(r), null);
    if (at) out.push({ id: out.length, kind: 'fossil', fossil, ...at, r });
  }
  const rolled = Array.from({ length: bed.fossils }, () => rollFossil(rng, level));
  // A bed that asks for a rarer bone always buries at least one.
  const need = bed.goal.atLeast;
  if (need && !rolled.some((f) => f.bone !== AMMONITE && FOSSIL_TIERS.indexOf(f.tier) >= FOSSIL_TIERS.indexOf(need))) rolled[0] = rollFossil(rng, level, need);
  for (const fossil of rolled) {
    const r = fossilRule(fossil).r;
    const at = spot(rng, out, r, FOSSIL_MIN_Y[fossil.tier], bottom(r), null) ?? spot(rng, out, r, GROUND_Y + 20, bottom(r), null);
    if (at) out.push({ id: out.length, kind: 'fossil', fossil, ...at, r });
  }
  return out;
}

/**
 * Buries the go's Rare Bone Book find (if one turned up), deep and clear of everything else, after the fossils and from
 * its own random stream, so the rest of the field is exactly as it was before the book.
 */
function addRareFind(things: Thing[], level: number, seed: number): Thing[] {
  if (!levelSpec(level).bed) return things;
  const rng = makeRandom(mixSeed(seed, STREAM.rareFind));
  const find = rareFindFor(rng.fraction(), level);
  if (!find) return things;
  const fossil: Fossil = { bone: find.id, tier: FIND_AS_FOSSIL[find.tier], find: true };
  const r = find.r;
  const bottom = FIELD_H - r - 6;
  const at = spot(rng, things, r, find.minY, bottom, null) ?? spot(rng, things, r, 380, bottom, null);
  return at ? [...things, { id: things.length, kind: 'fossil', fossil, ...at, r }] : things;
}

/** The nearest two flat walks (or still spots) of two things come within `gap` of touching? */
function near(a: Thing, x: number, y: number, r: number, gap: number): boolean {
  const ax = Math.max(a.x, Math.min(x, a.crab ? a.crab.xMax : a.x));
  const ddx = ax - x;
  const ddy = a.y - y;
  const need = a.r + r + gap;
  return ddx * ddx + ddy * ddy < need * need;
}

/**
 * Buries an asteroid level's space finds (Asteroid Mine, levels 31 to 40) after everything else and from their own random
 * stream (STREAM.space), so every other level's field is made exactly as before. Orbit rings (a big rock with small rocks
 * and a find spinning round it) come first, then the rest of the finds, rarer ones deeper. Level 40 also gets the Star
 * Heart deep in the middle: the line down to it is cleared, and big rocks orbit round it, so the claw drops through a gap.
 */
function addSpace(things: Thing[], level: number, seed: number): Thing[] {
  const spec = levelSpec(level).asteroid;
  if (!spec) return things;
  const rng = makeRandom(mixSeed(seed, STREAM.space));
  let out = [...things];
  let next = things.reduce((n, t) => Math.max(n, t.id + 1), 0);
  const add = (t: Omit<Thing, 'id'>) => out.push({ id: next++, ...t } as Thing);
  const bottom = (r: number) => FIELD_H - r - 6;
  // Room kept for each ring's sweep, so nothing is buried where the ring turns.
  const rings: Thing[] = [];
  let clear: Thing | null = null;
  if (spec.heart) {
    const r = STAR_HEART_DEEP.r;
    const ringR = HEART_RING.radius + ROCKS.big.r;
    // Deep, but with room for its ring of big rocks above the bottom.
    const y = rng.between(STAR_HEART_DEEP.minY, bottom(ringR));
    const x = PIVOT.x + rng.between(-120, 120);
    const heart = { id: -1, kind: 'space' as const, x, y, r };
    out = out.filter((t) => !inCorridor(heart, t.x, t.y, t.r) && !near(t, x, y, ringR, GAP));
    add({ kind: 'space', space: { id: STAR_HEART, tier: 'super', deep: true }, x, y, r });
    clear = out[out.length - 1];
    const dir = rng.fraction() < 0.5 ? -1 : 1;
    const speed = dir * rng.between(HEART_RING.speed[0], HEART_RING.speed[1]);
    const start = rng.between(0, 3600);
    for (let i = 0; i < HEART_RING.rocks; i++) {
      const move: Move = { kind: 'orbit', cx: x, cy: y, radius: HEART_RING.radius, deg: start + (i * 3600) / HEART_RING.rocks, speed };
      add({ kind: 'rock', rock: 'big', ...moveAt(move, 0), r: ROCKS.big.r, move });
    }
    rings.push({ id: -2, kind: 'rock', x, y, r: ringR });
  }
  const rolled = Array.from({ length: spec.finds }, () => rollSpace(rng, level));
  // A level that asks for a rarer find always buries at least one.
  const need = spec.goal.atLeast;
  if (need && !rolled.some((f) => f.id !== 'shootingStar' && SPACE_TIERS.indexOf(f.tier) >= SPACE_TIERS.indexOf(need))) rolled[0] = rollSpace(rng, level, need);
  for (let k = 0; k < spec.orbits; k++) {
    // A ring needs a wide round space, inside the claw's reach all the way round: it takes the first spot clear of
    // other rings, and anything buried there before is cleared away.
    const sweep = ORBIT.radius + ROCKS.small.r;
    let at: { x: number; y: number } | null = null;
    for (let i = 0; i < 60 && !at; i++) {
      const y = rng.between(GROUND_Y + sweep + 10, bottom(sweep));
      const [lo, hi] = rowAt(y - sweep, 4);
      if (hi - lo <= 2 * sweep) continue;
      const x = rng.between(lo + sweep, hi - sweep);
      if (!overlaps(rings, x, y, sweep)) at = { x, y };
    }
    if (!at) continue;
    const c = at;
    out = out.filter((t) => !near(t, c.x, c.y, sweep, GAP));
    add({ kind: 'rock', rock: 'big', ...at, r: ROCKS.big.r });
    const dir = rng.fraction() < 0.5 ? -1 : 1;
    const speed = dir * rng.between(ORBIT.speed[0], ORBIT.speed[1]);
    const start = rng.between(0, 3600);
    const members = ORBIT.rocks + (rolled.length ? 1 : 0);
    for (let i = 0; i < members; i++) {
      const move: Move = { kind: 'orbit', cx: at.x, cy: at.y, radius: ORBIT.radius, deg: start + (i * 3600) / members, speed };
      if (i === ORBIT.rocks) {
        const space = rolled.shift()!;
        add({ kind: 'space', space, ...moveAt(move, 0), r: spaceRule(space).r, move });
      } else add({ kind: 'rock', rock: 'small', ...moveAt(move, 0), r: ROCKS.small.r, move });
    }
    rings.push({ id: -3 - k, kind: 'rock', ...at, r: sweep });
  }
  for (const space of rolled) {
    const r = spaceRule(space).r;
    const at = spot(rng, [...out, ...rings], r, SPACE_MIN_Y[space.tier], bottom(r), clear) ?? spot(rng, [...out, ...rings], r, GROUND_Y + 20, bottom(r), clear);
    if (at) add({ kind: 'space', space, ...at, r });
  }
  return out;
}

/**
 * Sets the things on an asteroid level moving, from their own random stream (STREAM.drift): meteor showers knock the
 * loose small rocks about (each shower's spot fixed now), the finds slide towards the black hole on Black Hole Edge, and
 * a share of the loose things drift slowly in a little box. Things in an orbit ring already move.
 */
function addDrift(things: Thing[], level: number, seed: number): Thing[] {
  const spec = levelSpec(level).asteroid;
  if (!spec) return things;
  const rng = makeRandom(mixSeed(seed, STREAM.drift));
  const bottom = (r: number) => FIELD_H - r - 6;
  const inside = (x: number, y: number, r: number) => {
    const cy = Math.max(GROUND_Y + r, Math.min(bottom(r), y));
    const [lo, hi] = rowAt(cy, r);
    return { x: Math.max(lo, Math.min(hi, x)), y: cy };
  };
  return things.map((t) => {
    if (t.move || t.crab || t.space?.deep) return t;
    if (spec.showers && t.kind === 'rock' && t.rock === 'small') {
      const at = [t.x, t.y];
      let x = t.x, y = t.y;
      for (let n = 0; n < SHOWERS_KEPT; n++) {
        ({ x, y } = inside(x + rng.between(-KNOCK.dx, KNOCK.dx), y + rng.between(-KNOCK.dy, KNOCK.dy), t.r));
        at.push(x, y);
      }
      return { ...t, move: { kind: 'knock', at } };
    }
    if (spec.pull && t.kind === 'space') {
      const dx = PULL.x - t.x, dy = PULL.y - t.y;
      const d = Math.sqrt(dx * dx + dy * dy);
      const stop = rng.between(PULL.stop[0], PULL.stop[1]) + t.r;
      const v = rng.between(PULL.speed[0], PULL.speed[1]);
      if (d <= stop) return t;
      return { ...t, move: { kind: 'pull', x: t.x, y: t.y, ux: dx / d, uy: dy / d, v, far: d - stop } };
    }
    const loose = t.kind === 'gem' || t.kind === 'sack' || t.kind === 'space' || (t.kind === 'rock' && t.rock === 'small');
    if (!spec.drift || !loose || rng.fraction() >= spec.drift.share) return t;
    const dx = rng.between(30, 90), dy = rng.between(8, 30);
    const v = rng.between(spec.drift.speed[0], spec.drift.speed[1]);
    const side = t.x < PIVOT.x ? PIVOT.x - t.x : t.x - PIVOT.x;
    const yMin = Math.min(t.y, Math.max(GROUND_Y + t.r, t.y - dy, PIVOT.y + side / REACH_SLOPE)), yMax = Math.min(bottom(t.r), t.y + dy);
    // The narrowest row the box reaches (higher up is narrower), so it never drifts out of the claw's reach.
    const [lo, hi] = rowAt(yMin, t.r);
    const xMin = Math.max(lo, Math.min(t.x, t.x - dx)), xMax = Math.min(hi, Math.max(t.x, t.x + dx));
    const sx = Math.max(xMin, Math.min(xMax, t.x)), sy = Math.max(yMin, Math.min(yMax, t.y));
    const wx = 2 * (xMax - xMin), wy = 2 * (yMax - yMin);
    const px = rng.fraction() < 0.5 ? sx - xMin : wx - (sx - xMin);
    const py = rng.fraction() < 0.5 ? sy - yMin : wy - (sy - yMin);
    const move: Move = { kind: 'drift', xMin, xMax, yMin, yMax, vx: v, vy: v * rng.between(0.2, 0.5), px, py };
    return { ...t, ...moveAt(move, 0), move };
  });
}

/** Meteor showers each knocked rock has a spot for (more than any level could last). */
const SHOWERS_KEPT = 30;

/**
 * A boss fight's field (levels 101 to 104), from the fight's own streams (STREAM.boss, STREAM.kick): the boss tunnelling
 * side to side near the bottom, its 3 weak spots on different anchors, a few small rocks lying in the field, and the rocks
 * it will kick up (one batch every `kickEvery` seconds, each landing above the boss within the claw's reach).
 */
function makeBossField(level: number, seed: number): Thing[] {
  const spec = levelSpec(level);
  const b = spec.boss!;
  const rng = makeRandom(mixSeed(seed, STREAM.boss));
  const things: Thing[] = [];
  const add = (t: Omit<Thing, 'id'>) => things.push({ id: things.length, ...t } as Thing);
  const patrol: Patrol = { xMin: b.xMin, xMax: b.xMax, y: b.y, speed: b.speed, phase: rng.between(0, 2 * (b.xMax - b.xMin)) };
  add({ kind: 'boss', patrol, ...patrolAt(patrol, 0), r: b.r });
  const anchors: number[] = [];
  while (anchors.length < SPOTS) {
    const a = rng.int(ANCHORS.length);
    if (!anchors.includes(a)) anchors.push(a);
  }
  for (const anchor of anchors) {
    const weak: WeakSpot = { patrol, anchor, ...anchorAt(b, anchor) };
    add({ kind: 'spot', spot: weak, ...spotAt(weak, 0), r: b.spot });
  }
  // Rocks are kept clear of the boss's whole tunnel, so they never sit on top of it.
  const top = b.y - b.r - b.spot - ROCKS.small.r - 12;
  for (let n = 0; n < b.rocks; n++) {
    const at = spot(rng, things.filter((t) => t.kind === 'rock'), ROCKS.small.r, GROUND_Y + 60, top, null);
    if (at) add({ kind: 'rock', rock: 'small', ...at, r: ROCKS.small.r });
  }
  const kicks = makeRandom(mixSeed(seed, STREAM.kick));
  const every = b.kickEvery * TICKS_PER_SECOND;
  const last = spec.seconds * TICKS_PER_SECOND - KICK_FLIGHT;
  for (let at = every; at <= last; at += every) {
    const from = patrolAt(patrol, at);
    for (let n = 0; n < b.kick; n++) {
      const y = kicks.between(GROUND_Y + 80, top);
      const [lo, hi] = rowAt(y, ROCKS.small.r);
      const x = Math.max(lo, Math.min(hi, from.x + kicks.between(-260, 260)));
      const kick: Kick = { at, fx: from.x, fy: from.y - b.r, x, y };
      add({ kind: 'rock', rock: 'small', kick, x, y, r: ROCKS.small.r });
    }
  }
  return things;
}

/** The field for a level from its seed. Tries the next seed in line until every gem fits and the level can be passed. */
export function makeField(level: number, seed: number, lure = false): Thing[] {
  if (levelSpec(level).boss) return makeBossField(level, seed);
  let things: Thing[] = [];
  for (let attempt = 0; attempt < 60; attempt++) {
    things = buildField(level, makeRandom(mixSeed(seed, STREAM.field + attempt)));
    if (fieldOk(level, things)) break;
  }
  return addDrift(addSpace(addRareFind(addFossils(addMonsters(addRare(things, seed), level, seed, lure), level, seed), level, seed), level, seed), level, seed);
}

/** The space finds buried in a field (Asteroid Mine). */
export const spaceIn = (things: readonly Thing[]): Thing[] => things.filter((t) => t.kind === 'space');

/** The Rare Bone Book find buried in a field, if there is one. */
export const findIn = (things: readonly Thing[]): Thing | undefined => things.find((t) => t.kind === 'fossil' && t.fossil?.find);

/** The fossils buried in a field. */
export const fossilsIn = (things: readonly Thing[]): Thing[] => things.filter((t) => t.kind === 'fossil');

/** The monsters buried in a field. */
export const monstersIn = (things: readonly Thing[]): Thing[] => things.filter((t) => t.kind === 'monster');

/** The rare gem buried in a field, if there is one. */
export const rareIn = (things: readonly Thing[]): Thing | undefined => things.find((t) => t.kind === 'gem' && RARE_GEMS.some((g) => g.id === t.gem));

/**
 * The guided first go's field: level 1 with a big quartz straight below and nothing in the way, so wherever the slow,
 * narrow swing is when the pupil presses Drop, the claw catches it.
 */
export function makeStarterField(seed: number): Thing[] {
  const q = STARTER.quartz;
  // Anything within this slope of straight down, above the quartz's bottom, could get in the way.
  const wedge = 0.45;
  const kept = makeField(1, seed).filter((t) => {
    const dx = t.x - q.x;
    const dy = t.y - q.y;
    const need = t.r + q.r + GAP;
    if (dx * dx + dy * dy < need * need) return false;
    const side = t.x - PIVOT.x < 0 ? PIVOT.x - t.x : t.x - PIVOT.x;
    return !(t.y < q.y + q.r + t.r && side - t.r < wedge * (t.y - PIVOT.y) + CLAW_R);
  });
  return [{ id: 0, kind: 'gem', gem: 'quartz', value: q.value, x: q.x, y: q.y, r: q.r }, ...kept.map((t, i) => ({ ...t, id: i + 1 }))];
}
