/**
 * One level of Diamond Drop as a pure, seeded state machine (docs/DIAMOND-PLAN.md, sections 3 and 5).
 *
 * `startLevel` makes the level from its seed; `step` moves it on one tick (with the pupil pressing Drop or Finish, or
 * not); when a gem slips the level waits on a Hold on! question, and `answer` gives it the server's mark. `playLevel`
 * replays a whole recorded level from `(level, seed, drops, boosts, marks)`, which is how the server checks a result.
 * While playing only + − × ÷ are used, with the fixed angle table, so every browser and the server agree exactly.
 * Slips come only from the seed and the catch number; the outcome only from the mark for each question slot.
 */
import {
  DIAMOND_COINS, DIAMOND_SLIPS, EXTRA_TIME_SECONDS, FALL_DISTANCE, FIELD_H, FIELD_W, GEMS, LAST_LEVEL, LUCKY_CHARM,
  PIVOT, REEL_SPEED, ROCKS, SHOOT_SPEED, SLIP_AT, STARTER, STAR_TWO_SECONDS, STRONG_WINCH, SWING_RANGE, SWING_SPEED,
  TICKS_PER_SECOND, CLAW_R, LOW_GRAVITY, gemOf, isAsteroid, isBoss, isBed, isCavern, levelSpec, questionCap, type BoostId, type GemId, type Weight,
} from './config';
import { STAR_HEART_WOBBLES, spaceGoalMet, spaceRule, type Found } from './space';
import { MEGALODON_CRACKS, bedGoalMet, fossilRule, type Dug } from './fossils';
import { SHINY_WRIGGLE, TIER_RULES, ULTRA_WRIGGLES, goalMet as cavernGoalMet, monsterCoins, type Caught } from './caverns';
import { direction, makeField, makeStarterField, shownAt, thingAt, type Thing } from './field';
import { anchorAt, fightCoins, nextAnchor, spotAt } from './bosses';
import { STREAM, makeRandom, mixSeed } from './random';
import { petPowers, sniffTargets } from './pets';
import { JEWEL_PERK_PERCENT } from './jeweller';

export type Phase = 'swing' | 'out' | 'reel' | 'question' | 'done';

/** A slip on the way up, and what happened. */
export interface Slip {
  /** The Hold on! question slot it used (0, 1, 2 …). */
  slot: number;
  /** Which catch of the level it was (0 is the first). */
  catchNo: number;
  /** The gem that slipped (a wriggling monster: none, see `monster`). */
  gem?: GemId;
  /** The monster that wriggled (Monster Dig). */
  monster?: Caught;
  /** The fossil that cracked (Fossil Dig): its bone id. */
  fossil?: string;
  /** The space find that wobbled loose (Asteroid Mine): its id. */
  space?: string;
  /** A Strike! on a boss's weak spot (boss fights): `held` is a hit. */
  strike?: true;
  tick: number;
  /** How far out the claw was when it slipped. */
  length: number;
  held: boolean;
  /** Where a dropped gem landed. */
  landed?: { x: number; y: number };
}

/** One drop of the claw, for the screen to animate. */
export interface Shot {
  /** The tick Drop was pressed. */
  tick: number;
  degree: number;
  /** The tick the claw touched something or reached the edge, and how far out it was. */
  turnTick: number;
  length: number;
  /** What it grabbed (its id in the field), or null for an empty claw. */
  grabbed: number | null;
  kind: Thing['kind'] | null;
  /** The gem it carried up (a crab's gem too). */
  gem?: GemId;
  /** The tick it was back at the top (or the level ended). */
  endTick: number;
  /** Banked: value counted towards the target. Coins: what it paid. */
  banked: number;
  coins: number;
  /** A rock turned to dust by the Rock Blaster. */
  blasted?: boolean;
  /** The monster it carried up (Monster Dig). */
  monster?: Caught;
  /** The Monster Net caught this one's first wriggle. */
  netted?: boolean;
  /** The fossil it brought up (Fossil Dig): its bone id. */
  fossil?: string;
  /** The Fossil Brush saved this one's first crack. */
  brushed?: boolean;
  /** The space find it brought up (Asteroid Mine): its id. */
  space?: string;
  /** The Tractor Beam saved this one's first wobble. */
  beamed?: boolean;
  /** Boss fights: the claw bonked off the boss's body, or struck a weak spot (a hit, a miss, or a hit past the question cap). */
  bonk?: boolean;
  strike?: 'hit' | 'miss' | 'free';
}

