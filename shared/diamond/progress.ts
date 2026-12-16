/**
 * A pupil's Diamond Drop progress, as pure functions (docs/DIAMOND-PLAN.md, sections 3.4 and 6): which levels they may
 * start today (one new level a day, by the New Zealand date), adding up a level's stars, coins and Gem Book entries,
 * boosts, and what New Season clears and keeps. The server runs exactly these before saving.
 */
import {
  ACHIEVEMENTS, ACHIEVEMENT_NEEDS, ASTEROIDS, BEDS, BOOSTS, CAVERNS, FIRST_ASTEROID, FIRST_BED, FIRST_CAVERN, GEMS, LAST_DEPTH, LAST_LEVEL, POINTS, RARE_GEMS, RARE_IDS, REPLAY_COIN_SHARE,
  BOSS_IDS, boostsFor, bossSpec, isAsteroid, isBed, isBoss, isCavern, levelSpec, priceLevel,
  type AchievementMeasure, type BossId, type BossMeasure, type BoostId, type FindMeasure, type FossilMeasure, type GemId, type JewelMeasure, type MonsterMeasure, type PetMeasure, type RareId, type RareMeasure, type Slot, type SpaceMeasure,
} from './config';
import { SHOOTING_STAR, STAR_HEART, chartKinds, spaceOf, starChartKinds } from './space';
import { bookHas, bookKinds, bookShinies, bookTotal, type MonsterBook } from './caverns';
import { AMMONITE, LILY_WHITE, findKinds, isFind, museumBones, museumHalf, museumSkeletons, type FindBook, type Museum } from './fossils';
import { HEART_CROWN, addToPouch, jewelKinds, jewelPerk, jewelSparkled, type JewelCase, type PolishRound, type Pouch } from './jeweller';
import { EXTRA_TURN_POINTS, turnsToday } from '../unlimited';
import { bestPetLevel, goPetLevel, goXp, petsOf, type PetBook, type PetKind } from './pets';
import type { GemPerks, LevelResult } from './engine';
import { WORKSHOP_ITEMS } from './workshopItems';
import { bossesBeaten, isSpeedStrike, winSeconds, type BossHall } from './bosses';

export { starChartKinds } from './space';