export interface LevelState {
  level: number;
  seed: number;
  /** The seed the buried field (gems, rare gem, rocks, sacks, crabs, monsters) was made from. */
  field: number;
  boosts: readonly BoostId[];
  starter: boolean;
  things: Thing[];
  /** Ids of things still buried. */
  buried: Set<number>;
  tick: number;
  /** The tick the level ends (extra time and sacks move it). */
  endTick: number;
  phase: Phase;
  /** The claw's swing, in tenths of a degree, and which way it's going. */
  swing: number;
  swingDir: 1 | -1;
  starterSwing: boolean;
  degree: number;
  length: number;
  grabbed: Thing | null;
  /** What the claw is carrying up, if anything worth something. */
  carrying: GemId | null;
  /** The monster the claw is carrying up (Monster Dig). */
  carryingMonster: Caught | null;
  /** The fossil the claw is carrying up (Fossil Dig): its bone id. */
  carryingFossil: string | null;
  /** The space find the claw is carrying up (Asteroid Mine): its id. */
  carryingSpace: string | null;
  weight: Weight;
  /** Lengths at which the current catch will slip, highest first. */
  slipsDue: number[];
  catchNo: number;
  slotsUsed: number;
  /** The slot the level is waiting on an answer for. */
  waitingSlot: number | null;
  blasterLeft: boolean;
  netLeft: boolean;
  brushLeft: boolean;
  beamLeft: boolean;
  /** Monsters brought up (Monster Dig). */
  monsters: Caught[];
  /** Fossils brought up (Fossil Dig). */
  fossils: Dug[];
  /** Space finds brought up (Asteroid Mine). */
  space: Found[];
  /** Boss fights: hits landed on weak spots (free ones too), hits past the question cap, weak spots touched, and the spot waiting on a Strike! question. */
  bossHits: number;
  freeHits: number;
  strikes: number;
  strikeSpot: number | null;
  banked: number;
  coins: number;
  passTick: number | null;
  /** Ticks left on the clock when the level was passed (before any later sack seconds). */
  leftAtPass: number;
  caught: Partial<Record<GemId, number>>;
  freeBoost: BoostId | null;
  shots: Shot[];
  slips: Slip[];
  /** The riding pet's level for this go (0: no pet), from the save at levelStart (docs/DIAMOND-PET-PLAN.md). */
  pet: number;
  /** Buried things the pet sniffed out: they glow for the first few seconds (looks only). */
  sniffed: number[];
  /** A worn 3-sparkle jewel for this go (Jeweller's Bench), from the save at levelStart. */
  jewel: boolean;
  /** Extra coins on gems from perks so far (the pet's Lucky Paw, a worn 3-sparkle jewel). */
  bonusCoins: number;
}

export interface LevelResult {
  level: number;
  seed: number;
  /** Gem value banked (towards the target). */
  banked: number;
  /** Coins this level paid (before the replay share: see progress.ts). */
  coins: number;
  passed: boolean;
  stars: 0 | 1 | 2 | 3;
  /** Ticks left on the clock when the level ended. */
  ticksLeft: number;
  /** Gems brought up, by kind. */
  caught: Partial<Record<GemId, number>>;
  /** Monsters brought up (Monster Dig; empty on other levels). */
  monsters: Caught[];
  /** Fossils brought up (Fossil Dig; empty on other levels). Missing in results from before the Fossil Dig. */
  fossils?: Dug[];
  /** Space finds brought up (Asteroid Mine; empty on other levels). Missing in results from before the Asteroid Mine. */
  space?: Found[];
  diamond: boolean;
  /** Boss fights only: hits landed (free ones past the question cap too), of the boss's health. */
  boss?: { hits: number; free: number; health: number; /** Ticks left on the clock at the winning hit. */ left: number };
  /** Hold on! questions used (Strike! questions too), and how many were held (or hit). */
  questions: number;
  held: number;
  slips: Slip[];
  shots: Shot[];
  /** A free boost for the next level, from a mystery sack. */
  freeBoost: BoostId | null;
  /** The tick the level ended. */
  endTick: number;
  /** Coins the gem perks added (the pet's Lucky Paw, a worn 3-sparkle jewel; already in `coins`). Only on goes with a pet or a sparkly jewel. */
  perkCoins?: number;
}

/** Perks that add coins to gems. Every perk's percent is added up first. */
export interface GemPerks {
  /** The riding pet's level (Lucky Paw at level 5: +10%). */
  pet?: number;
  /** A worn 3-sparkle jewel (Jeweller's Bench: +5%). */
  jewel?: boolean;
}

/** Every gem perk's percent, added up (0: none). */
export const gemPerkPercent = (perks: GemPerks): number =>
  petPowers(perks.pet ?? 0).gemBonusPercent + (perks.jewel ? JEWEL_PERK_PERCENT : 0);

/**
 * The extra coins `value` worth of gems pays, from every perk together (the pet's Lucky Paw +10%, a worn 3-sparkle jewel
 * +5%), rounded down once. A go works it out on all the gem value banked so far, so small gems add up too (`bank`).
 * The one place gem coin bonuses are worked out, so the browser and the server's replay agree.
 */
export function gemBonusCoins(value: number, perks: GemPerks): number {
  const percent = gemPerkPercent(perks);
  return percent > 0 && value > 0 ? Math.floor((value * percent) / 100) : 0;
}

const has = (s: LevelState, b: BoostId) => s.boosts.includes(b);

/**
 * `field` is the seed of what's buried. It is the go's own seed unless the pupil left an earlier go of this level
 * unfinished: then the same field comes back (server.ts), so leaving and coming in again can't fish for rare gems.
 */
export function startLevel(level: number, seed: number, boosts: readonly BoostId[] = [], starter = false, field = seed, pet = 0, jewel = false): LevelState {
  const spec = levelSpec(level);
  const isStarter = starter && level === 1;
  const things = isStarter ? makeStarterField(field) : makeField(level, field, boosts.includes('monsterLure'));
  // The pet's Dig Buddy adds seconds; its Sniff only reads the field, so the field is the same with or without a pet.
  // A boss fight is the same for everyone: the pet rides along, but no Dig Buddy, Sniff or gem perks (no gems there anyway).
  const fight = isBoss(level);
  const seconds = spec.seconds + (boosts.includes('extraTime') ? EXTRA_TIME_SECONDS : 0) + (fight ? 0 : petPowers(pet).extraSeconds);
  return {
    level, seed, field, boosts: [...new Set(boosts)], starter: isStarter, things,
    buried: new Set(things.map((t) => t.id)),
    tick: 0, endTick: seconds * TICKS_PER_SECOND, phase: 'swing',
    swing: 0, swingDir: 1, starterSwing: isStarter, degree: 0, length: 0,
    grabbed: null, carrying: null, carryingMonster: null, carryingFossil: null, carryingSpace: null, weight: 'empty', slipsDue: [], catchNo: 0, slotsUsed: 0, waitingSlot: null,
    blasterLeft: boosts.includes('rockBlaster'), netLeft: boosts.includes('monsterNet'), brushLeft: boosts.includes('fossilBrush'), beamLeft: boosts.includes('tractorBeam'), monsters: [], fossils: [], space: [], bossHits: 0, freeHits: 0, strikes: 0, strikeSpot: null, banked: 0, coins: 0, passTick: null, leftAtPass: 0, caught: {}, freeBoost: null,
    shots: [], slips: [], pet, sniffed: fight ? [] : sniffTargets(things, pet), jewel: jewel && !fight, bonusCoins: 0,
  };
}

/** The claw's angle now, in whole degrees (0 straight down, positive to the right). */
export const clawDegree = (s: LevelState) => (s.swing - (s.swing % 10)) / 10;

/** Has the level's goal been met (the target; on the last level the Heart Diamond; in a cavern or bed its own goal)? */
function goalMet(s: LevelState): boolean {
  const { cavern, bed, asteroid, boss } = levelSpec(s.level);
  if (boss) return s.bossHits >= boss.health;
  if (asteroid) return spaceGoalMet(asteroid.goal, s.space);
  if (cavern) return cavernGoalMet(cavern.goal, s.monsters);
  if (bed) return bedGoalMet(bed.goal, s.fossils);
  return s.level === LAST_LEVEL ? (s.caught.heartDiamond ?? 0) > 0 : s.banked >= levelSpec(s.level).target;
}