/** The New Zealand date ('YYYY-MM-DD') of a moment. Days roll over at New Zealand midnight. */
export function nzDate(now: Date): string {
  const parts = new Intl.DateTimeFormat('en-NZ', { timeZone: 'Pacific/Auckland', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(now);
  const part = (type: string) => parts.find((x) => x.type === type)!.value;
  return `${part('year')}-${part('month')}-${part('day')}`;
}

export interface GemPage {
  count: number;
  /** New Zealand date of the first catch this season. */
  first: string;
}

export interface Player {
  // ---- This season (New Season clears these) ----
  /** The deepest level passed (0 = none yet). */
  deepest: number;
  /** New Zealand date the deepest level was first passed. */
  newLevelDate: string | null;
  /** New levels passed on `newLevelDate` (missing: one). Only a Double Turns Day lets it reach two. */
  newLevelCount?: number;
  coins: number;
  /** Best stars on each level (index 0 = level 1). */
  stars: number[];
  gemBook: Partial<Record<GemId, GemPage>>;
  /** A free boost from a mystery sack, for the next level played. */
  freeBoost: BoostId | null;
  /**
   * The Monster Dig this season (missing in saves from before it): the deepest cavern passed (0 to 10, cavern 1 is
   * level 11), the date one was first passed, and best stars on each. One new cavern a day, like the levels.
   */
  caves?: Section;
  /** The Fossil Dig this season (missing in saves from before it): beds passed (0 to 10, bed 1 is level 21), as `caves`. */
  beds?: Section;
  /** The Asteroid Mine this season (missing in saves from before it): asteroids passed (0 to 10, asteroid 1 is level 31), as `caves`. */
  rocks?: Section;
  /**
   * The field seed of each level (by level number) whose last go was left unfinished. The next go of that level digs
   * the same field, so leaving and coming in again never rerolls the rare gem or the monsters (James, 26 Nov 2026).
   * A level's entry goes when one of its goes passes, or catches its rare gem or a monster; a go left (Leave this level)
   * or run out without that keeps it, so Leave can't reroll either (James, 2 Dec 2026).
   */
  fields?: Partial<Record<string, number>>;
  /**
   * A note shown once at the top of the Gem Book, then cleared by `noteSeen`. Set by hand in the database: on 2 Dec 2026
   * James took the Fablet Rose from pupils who pressed Leave over and over to reroll it; `resets` is how many times.
   */
  note?: { kind: 'roseRemoved'; resets: number };
  /** The Jeweller's Bench's open Polish! round (its questions stay on the server: jeweller.ts `publicPlayer`). */
  polish?: PolishRound;
  // ---- Kept for good ----
  /** The Jewel Case piece Nugget wears (one at a time; missing: none). Kept through New Season. */
  jewelWorn?: string;
  /** The Dig Pet riding on the claw (docs/DIAMOND-PET-PLAN.md). Missing: the first hatched, if any. */
  petActive?: PetKind;
  /** Pet XP from goes on one New Zealand day (at most DAILY_GO_XP a day). */
  petXpDay?: { date: string; xp: number };
  /** The New Zealand date Treat Time was last started (once a day). */
  treatDate?: string;
  /** The seed Treat Time's questions are kept under (in diamond_levels, like a level's), so answers give the pet XP. */
  treatSeed?: number;
  /**
   * The gem coin perks the open go started with (by its seed): the riding pet's level (Lucky Paw at 5) and a worn
   * 3-sparkle jewel. Kept at levelStart so the replay's coins match the browser's (engine.ts `gemBonusCoins`). Missing:
   * no perks (only kept when there is one).
   */
  goPerks?: { seed: number; pet?: number; jewel?: boolean };
  /** Workshop upgrades bought or earned. */
  owned: string[];
  /** The upgrade worn in each slot. */
  worn: Partial<Record<Slot, string>>;
  /** Totals for achievements (which survive New Season). */
  lifetime: {
    plays: number;
    gems: number;
    grips: number;
    found: number;
    kinds: GemId[];
    bestLevel: number;
    bestStars: number;
    /** The rare gems' Gem Book pages, kept for good (missing in saves from before rare gems). */
    rare?: Partial<Record<RareId, GemPage>>;
    /** The Monster Book, kept for good (missing in saves from before the Monster Dig). */
    monsters?: MonsterBook;
    /** The deepest cavern ever passed (1 to 10), in any season: passing cavern 10 opens the Fossil Dig for good. */
    caveBest?: number;
    /** The Fossil Museum's bones, kept for good (missing in saves from before the Fossil Dig). */
    fossils?: Museum;
    /** Golden Ammonites dug up, kept for good. */
    ammonites?: number;
    /** The Rare Bone Book's pages, kept for good (missing before the book). */
    finds?: FindBook;
    /** Goes dug in each bed (index 0 is bed 1), kept for good: the book's "you'd expect about" line. */
    bedGoes?: number[];
    /** The deepest fossil bed ever passed (1 to 10), in any season: passing bed 10 opens the Asteroid Mine for good. */
    bedBest?: number;
    /** The Star Chart: each space find's count and first date, kept for good (find id -> page). */
    space?: Record<string, { count: number; first: string }>;
    /** Shooting Stars caught, kept for good. */
    shootingStars?: number;
    /** Meteor shower levels passed without one empty drop (Shower Dodger). */
    dodges?: number;
    /** The most stars ever held on the asteroid levels at once (Space Ace: 30). */
    rockStars?: number;
    /** The deepest asteroid ever passed (1 to 10), in any season: passing asteroid 10 opens the Meteor Mole King's fight for good. */
    rockBest?: number;
    /** The Boss Hall: each Burrow Boss's wins, fastest win (seconds) and the NZ date of its last counted win, kept for good. */
    bosses?: BossHall;
    /** The Gem Pouch (Jeweller's Bench): gems banked from 17 Dec 2026 on, less those made into jewellery. Kept for good. */
    pouch?: Pouch;
    /** The Jewel Case: pieces made at the Jeweller's Bench, with their best Polish! sparkles. Kept for good. */
    jewels?: JewelCase;
    /** Dig Pets hatched, with their XP, kept for good (missing before pets). */
    pets?: PetBook;
    /** Days Treat Time was played, for the Treat Time achievement. */
    treatDays?: number;
  };
}

/** A dig below the levels (the Monster Dig's caverns, the Fossil Dig's beds) this season: how deep, when, and stars. */
export interface Section {
  deepest: number;
  newDate: string | null;
  newCount?: number;
  stars: number[];
}

export function newPlayer(): Player {
  return {
    deepest: 0, newLevelDate: null, coins: 0, stars: Array(LAST_LEVEL).fill(0), gemBook: {}, freeBoost: null,
    owned: [], worn: {}, lifetime: { plays: 0, gems: 0, grips: 0, found: 0, kinds: [], bestLevel: 0, bestStars: 0, rare: {} },
  };
}

/** Does this pupil get the guided first go (they have never played a level)? */
export const needsStarter = (p: Player) => p.lifetime.plays === 0;

/** The Monster Dig opens for good once a pupil has caught the Heart Diamond, in any season (James, 25 Nov 2026). */
export const digOpen = (p: Player) => p.lifetime.found > 0;
export const freshCaves = (): NonNullable<Player['caves']> => ({ deepest: 0, newDate: null, stars: Array(CAVERNS.length).fill(0) as number[] });
/** New levels already passed today, given the date and count kept in the save (a missing count is one). */
const passedToday = (date: string | null | undefined, count: number | undefined, today: string) => (date === today ? count ?? 1 : 0);
const cavesOf = (p: Player) => p.caves ?? freshCaves();

/** One-new-a-day for a section starting at level `first` with `size` levels. */
function sectionOpen(c: Section, first: number, size: number, now: Date, unlimited: boolean, double: boolean): LevelsOpen {
  const replays = Array.from({ length: c.deepest }, (_, i) => first + i);
  const next = c.deepest < size ? first + c.deepest : null;
  return { replays, next, nextOpen: next !== null && (unlimited || passedToday(c.newDate, c.newCount, nzDate(now)) < turnsToday(1, double)) };
}

/** Which caverns a pupil may start now (as level numbers 11 to 20), by the same one-new-a-day rule as the levels. */
export function cavernsOpen(p: Player, now: Date, unlimited = false, double = false): LevelsOpen {
  if (!digOpen(p)) return { replays: [], next: null, nextOpen: false };
  return sectionOpen(cavesOf(p), FIRST_CAVERN, CAVERNS.length, now, unlimited, double);
}

/** The Fossil Dig opens for good once a pupil has passed the last cavern (The Monster Heart), in any season (James, 4 Dec 2026). */
export const fossilOpen = (p: Player) => Math.max(p.lifetime.caveBest ?? 0, p.caves?.deepest ?? 0) >= CAVERNS.length;
export const freshBeds = (): Section => ({ deepest: 0, newDate: null, stars: Array(BEDS.length).fill(0) as number[] });
const bedsOf = (p: Player) => p.beds ?? freshBeds();

/** The Asteroid Mine opens for good once a pupil has passed the last fossil bed (The Bone Heart), in any season (James, 17 Dec 2026). */
export const asteroidOpen = (p: Player) => Math.max(p.lifetime.bedBest ?? 0, p.beds?.deepest ?? 0) >= BEDS.length;
export const freshRocks = (): Section => ({ deepest: 0, newDate: null, stars: Array(ASTEROIDS.length).fill(0) as number[] });
const rocksOf = (p: Player) => p.rocks ?? freshRocks();

/**
 * Burrow Boss (docs/DIAMOND-BOSS-PLAN.md): each boss's fight opens for good once its part's last level was ever passed
 * (in any season): Grumble after the Heart Diamond (level 10), Queen Wriggla after cavern 20, Old Bonejaw after bed 30,
 * the Meteor Mole King after asteroid 40. Fights are never limited: rematches any time.
 */
export function bossOpen(p: Player, id: BossId): boolean {
  const after = bossSpec(id).after;
  if (after === LAST_LEVEL) return digOpen(p) || p.lifetime.bestLevel >= LAST_LEVEL;
  if (after === LAST_CAVERN_LEVEL) return fossilOpen(p);
  if (after === LAST_BED_LEVEL) return asteroidOpen(p);
  return Math.max(p.lifetime.rockBest ?? 0, p.rocks?.deepest ?? 0) >= ASTEROIDS.length;
}
const LAST_CAVERN_LEVEL = LAST_LEVEL + CAVERNS.length;
const LAST_BED_LEVEL = LAST_CAVERN_LEVEL + BEDS.length;
/** The bosses whose fights are open to this pupil. */
export const bossesOpen = (p: Player): BossId[] => BOSS_IDS.filter((id) => bossOpen(p, id));
const bossAt = (level: number): BossId => levelSpec(level).boss!.id;

/** Which asteroid levels a pupil may start now (as level numbers 31 to 40), one new a day like the levels. */
export function asteroidsOpen(p: Player, now: Date, unlimited = false, double = false): LevelsOpen {
  if (!asteroidOpen(p)) return { replays: [], next: null, nextOpen: false };
  return sectionOpen(rocksOf(p), FIRST_ASTEROID, ASTEROIDS.length, now, unlimited, double);
}

/** Which fossil beds a pupil may start now (as level numbers 21 to 30), one new a day like the levels. */
export function bedsOpen(p: Player, now: Date, unlimited = false, double = false): LevelsOpen {
  if (!fossilOpen(p)) return { replays: [], next: null, nextOpen: false };
  return sectionOpen(bedsOf(p), FIRST_BED, BEDS.length, now, unlimited, double);
}

export interface LevelsOpen {
  /** Levels already passed, open to replay. */
  replays: number[];
  /** The next new level (null once level 10 is passed). */
  next: number | null;
  /** Can the next level be tried today? */
  nextOpen: boolean;
}

/**
 * Which levels a pupil may start now. Passed levels are always open. The next one is open unless a new level was
 * already passed today (New Zealand date): then it opens tomorrow. Tries at today's level are unlimited.
 * On an unlimited day (the teacher's switch) the next new level is always open.
 */
export function levelsOpen(p: Player, now: Date, unlimited = false, double = false): LevelsOpen {
  const replays = Array.from({ length: p.deepest }, (_, i) => i + 1);
  const next = p.deepest < LAST_LEVEL ? p.deepest + 1 : null;
  return { replays, next, nextOpen: next !== null && (unlimited || passedToday(p.newLevelDate, p.newLevelCount, nzDate(now)) < turnsToday(1, double)) };
}

export function canStart(p: Player, level: number, now: Date, unlimited = false, double = false): boolean {
  if (isBoss(level)) return bossOpen(p, bossAt(level));
  if (!Number.isInteger(level) || level < 1 || level > LAST_DEPTH) return false;
  if (isAsteroid(level)) {
    if (!asteroidOpen(p)) return false;
    if (level < FIRST_ASTEROID + rocksOf(p).deepest) return true;
    const open = asteroidsOpen(p, now, unlimited, double);
    return level === open.next && open.nextOpen;
  }
  if (isBed(level)) {
    if (!fossilOpen(p)) return false;
    if (level < FIRST_BED + bedsOf(p).deepest) return true;
    const open = bedsOpen(p, now, unlimited, double);
    return level === open.next && open.nextOpen;
  }
  if (isCavern(level)) {
    if (!digOpen(p)) return false;
    if (level < FIRST_CAVERN + cavesOf(p).deepest) return true;
    const open = cavernsOpen(p, now, unlimited, double);
    return level === open.next && open.nextOpen;
  }
  if (level <= p.deepest) return true;
  const open = levelsOpen(p, now, unlimited, double);
  return level === open.next && open.nextOpen;
}

export function boostPrice(id: BoostId, level: number): number {
  const b = BOOSTS.find((x) => x.id === id)!;
  return b.base + b.perLevel * priceLevel(level);
}

/**
 * Boosts for the level about to start: at most one of each, the sack's free boost costs nothing, and the rest must be
 * affordable. Gives the player after paying, or why not.
 */
export function takeBoosts(p: Player, level: number, ids: readonly BoostId[]): { ok: true; player: Player; cost: number } | { ok: false; reason: 'twice' | 'unknown' | 'coins' } {
  if (new Set(ids).size !== ids.length) return { ok: false, reason: 'twice' };
  if (ids.some((id) => !boostsFor(level).some((b) => b.id === id))) return { ok: false, reason: 'unknown' };
  let cost = 0;
  let freeUsed = false;
  for (const id of ids) {
    if (!freeUsed && id === p.freeBoost) { freeUsed = true; continue; }
    cost += boostPrice(id, level);
  }
  if (cost > p.coins) return { ok: false, reason: 'coins' };
  return { ok: true, cost, player: { ...p, coins: p.coins - cost, freeBoost: freeUsed ? null : p.freeBoost } };
}

/**
 * The gem coin perks a go starting now gets (engine.ts `GemPerks`): the riding pet's level (Lucky Paw at 5) and a worn
 * 3-sparkle jewel (Jeweller's Bench). Nothing for a pupil with neither.
 */
export function perksNow(p: Player): GemPerks {
  const pet = goPetLevel(p);
  return { ...(pet > 0 ? { pet } : {}), ...(jewelPerk(p) ? { jewel: true } : {}) };
}

/** The perks kept with the go of this seed when it started (`goPerks`), for the server's replay. None kept: no perks. */
export function perksOfGo(p: Player, seed: number): GemPerks {
  const kept = p.goPerks?.seed === seed ? p.goPerks : undefined;
  return { ...(kept?.pet ? { pet: kept.pet } : {}), ...(kept?.jewel ? { jewel: true } : {}) };
}

/** Achievement measures (counts_fn in Stage 4). */
export function measures(p: Player): Record<AchievementMeasure | RareMeasure | MonsterMeasure | FossilMeasure | FindMeasure | SpaceMeasure | JewelMeasure | PetMeasure | BossMeasure | 'diamond_gems' | 'diamond_level', number> {
  const rare = p.lifetime.rare ?? {};
  const hall = p.lifetime.bosses ?? {};
  const beaten = (id: BossId) => ((hall[id]?.wins ?? 0) > 0 ? 1 : 0);
  const book = p.lifetime.monsters ?? {};
  const museum = p.lifetime.fossils ?? {};
  return {
    diamond_boss_kinds: bossesBeaten(hall),
    diamond_boss_mole: beaten('grumble'),
    diamond_boss_worm: beaten('wriggla'),
    diamond_boss_dragon: beaten('bonejaw'),
    diamond_boss_king: beaten('moleKing'),
    diamond_boss_speed: BOSS_IDS.filter((id) => isSpeedStrike(hall[id]?.best)).length,
    diamond_space_kinds: starChartKinds(p),
    diamond_space_shooting: p.lifetime.shootingStars ?? 0,
    diamond_space_heart: p.lifetime.space?.[STAR_HEART]?.count ?? 0,
    diamond_space_dodger: p.lifetime.dodges ?? 0,
    diamond_space_stars: p.lifetime.rockStars ?? 0,
    diamond_jewel_kinds: jewelKinds(p.lifetime.jewels),
    diamond_jewel_sparkle: jewelSparkled(p.lifetime.jewels),
    diamond_jewel_crown: p.lifetime.jewels?.[HEART_CROWN] ? 1 : 0,
    diamond_pet_count: petsOf(p).length,
    diamond_pet_level: bestPetLevel(p),
    diamond_pet_treats: p.lifetime.treatDays ?? 0,
    diamond_fossil_bones: museumBones(museum),
    diamond_fossil_skeletons: museumSkeletons(museum),
    diamond_fossil_half: museumHalf(museum) ? 1 : 0,
    diamond_fossil_ammonite: p.lifetime.ammonites ?? 0,
    diamond_find_kinds: findKinds(p.lifetime.finds ?? {}),
    diamond_find_lily: p.lifetime.finds?.[LILY_WHITE]?.count ?? 0,
    diamond_fossil_megalodon: Object.keys(museum).some((b) => b.startsWith('megalodon-') && (museum[b]?.count ?? 0) > 0) ? 1 : 0,
    diamond_monster_kinds: bookKinds(book),
    diamond_monster_total: bookTotal(book),
    diamond_monster_shiny: bookShinies(book),
    diamond_monster_giant: bookHas(book, 'giant') ? 1 : 0,
    diamond_monster_ultra: bookHas(book, 'ultra') ? 1 : 0,
    diamond_rare_kinds: RARE_IDS.filter((id) => rare[id]).length,
    diamond_rare_total: RARE_IDS.reduce((n, id) => n + (rare[id]?.count ?? 0), 0),
    diamond_phoenix: rare.phoenixGem?.count ?? 0,
    diamond_gems: p.lifetime.gems,
    diamond_grips: p.lifetime.grips,
    diamond_level: p.lifetime.bestLevel,
    diamond_kinds: p.lifetime.kinds.filter((k) => k !== 'heartDiamond' && GEMS.some((g) => g.id === k)).length,
    diamond_found: p.lifetime.found,
    diamond_stars: p.lifetime.bestStars,
  };
}

/** The hub achievements a change of progress has just earned (for the level end's celebration). */
export function newAchievements(before: Player, after: Player): (typeof ACHIEVEMENTS)[number][] {
  const was = measures(before);
  const now = measures(after);
  return ACHIEVEMENTS.filter((a) => was[a.measure] < a.goal && now[a.measure] >= a.goal);
}

/** Workshop upgrades this pupil has earned but doesn't have yet. */
export function newlyEarned(p: Player): string[] {
  const m = measures(p);
  return WORKSHOP_ITEMS.filter((it) => it.earnedBy && m[it.earnedBy] >= (it.needs ?? ACHIEVEMENT_NEEDS[it.earnedBy as AchievementMeasure]) && !p.owned.includes(it.id)).map((it) => it.id);
}

export interface Applied {
  player: Player;
  /** Coins kept (full for a new level passed; a share otherwise). */
  coins: number;
  /** Hub points earned (first pass, new stars, the diamond). */
  points: number;
  /** A new level passed for the first time. */
  newLevel: boolean;
  /** Workshop upgrades just earned. */
  earned: string[];
  /** Rare gems caught for the very first time (new Gem Book pages). */
  newRare: RareId[];
  /** Monster Book pages filled for the first time (species ids; a shiny page as "<id>-shiny"). */
  newMonsters: string[];
  /** Fossil bones found for the very first time (they wait in the Museum to be fitted on). */
  newBones: string[];
  /** Rare Bone Book finds dug up for the very first time (new pages). */
  newFinds: string[];
  /** Space finds brought up for the very first time (new Star Chart pages). */
  newSpace: string[];
  /** Pet XP this go gave the riding pet (0: no pet, or today's go XP all used). */
  petXp: number;
  /** Boss fights only: how the fight went for the Boss Hall. */
  boss?: BossWin;
}

/** What a boss fight's end means: a win, whether it was today's counted one (the chest), the first ever, and a new best time. */
export interface BossWin {
  id: BossId;
  won: boolean;
  /** Today's first win of this boss (NZ date): the Boss Chest's coins. */
  counted: boolean;
  /** The very first win of this boss: its claw look. */
  first: boolean;
  /** Seconds the win took on the clock (a win only). */
  seconds?: number;
  /** A faster win than ever before (not the first). */
  record: boolean;
}

/**
 * Add a finished level to the pupil's progress. The caller has checked `canStart` when the level began; a pass only
 * moves the pupil deeper if it was the next level and it was still open (so two passes in one day can't both count).
 */
export function applyResult(before: Player, r: LevelResult, now: Date, unlimited = false, double = false): Applied {
  const today = nzDate(now);
  const p: Player = {
    ...before,
    stars: [...before.stars],
    gemBook: { ...before.gemBook },
    lifetime: {
      ...before.lifetime, kinds: [...before.lifetime.kinds], rare: { ...(before.lifetime.rare ?? {}) }, monsters: { ...(before.lifetime.monsters ?? {}) },
      ...(before.lifetime.fossils || r.fossils?.length ? { fossils: { ...(before.lifetime.fossils ?? {}) } } : {}),
      ...(before.lifetime.finds ? { finds: { ...before.lifetime.finds } } : {}),
      ...(before.lifetime.bedGoes ? { bedGoes: [...before.lifetime.bedGoes] } : {}),
      ...(before.lifetime.space ? { space: { ...before.lifetime.space } } : {}),
    },
    owned: [...before.owned],
  };
  const newSpace: string[] = [];
  let bossWin: BossWin | undefined;
  const newBones: string[] = [];
  const newFinds: string[] = [];
  const newRare: RareId[] = [];
  const newMonsters: string[] = [];
  let points = 0;
  let newLevel = false;
  let extra = false;
  const cave = isCavern(r.level);
  const bed = isBed(r.level);
  const rock = isAsteroid(r.level);
  const fight = isBoss(r.level);
  if (fight) {
    // A Burrow Boss: one counted win a day (NZ date) gives the chest; rematches any time keep a share like a replay.
    const id = bossAt(r.level);
    const hall = { ...(before.lifetime.bosses ?? {}) };
    const had = hall[id] ?? { wins: 0 };
    const won = r.passed;
    const counted = won && had.last !== today;
    const seconds = won ? winSeconds(r.boss?.left ?? 0, levelSpec(r.level).seconds) : undefined;
    const record = won && had.wins > 0 && (had.best === undefined || seconds! < had.best);
    if (won) {
      hall[id] = { wins: had.wins + 1, best: had.best === undefined ? seconds : Math.min(had.best, seconds!), last: counted ? today : had.last };
      if (had.wins === 0) points += POINTS.firstBoss;
      p.lifetime.bosses = hall;
    }
    newLevel = counted;
    bossWin = { id, won, counted, first: won && had.wins === 0, record, ...(seconds !== undefined ? { seconds } : {}) };
  } else if (rock) {
    // The Asteroid Mine: its own deepest, date and stars, by the same rules as the caverns and beds.
    const c = { ...rocksOf(before), stars: [...rocksOf(before).stars] };
    const open = asteroidsOpen(before, now, unlimited, double);
    if (r.passed && r.level === open.next && open.nextOpen) {
      extra = c.newDate === today;
      c.newCount = passedToday(c.newDate, c.newCount, today) + 1;
      c.deepest++;
      c.newDate = today;
      newLevel = true;
      points += POINTS.firstPass;
    }
    const i = r.level - FIRST_ASTEROID;
    if (i < c.deepest && r.stars > c.stars[i]) {
      points += (r.stars - c.stars[i]) * POINTS.newStar;
      c.stars[i] = r.stars;
    }
    p.rocks = c;
    p.lifetime.rockBest = Math.max(p.lifetime.rockBest ?? 0, c.deepest);
    p.lifetime.rockStars = Math.max(p.lifetime.rockStars ?? 0, c.stars.reduce((a, b) => a + b, 0));
    // Shower Dodger: a meteor shower level passed with every drop grabbing something.
    if (r.passed && levelSpec(r.level).asteroid?.showers && r.shots.length > 0 && r.shots.every((sh) => sh.grabbed !== null)) {
      p.lifetime.dodges = (p.lifetime.dodges ?? 0) + 1;
    }
    for (const f of r.space ?? []) {
      if (f.id === SHOOTING_STAR) { p.lifetime.shootingStars = (p.lifetime.shootingStars ?? 0) + 1; continue; }
      if (!spaceOf(f.id)) continue;
      const chart = (p.lifetime.space ??= {});
      const had = chart[f.id];
      if (!had) {
        if (chartKinds(chart) === 0) points += POINTS.firstSpace;
        newSpace.push(f.id);
      }
      chart[f.id] = { count: (had?.count ?? 0) + 1, first: had?.first ?? today };
    }
  } else if (bed) {
    // The Fossil Dig: its own deepest, date and stars, by the same rules as the caverns.
    const c = { ...bedsOf(before), stars: [...bedsOf(before).stars] };
    const open = bedsOpen(before, now, unlimited, double);
    if (r.passed && r.level === open.next && open.nextOpen) {
      extra = c.newDate === today;
      c.newCount = passedToday(c.newDate, c.newCount, today) + 1;
      c.deepest++;
      c.newDate = today;
      newLevel = true;
      points += POINTS.firstPass;
    }
    const i = r.level - FIRST_BED;
    if (i < c.deepest && r.stars > c.stars[i]) {
      points += (r.stars - c.stars[i]) * POINTS.newStar;
      c.stars[i] = r.stars;
    }
    p.beds = c;
    p.lifetime.bedBest = Math.max(p.lifetime.bedBest ?? 0, c.deepest);
    const goes = Array.from({ length: BEDS.length }, (_, k) => p.lifetime.bedGoes?.[k] ?? 0);
    goes[i]++;
    p.lifetime.bedGoes = goes;
    const museum = p.lifetime.fossils!;
    for (const d of r.fossils ?? []) {
      if (d.bone === AMMONITE) { p.lifetime.ammonites = (p.lifetime.ammonites ?? 0) + 1; continue; }
      if (isFind(d.bone)) {
        const finds = (p.lifetime.finds ??= {});
        const had = finds[d.bone];
        if (!had) newFinds.push(d.bone);
        finds[d.bone] = { count: (had?.count ?? 0) + 1, first: had?.first ?? today };
        continue;
      }
      const page = museum[d.bone];
      if (!page) {
        if (museumBones(museum) === 0) points += POINTS.firstFossil;
        newBones.push(d.bone);
      }
      museum[d.bone] = { ...(page ?? { first: today }), count: (page?.count ?? 0) + 1 };
    }
  } else if (cave) {
    // The Monster Dig: its own deepest, date and stars, by the same rules as the levels.
    const c = { ...cavesOf(before), stars: [...cavesOf(before).stars] };
    const open = cavernsOpen(before, now, unlimited, double);
    if (r.passed && r.level === open.next && open.nextOpen) {
      extra = c.newDate === today;
      c.newCount = passedToday(c.newDate, c.newCount, today) + 1;
      c.deepest++;
      c.newDate = today;
      newLevel = true;
      points += POINTS.firstPass;
    }
    const i = r.level - FIRST_CAVERN;
    if (i < c.deepest && r.stars > c.stars[i]) {
      points += (r.stars - c.stars[i]) * POINTS.newStar;
      c.stars[i] = r.stars;
    }
    p.caves = c;
    p.lifetime.caveBest = Math.max(p.lifetime.caveBest ?? 0, c.deepest);
    const book = p.lifetime.monsters!;
    for (const m of r.monsters ?? []) {
      const page = book[m.species];
      if (!page) { newMonsters.push(m.species); if (bookKinds(book) === 0) points += POINTS.firstMonster; }
      const next = { count: (page?.count ?? 0) + 1, first: page?.first ?? today, ...(page?.shiny ? { shiny: page.shiny, shinyFirst: page.shinyFirst } : {}) };
      if (m.shiny) {
        if (!page?.shiny) newMonsters.push(`${m.species}-shiny`);
        next.shiny = (page?.shiny ?? 0) + 1;
        next.shinyFirst = page?.shinyFirst ?? today;
      }
      book[m.species] = next;
    }
  } else if (r.passed && r.level === before.deepest + 1 && levelsOpen(before, now, unlimited, double).nextOpen) {
    // A new level when one was already passed today is an extra one (only possible on an unlimited or double day).
    extra = before.newLevelDate === today;
    p.newLevelCount = passedToday(before.newLevelDate, before.newLevelCount, today) + 1;
    p.deepest = r.level;
    p.newLevelDate = today;
    newLevel = true;
    points += POINTS.firstPass;
  }
  // Full coins only for passing a new level; replays and tries that fall short keep a share (so falling short on purpose isn't a coin farm).
  // Gem coin perks (the pet's Lucky Paw, a worn 3-sparkle jewel) are already in the replay's coins (engine.ts `gemBonusCoins`).
  const coins = newLevel ? r.coins : Math.floor(r.coins * REPLAY_COIN_SHARE);
  p.coins += coins;
  // Stars count only on levels passed (a level beyond the deepest that didn't count earns none).
  if (!cave && !bed && !rock && r.level <= p.deepest && r.stars > p.stars[r.level - 1]) {
    points += (r.stars - p.stars[r.level - 1]) * POINTS.newStar;
    p.stars[r.level - 1] = r.stars;
  }
  if (r.diamond) {
    if (p.lifetime.found === 0) points += POINTS.diamond;
    p.lifetime.found++;
  }
  for (const g of GEMS) {
    const n = r.caught[g.id] ?? 0;
    if (!n) continue;
    const page = p.gemBook[g.id];
    p.gemBook[g.id] = { count: (page?.count ?? 0) + n, first: page?.first ?? today };
    p.lifetime.gems += n;
    if (!p.lifetime.kinds.includes(g.id)) p.lifetime.kinds.push(g.id);
  }
  for (const g of RARE_GEMS) {
    const n = r.caught[g.id] ?? 0;
    if (!n) continue;
    const page = p.lifetime.rare![g.id];
    if (!page) newRare.push(g.id);
    p.lifetime.rare![g.id] = { count: (page?.count ?? 0) + n, first: page?.first ?? today };
  }
  // Every gem brought up also drops one into the Gem Pouch (Jeweller's Bench), rare gems and the Heart Diamond too.
  if (Object.values(r.caught).some((n) => (n ?? 0) > 0)) p.lifetime.pouch = addToPouch(before.lifetime.pouch, r.caught);
  // Strike! answers aren't grips (Firm Grip is for slipping gems).
  if (!fight) p.lifetime.grips += r.held;
  p.lifetime.plays++;
  p.lifetime.bestLevel = Math.max(p.lifetime.bestLevel, p.deepest);
  p.lifetime.bestStars = Math.max(p.lifetime.bestStars, p.stars.reduce((a, b) => a + b, 0));
  if (r.freeBoost && !p.freeBoost) p.freeBoost = r.freeBoost;
  // The riding pet grows a little from every go, boss fights too (a pupil with no pet: nothing changes). After the lines
  // above, because it hands back a copy of the player.
  const pet = goXp(p, r.passed, today);
  const earned = newlyEarned(pet.player);
  pet.player.owned.push(...earned);
  // Extra new levels give everything but hub points.
  return { player: pet.player, coins, points: extra ? EXTRA_TURN_POINTS : points, newLevel: fight ? false : newLevel, earned, newRare, newMonsters, newBones, newFinds, newSpace, petXp: pet.xp, ...(bossWin ? { boss: bossWin } : {}) };
}

/**
 * New Season: back to level 1 (and cavern 1, bed 1 and asteroid 1) with no coins, stars or Gem Book. Workshop upgrades, what's worn,
 * achievement totals, the rare gems, the Monster Book, the Fossil Museum and the Star Chart stay, and so do the ways into every dig.
 */
export function newSeason(p: Player): Player {
  const fresh = newPlayer();
  return {
    ...fresh, owned: [...p.owned], worn: { ...p.worn }, ...(p.jewelWorn ? { jewelWorn: p.jewelWorn } : {}),
    lifetime: {
      ...p.lifetime, kinds: [...p.lifetime.kinds], rare: { ...(p.lifetime.rare ?? {}) }, monsters: { ...(p.lifetime.monsters ?? {}) },
      ...(p.lifetime.fossils ? { fossils: { ...p.lifetime.fossils } } : {}),
      ...(p.lifetime.finds ? { finds: { ...p.lifetime.finds } } : {}),
      ...(p.lifetime.bedGoes ? { bedGoes: [...p.lifetime.bedGoes] } : {}),
      ...(p.lifetime.space ? { space: { ...p.lifetime.space } } : {}),
      ...(p.lifetime.bosses ? { bosses: { ...p.lifetime.bosses } } : {}),
      ...(p.lifetime.pouch ? { pouch: { ...p.lifetime.pouch } } : {}),
      ...(p.lifetime.jewels ? { jewels: { ...p.lifetime.jewels } } : {}),
      ...(p.lifetime.pets ? { pets: { ...p.lifetime.pets } } : {}),
    },
    // Pets are kept for good, with today's XP and Treat Time (so a New Season can't give a second treat today).
    ...(p.petActive ? { petActive: p.petActive } : {}),
    ...(p.petXpDay ? { petXpDay: { ...p.petXpDay } } : {}),
    ...(p.treatDate ? { treatDate: p.treatDate } : {}),
    ...(p.treatSeed !== undefined ? { treatSeed: p.treatSeed } : {}),
  };
}