function swingOn(s: LevelState) {
  const range = s.starterSwing ? STARTER.swingRange : SWING_RANGE;
  s.swing += s.swingDir * (s.starterSwing ? STARTER.swingSpeed : SWING_SPEED);
  if (s.swing > range) { s.swing = 2 * range - s.swing; s.swingDir = -1; }
  else if (s.swing < -range) { s.swing = -2 * range - s.swing; s.swingDir = 1; }
}

function reelSpeed(s: LevelState): number {
  const base = REEL_SPEED[s.weight];
  const winched = has(s, 'strongWinch') && s.weight !== 'empty' && s.weight !== 'light' ? base * STRONG_WINCH : base;
  // Low gravity on the asteroids: everything reels up faster.
  return isAsteroid(s.level) ? winched * LOW_GRAVITY : winched;
}

function tip(s: LevelState) {
  const { dx, dy } = direction(s.degree);
  return { x: PIVOT.x + s.length * dx, y: PIVOT.y + s.length * dy };
}

/** The claw touched `t`: grab it, and decide from the seed and the catch number whether (and where) it will slip. */
function grab(s: LevelState, t: Thing) {
  const shot = s.shots[s.shots.length - 1];
  shot.turnTick = s.tick;
  shot.length = s.length;
  shot.grabbed = t.id;
  shot.kind = t.kind;
  s.buried.delete(t.id);
  s.grabbed = t;
  s.phase = 'reel';
  s.slipsDue = [];
  const rng = makeRandom(mixSeed(s.seed, STREAM.catch + s.catchNo));
  s.catchNo++;
  if (s.starterSwing) s.starterSwing = false;
  if (t.kind === 'rock') {
    if (s.blasterLeft) {
      s.blasterLeft = false;
      shot.blasted = true;
      s.weight = 'empty';
    } else s.weight = ROCKS[t.rock!].weight;
    s.carrying = null;
    return;
  }
  if (t.kind === 'sack') {
    s.weight = 'light';
    s.carrying = null;
    return;
  }
  if (t.kind === 'monster' && t.monster) {
    const m = t.monster;
    const rule = TIER_RULES[m.tier];
    s.carrying = null;
    s.carryingMonster = { species: m.species, shiny: m.shiny };
    shot.monster = s.carryingMonster;
    s.weight = rule.weight;
    if (m.tier === 'ultra') s.slipsDue = ULTRA_WRIGGLES.map(([lo, hi]) => s.length * rng.between(lo, hi));
    else if (rng.fraction() < rule.wriggle + (m.shiny ? SHINY_WRIGGLE : 0)) s.slipsDue = [s.length * rng.between(SLIP_AT[0], SLIP_AT[1])];
    // The Monster Net catches the first wriggle of the go.
    if (s.slipsDue.length && s.netLeft) {
      s.netLeft = false;
      s.slipsDue.shift();
      shot.netted = true;
    }
    return;
  }
  if (t.kind === 'fossil' && t.fossil) {
    const f = t.fossil;
    const rule = fossilRule(f);
    s.carrying = null;
    s.carryingFossil = f.bone;
    shot.fossil = f.bone;
    s.weight = rule.weight;
    if (f.deep) s.slipsDue = MEGALODON_CRACKS.map(([lo, hi]) => s.length * rng.between(lo, hi));
    else if (rng.fraction() < (has(s, 'luckyCharm') ? rule.crack * LUCKY_CHARM : rule.crack)) s.slipsDue = [s.length * rng.between(SLIP_AT[0], SLIP_AT[1])];
    // The Fossil Brush saves the first crack of the go.
    if (s.slipsDue.length && s.brushLeft) {
      s.brushLeft = false;
      s.slipsDue.shift();
      shot.brushed = true;
    }
    return;
  }
  if (t.kind === 'space' && t.space) {
    const f = t.space;
    const rule = spaceRule(f);
    s.carrying = null;
    s.carryingSpace = f.id;
    shot.space = f.id;
    s.weight = rule.weight;
    if (f.deep) s.slipsDue = STAR_HEART_WOBBLES.map(([lo, hi]) => s.length * rng.between(lo, hi));
    else if (rng.fraction() < (has(s, 'luckyCharm') ? rule.wobble * LUCKY_CHARM : rule.wobble)) s.slipsDue = [s.length * rng.between(SLIP_AT[0], SLIP_AT[1])];
    // The Tractor Beam holds the first wobble of the go.
    if (s.slipsDue.length && s.beamLeft) {
      s.beamLeft = false;
      s.slipsDue.shift();
      shot.beamed = true;
    }
    return;
  }
  const gem = t.kind === 'crab' ? t.crab!.gem : t.gem;
  s.carrying = gem ?? null;
  shot.gem = gem;
  if (!gem) { s.weight = 'light'; return; }
  const g = gemOf(gem);
  s.weight = g.weight;
  if (gem === 'heartDiamond') {
    s.slipsDue = DIAMOND_SLIPS.map(([lo, hi]) => s.length * rng.between(lo, hi));
  } else {
    const chance = has(s, 'luckyCharm') ? g.slip * LUCKY_CHARM : g.slip;
    if (rng.fraction() < chance) s.slipsDue = [s.length * rng.between(SLIP_AT[0], SLIP_AT[1])];
  }
}

/** Bring the claw's load to the top. */
function bank(s: LevelState) {
  const shot = s.shots[s.shots.length - 1];
  const t = s.grabbed;
  shot.endTick = s.tick;
  if (t?.kind === 'sack' && t.sack) {
    const p = t.sack;
    if ('coins' in p) { s.coins += p.coins; shot.coins = p.coins; }
    else if ('seconds' in p) s.endTick += p.seconds * TICKS_PER_SECOND;
    else if (!s.freeBoost) s.freeBoost = p.boost;
  } else if (s.carryingSpace && t?.space) {
    s.space.push({ id: s.carryingSpace });
    const coins = spaceRule(t.space).coins;
    s.coins += coins;
    shot.coins = coins;
  } else if (s.carryingFossil && t?.fossil) {
    s.fossils.push({ bone: s.carryingFossil });
    const coins = fossilRule(t.fossil).coins;
    s.coins += coins;
    shot.coins = coins;
  } else if (s.carryingMonster) {
    const m = s.carryingMonster;
    s.monsters.push(m);
    const coins = monsterCoins(m);
    s.coins += coins;
    shot.coins = coins;
  } else if (s.carrying) {
    const gem = s.carrying;
    const value = t?.kind === 'gem' && t.value !== undefined ? t.value : gemOf(gem).value;
    s.caught[gem] = (s.caught[gem] ?? 0) + 1;
    s.banked += value;
    // Gem perks on everything banked so far, less what earlier gems already paid (rounded down once for the go).
    const bonus = gemBonusCoins(s.banked, { pet: s.pet, jewel: s.jewel }) - s.bonusCoins;
    s.bonusCoins += bonus;
    const coins = value + bonus + (gem === 'heartDiamond' ? DIAMOND_COINS : 0);
    s.coins += coins;
    shot.banked = value;
    shot.coins = coins;
  }
  s.grabbed = null;
  s.carrying = null;
  s.carryingMonster = null;
  s.carryingFossil = null;
  s.carryingSpace = null;
  s.weight = 'empty';
  s.length = 0;
  s.phase = 'swing';
  if (s.passTick === null && goalMet(s)) { s.passTick = s.tick; s.leftAtPass = s.endTick - s.tick; }
  // The last level ends as soon as the Heart Diamond is up, and a boss fight once the claw is back up after the winning hit.
  if ((s.level === LAST_LEVEL || isBoss(s.level)) && goalMet(s)) s.phase = 'done';
}

/**
 * Move the level on one tick. `press` is what the pupil pressed this tick: Drop (only counts while the claw is
 * swinging) or Finish (only once the level is passed, with the claw at the top). Does nothing while a question waits.
 */
export function step(s: LevelState, press: 'drop' | 'finish' | null = null): void {
  if (s.phase === 'done' || s.phase === 'question') return;
  if (s.phase === 'swing') {
    if (press === 'finish' && s.passTick !== null) { s.phase = 'done'; return; }
    if (press === 'drop') {
      s.degree = clawDegree(s);
      s.length = 0;
      s.phase = 'out';
      s.shots.push({ tick: s.tick, degree: s.degree, turnTick: s.tick, length: 0, grabbed: null, kind: null, endTick: s.tick, banked: 0, coins: 0 });
    } else swingOn(s);
  }
  if (s.phase === 'out') {
    s.length += SHOOT_SPEED;
    const at = tip(s);
    let hit: Thing | null = null;
    let hitD2 = 0;
    // A weak spot within reach beats the boss's body behind it (only boss fights have spots).
    let spot: Thing | null = null;
    for (const t of s.things) {
      if (!s.buried.has(t.id) || !shownAt(t, s.tick)) continue;
      const p = thingAt(t, s.tick);
      const ddx = at.x - p.x;
      const ddy = at.y - p.y;
      const d2 = ddx * ddx + ddy * ddy;
      const reach = t.r + CLAW_R;
      if (d2 <= reach * reach && (!hit || d2 < hitD2)) { hit = t; hitD2 = d2; }
      if (t.kind === 'spot' && d2 <= reach * reach) spot = t;
    }
    if (spot) hit = spot;
    if (hit?.kind === 'boss' || hit?.kind === 'spot') strike(s, hit);
    else if (hit) grab(s, hit);
    else if (at.x < 0 || at.x > FIELD_W || at.y > FIELD_H) {
      const shot = s.shots[s.shots.length - 1];
      shot.turnTick = s.tick;
      shot.length = s.length;
      s.phase = 'reel';
      s.weight = 'empty';
    }
  } else if (s.phase === 'reel') {
    s.length -= reelSpeed(s);
    const due = s.slipsDue[0];
    if (due !== undefined && s.length <= due) {
      s.slipsDue.shift();
      if (s.slotsUsed < questionCap(s.level)) {
        s.length = due;
        s.waitingSlot = s.slotsUsed++;
        s.phase = 'question';
      } else s.slipsDue = [];
    }
    if (s.phase === 'reel' && s.length <= 0) bank(s);
  }
  s.tick++;
  // A question on the last tick is still asked (the clock is stopped); the level ends on the next tick after it.
  if ((s.phase as Phase) !== 'done' && (s.phase as Phase) !== 'question' && s.tick >= s.endTick) {
    if (s.shots.length && s.phase !== 'swing') s.shots[s.shots.length - 1].endTick = s.tick;
    s.phase = 'done';
  }
}

/**
 * The claw touched the boss (boss fights). Its body: it bonks off and comes back empty. A weak spot: a Strike! question
 * (the clock stops), or past the question cap a hit straight away. Either way the claw reels back up empty.
 */
function strike(s: LevelState, t: Thing) {
  const shot = s.shots[s.shots.length - 1];
  shot.turnTick = s.tick;
  shot.length = s.length;
  shot.grabbed = t.id;
  shot.kind = t.kind;
  s.phase = 'reel';
  s.weight = 'empty';
  s.grabbed = null;
  s.slipsDue = [];
  if (t.kind === 'boss') { shot.bonk = true; return; }
  if (s.slotsUsed < questionCap(s.level)) {
    s.strikeSpot = t.id;
    s.waitingSlot = s.slotsUsed++;
    s.phase = 'question';
    return;
  }
  shot.strike = 'free';
  s.freeHits++;
  struck(s, t.id, true);
}

/** A weak spot was struck: a hit takes one off the boss's health; either way the spot moves to a new place on the boss (from the seed). */
function struck(s: LevelState, id: number, hit: boolean) {
  const b = levelSpec(s.level).boss!;
  if (hit) {
    s.bossHits++;
    s.coins = fightCoins(b, s.bossHits);
  }
  const i = s.things.findIndex((o) => o.id === id);
  const t = s.things[i];
  const rng = makeRandom(mixSeed(s.seed, STREAM.boss + 1 + s.strikes));
  s.strikes++;
  const taken = s.things.filter((o) => o.spot && o.id !== id).map((o) => o.spot!.anchor);
  const anchor = nextAnchor(rng, taken, t.spot!.anchor);
  const weak = { ...t.spot!, anchor, ...anchorAt(b, anchor) };
  s.things[i] = { ...t, spot: weak, ...spotAt(weak, s.tick) };
  if (s.passTick === null && goalMet(s)) {
    s.passTick = s.tick;
    s.leftAtPass = s.endTick - s.tick;
    // Beaten: the weak spots go dark.
    for (const o of s.things) if (o.spot) s.buried.delete(o.id);
  }
}

/** The server's mark for the question the level is waiting on. Right: the claw holds on. Wrong: the gem falls back into the rock. */
export function answer(s: LevelState, correct: boolean): void {
  if (s.phase === 'question' && s.waitingSlot !== null && s.strikeSpot !== null) {
    // A Strike! question: right is a hit; wrong, and the boss shrugs it off (the spot moves).
    s.slips.push({ slot: s.waitingSlot, catchNo: s.catchNo, tick: s.tick, length: s.length, held: correct, strike: true });
    s.shots[s.shots.length - 1].strike = correct ? 'hit' : 'miss';
    const id = s.strikeSpot;
    s.strikeSpot = null;
    s.waitingSlot = null;
    s.phase = 'reel';
    struck(s, id, correct);
    return;
  }
  if (s.phase !== 'question' || s.waitingSlot === null || !s.grabbed || !(s.carrying || s.carryingMonster || s.carryingFossil || s.carryingSpace)) return;
  const slip: Slip = { slot: s.waitingSlot, catchNo: s.catchNo - 1, tick: s.tick, length: s.length, held: correct };
  if (s.carrying) slip.gem = s.carrying;
  if (s.carryingMonster) slip.monster = s.carryingMonster;
  if (s.carryingFossil) slip.fossil = s.carryingFossil;
  if (s.carryingSpace) slip.space = s.carryingSpace;
  s.slips.push(slip);
  s.waitingSlot = null;
  s.phase = 'reel';
  if (correct) return;
  // It falls further out along the claw's line, as far as the seed says, but stays inside the ground and clear of others.
  const t = s.grabbed;
  const rng = makeRandom(mixSeed(s.seed, STREAM.landing + slip.slot));
  const { dx, dy } = direction(s.degree);
  let fall = rng.between(FALL_DISTANCE[0], FALL_DISTANCE[1]);
  let x = 0;
  let y = 0;
  for (; fall >= 0; fall -= 10) {
    const length = s.length + fall;
    x = PIVOT.x + length * dx;
    y = PIVOT.y + length * dy;
    if (x < t.r || x > FIELD_W - t.r || y > FIELD_H - t.r - 4) continue;
    if (!clashes(s, t, x, y)) break;
  }
  if (fall < 0) { x = PIVOT.x + s.length * dx; y = PIVOT.y + s.length * dy; }
  // A crab drops its gem, which stays put; the crab itself scuttles off. A wriggling monster burrows deeper and stays
  // there (no more walking), popping out as before if it's one of the rarest.
  let fallen: Thing;
  if (t.kind === 'monster') fallen = { id: t.id, kind: 'monster', monster: t.monster, x, y, r: t.r };
  else if (t.kind === 'fossil') fallen = { id: t.id, kind: 'fossil', fossil: t.fossil, x, y, r: t.r };
  // A wobbling space find floats back down and stays put there (no more drifting).
  else if (t.kind === 'space') fallen = { id: t.id, kind: 'space', space: t.space, x, y, r: t.r };
  else {
    fallen = { id: t.id, kind: 'gem', gem: s.carrying!, x, y, r: t.kind === 'crab' ? gemOf(s.carrying!).r : t.r };
    if (t.value !== undefined) fallen.value = t.value;
  }
  s.things[s.things.findIndex((o) => o.id === t.id)] = fallen;
  s.buried.add(t.id);
  slip.landed = { x, y };
  s.grabbed = null;
  s.carrying = null;
  s.carryingMonster = null;
  s.carryingFossil = null;
  s.carryingSpace = null;
  s.weight = 'empty';
  s.slipsDue = [];
}

function clashes(s: LevelState, me: Thing, x: number, y: number): boolean {
  for (const o of s.things) {
    if (o.id === me.id || !s.buried.has(o.id) || o.crab || o.move) continue;
    const ddx = o.x - x;
    const ddy = o.y - y;
    const need = o.r + me.r;
    if (ddx * ddx + ddy * ddy < need * need) return true;
  }
  return false;
}

/** What the level came to (for a level that has ended, or so far). */
export function levelResult(s: LevelState): LevelResult {
  const passed = s.passTick !== null;
  const level = levelSpec(s.level);
  let stars: LevelResult['stars'] = 0;
  if (passed) {
    stars = 1;
    // A boss fight has no stars: a win is a win (its time goes in the Boss Hall).
    if (!level.boss && s.leftAtPass >= STAR_TWO_SECONDS * TICKS_PER_SECOND) {
      stars = 2;
      // A cavern's third star: every monster in it caught; a bed's: every fossil dug up; an asteroid's: every space find.
      // Other levels: every kind of gem.
      const allUp = (kind: Thing['kind']) => s.things.every((t) => t.kind !== kind || !s.buried.has(t.id));
      if (isAsteroid(level.level) ? allUp('space') : isCavern(level.level) ? allUp('monster') : isBed(level.level) ? allUp('fossil') : levelKinds(level.level).every((k) => (s.caught[k] ?? 0) > 0)) stars = 3;
    }
  }
  return {
    level: s.level, seed: s.seed, banked: s.banked, coins: s.coins, passed, stars,
    ticksLeft: Math.max(0, s.endTick - s.tick), caught: { ...s.caught }, monsters: [...s.monsters], fossils: [...s.fossils], space: [...s.space], diamond: (s.caught.heartDiamond ?? 0) > 0,
    questions: s.slips.length, held: s.slips.filter((x) => x.held).length, slips: s.slips, shots: s.shots,
    freeBoost: s.freeBoost, endTick: s.tick,
    ...(level.boss ? { boss: { hits: s.bossHits, free: s.freeHits, health: level.boss.health, left: s.leftAtPass } } : {}),
    ...(!level.boss && (s.pet > 0 || s.jewel) ? { perkCoins: s.bonusCoins } : {}),
  };
}

export interface LevelInput {
  level: number;
  seed: number;
  /** The ticks Drop was pressed (presses while the claw was busy are ignored). */
  drops: readonly number[];
  boosts?: readonly BoostId[];
  /** The server's mark for each Hold on! slot. A slot with no mark counts as wrong. */
  marks?: readonly boolean[];
  /** The tick Finish was pressed, if it was. */
  finish?: number | null;
  /** The guided first go (level 1 only). */
  starter?: boolean;
  /** The field's seed, if not the go's own (see startLevel). */
  field?: number;
  /** The riding pet's level when the go started (0 or missing: no pet). */
  pet?: number;
  /** A worn 3-sparkle jewel when the go started (missing: none). */
  jewel?: boolean;
}

/** Most ticks a level could ever run (time, extra time and every sack's seconds), so a replay always stops. */
const MOST_TICKS = 10 * 60 * TICKS_PER_SECOND;

/** Replay a whole level from its seed and what the pupil pressed. The server saves exactly this. */
export function playLevel(input: LevelInput): LevelResult {
  const s = startLevel(input.level, input.seed, input.boosts ?? [], input.starter ?? false, input.field ?? input.seed, input.pet ?? 0, input.jewel ?? false);
  const drops = [...input.drops].sort((a, b) => a - b);
  const marks = input.marks ?? [];
  let next = 0;
  while (s.phase !== 'done' && s.tick < MOST_TICKS) {
    if (s.phase === 'question') {
      answer(s, marks[s.waitingSlot!] === true);
      if (s.phase === 'question') break;
      continue;
    }
    while (next < drops.length && drops[next] < s.tick) next++;
    let press: 'drop' | 'finish' | null = null;
    if (s.phase === 'swing') {
      if (input.finish != null && input.finish === s.tick && s.passTick !== null) press = 'finish';
      else if (drops[next] === s.tick) press = 'drop';
    }
    step(s, press);
  }
  return levelResult(s);
}

/** Every gem kind buried on a level (for stars and the Gem Book). */
export const levelKinds = (level: number): GemId[] =>
  GEMS.filter((_, i) => (levelSpec(level).gems[i] ?? 0) > 0).map((g) => g.id);

/** The guided first go: level 1 with a slow, narrow swing over a big quartz straight below, so the first drop can't miss. */
export const starterLevel = (seed: number): LevelState => startLevel(1, seed, [], true);
