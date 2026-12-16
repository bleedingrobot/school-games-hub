/**
 * Every number in Diamond Drop (docs/DIAMOND-PLAN.md, section 3), so the rules, How to play, the simulator, the server
 * and the screens all read the same ones. Tuned with `npm run diamond:sim` (docs/DIAMOND-RULES.md has the pace tables).
 *
 * The ground is a box TICKS wide by FIELD_H tall in "field units" (screens scale it). The winch hangs at PIVOT, and the
 * claw's length along its angle is measured from there. y grows downwards.
 */

/** Steps a second. Every time in the rules is counted in ticks. */
export const TICKS_PER_SECOND = 30;

// ---- The ground ----
export const FIELD_W = 1000;
export const FIELD_H = 700;
/** Where the winch hangs (the claw's rope starts here). */
export const PIVOT = { x: 500, y: 40 } as const;
/** The top of the rock: nothing is buried above this. */
export const GROUND_Y = 130;
/** Things are buried only inside this slope from the winch (sideways ÷ down), so the claw can always reach them. */
export const REACH_SLOPE = 2.2;
/** Space kept between buried things. */
export const GAP = 8;

// ---- The claw ----
/** The claw swings between −SWING_RANGE and +SWING_RANGE tenths of a degree (−70° to +70°). */
export const SWING_RANGE = 700;
/** Tenths of a degree the claw swings each tick (60° a second). */
export const SWING_SPEED = 20;
/** The claw's own size when touching things. */
export const CLAW_R = 10;
/** Field units the claw travels out each tick. */
export const SHOOT_SPEED = 16;

export type Weight = 'empty' | 'light' | 'medium' | 'heavy' | 'veryHeavy' | 'rockSmall' | 'rockBig';
/** Field units the claw reels in each tick, by what it carries. */
export const REEL_SPEED: Record<Weight, number> = {
  empty: 24,
  light: 13,
  medium: 9,
  heavy: 6,
  veryHeavy: 4,
  rockSmall: 5,
  rockBig: 3,
};

// ---- Gems ----
export type GemId =
  | 'quartz' | 'jade' | 'amethyst' | 'topaz' | 'emerald' | 'sapphire' | 'ruby' | 'fireOpal' | 'starSapphire' | 'heartDiamond'
  | RareId;

export interface Gem {
  id: GemId;
  name: string;
  /** Coins, and gem value towards the level's target. */
  value: number;
  weight: Weight;
  /** Chance it slips on the way up (0 to 1). The Heart Diamond always slips twice instead. */
  slip: number;
  /** Size when buried. */
  r: number;
  /** The shallowest it is ever buried. */
  minY: number;
}

/** In order of rarity; the gem at index i is new on level i + 1. */
export const GEMS: readonly Gem[] = [
  { id: 'quartz', name: 'Quartz', value: 2, weight: 'light', slip: 0, r: 24, minY: GROUND_Y + 10 },
  { id: 'jade', name: 'Jade', value: 4, weight: 'light', slip: 0.1, r: 23, minY: 170 },
  { id: 'amethyst', name: 'Amethyst', value: 6, weight: 'light', slip: 0.2, r: 22, minY: 210 },
  { id: 'topaz', name: 'Topaz', value: 10, weight: 'medium', slip: 0.3, r: 21, minY: 250 },
  { id: 'emerald', name: 'Emerald', value: 15, weight: 'medium', slip: 0.35, r: 20, minY: 290 },
  { id: 'sapphire', name: 'Sapphire', value: 25, weight: 'medium', slip: 0.4, r: 19, minY: 330 },
  { id: 'ruby', name: 'Ruby', value: 40, weight: 'heavy', slip: 0.45, r: 18, minY: 370 },
  { id: 'fireOpal', name: 'Fire Opal', value: 60, weight: 'heavy', slip: 0.5, r: 17, minY: 410 },
  { id: 'starSapphire', name: 'Star Sapphire', value: 90, weight: 'heavy', slip: 0.55, r: 16, minY: 450 },
  { id: 'heartDiamond', name: 'Heart Diamond', value: 0, weight: 'veryHeavy', slip: 1, r: 22, minY: 610 },
];
export const GEM_IDS: readonly GemId[] = GEMS.map((g) => g.id);
export const gemOf = (id: GemId): Gem => GEMS[GEM_IDS.indexOf(id)] ?? RARE_GEMS.find((g) => g.id === id)!;

// ---- Rare gems (a pupil's idea, 18 Nov 2026) ----
/**
 * At most one rare gem is buried on each go of any level, or none. Each `chance` is that gem's real chance on a go; together
 * about 1 go in 4 has one (James, 19 Nov 2026: they used to stack, so about 7 goes in 10 had one, far too many).
 * Kept for good in the Gem Book (`lifetime.rare`): New Season never clears them. Buried near the bottom (James, 18 Nov
 * 2026), the rarest deepest (`minY`).
 */
export type RareId = 'moonstone' | 'sunstone' | 'frostCrystal' | 'rainbowOpal' | 'dragonEye' | 'galaxyGem' | 'phoenixGem';
export type RareTier = 'uncommon' | 'rare' | 'epic' | 'legendary';
export interface RareGem extends Gem {
  id: RareId;
  /** Chance (0 to 1) that this gem turns up on a go. All of them add up to the chance of any rare gem. */
  chance: number;
  tier: RareTier;
  /** A line for its Gem Book page. */
  about: string;
}
export const RARE_GEMS: readonly RareGem[] = [
  { id: 'moonstone', name: 'Moonstone', chance: 0.08, tier: 'uncommon', value: 20, weight: 'light', slip: 0.3, r: 24, minY: 480, about: 'Glows softly, like the moon over the hills.' },
  { id: 'sunstone', name: 'Sunstone', chance: 0.06, tier: 'uncommon', value: 25, weight: 'light', slip: 0.3, r: 24, minY: 490, about: 'Warm as a summer morning, full of golden sparkles.' },
  { id: 'frostCrystal', name: 'Frost Crystal', chance: 0.04, tier: 'rare', value: 35, weight: 'light', slip: 0.35, r: 24, minY: 500, about: 'A snowflake that never melts.' },
  { id: 'rainbowOpal', name: 'Rainbow Opal', chance: 0.03, tier: 'rare', value: 50, weight: 'medium', slip: 0.35, r: 24, minY: 510, about: 'Every colour of the rainbow, dancing inside.' },
  { id: 'dragonEye', name: "Dragon's Eye", chance: 0.02, tier: 'epic', value: 75, weight: 'medium', slip: 0.4, r: 25, minY: 520, about: 'Some say it still watches the dragon’s treasure.' },
  { id: 'galaxyGem', name: 'Galaxy Gem', chance: 0.015, tier: 'epic', value: 120, weight: 'medium', slip: 0.4, r: 25, minY: 540, about: 'A whole galaxy of stars, small enough to hold.' },
  { id: 'phoenixGem', name: 'Fablet Rose', chance: 0.01, tier: 'legendary', value: 250, weight: 'medium', slip: 0.45, r: 26, minY: 560, about: 'A rose made of glowing crystal. Only the luckiest miners ever see one.' },
];
export const RARE_IDS: readonly RareId[] = RARE_GEMS.map((g) => g.id);
export const isRare = (id: GemId | undefined | null): id is RareId => !!id && (RARE_IDS as readonly string[]).includes(id);
export const rareOf = (id: RareId): RareGem => RARE_GEMS.find((g) => g.id === id)!;
export const RARE_TIER_NAME: Record<RareTier, string> = { uncommon: 'Uncommon', rare: 'Rare', epic: 'Epic', legendary: 'Legendary' };
/** The chance shown in the Gem Book, as a pupil reads it ("1.5% chance"). */
export const chanceWords = (g: RareGem) => `${Math.round(g.chance * 1000) / 10}% chance`;

/** The Heart Diamond's two slips happen at these shares of the way up (from the level's seed, inside each range). */
export const DIAMOND_SLIPS: readonly [number, number][] = [[0.7, 0.85], [0.25, 0.45]];
/** A gem that slips does so somewhere between these shares of the way up. */
export const SLIP_AT: [number, number] = [0.3, 0.8];
/** A dropped gem falls this much further out along the claw's line before landing (from the seed). */
export const FALL_DISTANCE: [number, number] = [60, 140];
/** Coins for bringing up the Heart Diamond. */
export const DIAMOND_COINS = 150;

// ---- Rocks, sacks and crabs ----
export const ROCKS = {
  small: { r: 28, weight: 'rockSmall' as Weight },
  big: { r: 42, weight: 'rockBig' as Weight },
};
export const SACK_R = 22;
/** What a mystery sack can hold: coins (CHANCE shares), extra seconds, or a free boost for the next level. */
export const SACK = {
  coinsChance: 0.55,
  secondsChance: 0.3,
  /** Coins in a sack: from COINS_LOW + level × COINS_PER_LEVEL up to twice that. */
  coinsLow: 5,
  coinsPerLevel: 3,
  seconds: 5,
};
export const CRAB_R = 20;
/** Field units a crab scuttles each tick (from the seed, between these). */
export const CRAB_SPEED: [number, number] = [1, 2.2];
/** Chance a crab is carrying a gem (otherwise it's worth nothing and light). */
export const CRAB_GEM_CHANCE = 0.7;

// ---- The 10 levels ----
export interface LevelSpec {
  level: number;
  place: string;
  /** The new gem on this level. */
  gem: GemId;
  seconds: number;
  /** Gem value to bank to pass (level 10: catch the Heart Diamond instead). */
  target: number;
  /** How many of each gem are buried (index = GEMS index). */
  gems: readonly number[];
  smallRocks: number;
  bigRocks: number;
  sacks: number;
  crabs: number;
  /** Monster Dig caverns (levels 11 to 20) only: monsters buried, where they live, and the cavern's goal. */
  cavern?: CavernSpec;
  /** Fossil Dig beds (levels 21 to 30) only: fossils buried, which skeletons are found there, and the bed's goal. */
  bed?: BedSpec;
  /** Asteroid Mine levels (31 to 40) only: space finds buried, what moves, and the level's goal. */
  asteroid?: AsteroidSpec;
  /** Burrow Boss fights (levels 101 to 104) only: the boss, its health, how it moves and its chest. */
  boss?: BossSpec;
}

// ---- Monster Dig (docs/DIAMOND-MONSTERS-PLAN.md): 10 caverns below the Heart Diamond ----
/** Which Maths Monsters type a cavern's monsters mostly are ('all': any). */
export type Habitat = 'leaf' | 'water' | 'fire' | 'ice' | 'spark' | 'stone' | 'all';
/** How rare a monster is in the Monster Dig (rarest last). */
export type DigTier = 'common' | 'uncommon' | 'rare' | 'giant' | 'ultra';
export const DIG_TIERS: readonly DigTier[] = ['common', 'uncommon', 'rare', 'giant', 'ultra'];
export interface CavernGoal {
  /** Monsters to bring up. */
  count: number;
  /** Count different kinds instead of every monster. */
  kinds?: boolean;
  /** At least one monster this rare or rarer. */
  atLeast?: DigTier;
}
export interface CavernSpec {
  habitat: Habitat;
  monsters: number;
  goal: CavernGoal;
  /** Tiers made more likely in this cavern (times their chance). */
  favour?: Partial<Record<DigTier, number>>;
}

export const LEVELS: readonly LevelSpec[] = [
  { level: 1, place: 'Grassy Topsoil', gem: 'quartz', seconds: 60, target: 15, gems: [12], smallRocks: 3, bigRocks: 1, sacks: 1, crabs: 0 },
  { level: 2, place: 'Clay Bank', gem: 'jade', seconds: 60, target: 25, gems: [8, 7], smallRocks: 3, bigRocks: 2, sacks: 1, crabs: 0 },
  { level: 3, place: 'Old River Gravel', gem: 'amethyst', seconds: 60, target: 40, gems: [6, 6, 5], smallRocks: 4, bigRocks: 2, sacks: 1, crabs: 0 },
  { level: 4, place: 'Glow-worm Cave', gem: 'topaz', seconds: 70, target: 55, gems: [5, 5, 5, 4], smallRocks: 4, bigRocks: 2, sacks: 2, crabs: 0 },
  { level: 5, place: 'Crystal Hollow', gem: 'emerald', seconds: 70, target: 70, gems: [4, 4, 4, 4, 3], smallRocks: 4, bigRocks: 3, sacks: 2, crabs: 0 },
  { level: 6, place: 'Underground Lake', gem: 'sapphire', seconds: 70, target: 100, gems: [3, 4, 4, 4, 3, 3], smallRocks: 4, bigRocks: 3, sacks: 2, crabs: 2 },
  { level: 7, place: 'Fossil Seam', gem: 'ruby', seconds: 75, target: 145, gems: [3, 3, 3, 4, 3, 3, 2], smallRocks: 5, bigRocks: 3, sacks: 2, crabs: 2 },
  { level: 8, place: 'Hot Springs', gem: 'fireOpal', seconds: 80, target: 200, gems: [2, 3, 3, 3, 3, 3, 3, 2], smallRocks: 5, bigRocks: 3, sacks: 2, crabs: 3 },
  { level: 9, place: 'Magma Edge', gem: 'starSapphire', seconds: 80, target: 240, gems: [2, 2, 3, 3, 3, 3, 3, 2, 2], smallRocks: 5, bigRocks: 4, sacks: 2, crabs: 3 },
  { level: 10, place: 'The Diamond Heart', gem: 'heartDiamond', seconds: 90, target: 0, gems: [2, 2, 2, 3, 3, 3, 2, 2, 1, 1], smallRocks: 4, bigRocks: 4, sacks: 2, crabs: 2 },
];
/** The level holding the Heart Diamond: the end of the first version of the game. */
export const LAST_LEVEL = LEVELS.length;

/** The caverns' gems: a thinner mix than level 9 (the monsters are the point), never the Heart Diamond. */
const CAVE_GEMS = [2, 2, 2, 2, 2, 2, 1, 1, 1] as const;
const cave = (level: number, place: string, seconds: number, habitat: Habitat, monsters: number, goal: CavernGoal, favour?: CavernSpec['favour']): LevelSpec => ({
  level, place, gem: 'starSapphire', seconds, target: 0, gems: CAVE_GEMS, smallRocks: 4, bigRocks: 3, sacks: 2, crabs: 1,
  cavern: { habitat, monsters, goal, ...(favour ? { favour } : {}) },
});
export const CAVERNS: readonly LevelSpec[] = [
  cave(11, 'Mossy Burrows', 70, 'leaf', 6, { count: 3 }),
  cave(12, 'Drip Grotto', 70, 'water', 7, { count: 4 }),
  cave(13, 'Ember Tunnels', 70, 'fire', 7, { count: 4 }),
  cave(14, 'Frost Vault', 80, 'ice', 8, { count: 5 }),
  cave(15, 'Spark Seam', 75, 'spark', 8, { count: 5 }),
  cave(16, 'Boulder Deep', 80, 'stone', 9, { count: 5, atLeast: 'uncommon' }),
  cave(17, 'Mixed Hollow', 80, 'all', 9, { count: 5, kinds: true }),
  cave(18, "Giants' Rest", 85, 'all', 9, { count: 4, atLeast: 'rare' }, { giant: 2 }),
  cave(19, 'Starlit Chasm', 85, 'all', 10, { count: 6, atLeast: 'rare' }),
  cave(20, 'The Monster Heart', 90, 'all', 11, { count: 7 }, { ultra: 2 }),
];
export const FIRST_CAVERN = LAST_LEVEL + 1;
export const LAST_CAVERN = LAST_LEVEL + CAVERNS.length;
export const isCavern = (level: number) => level >= FIRST_CAVERN && level <= LAST_CAVERN;

// ---- Fossil Dig (docs/DIAMOND-FOSSILS-PLAN.md): 10 fossil beds below the caverns ----
/** How rare a fossil is (rarest last): each skeleton has one tier, and so do all its bones. */
export type FossilTier = 'common' | 'uncommon' | 'rare' | 'super';
export const FOSSIL_TIERS: readonly FossilTier[] = ['common', 'uncommon', 'rare', 'super'];
export interface BedGoal {
  /** Fossil bones to bring up (a Golden Ammonite counts too). */
  count: number;
  /** At least one bone this rare or rarer. */
  atLeast?: FossilTier;
  /** Bones from at least this many different skeletons. */
  skeletons?: number;
  /** Bring up the Megalodon bone buried deep in the bed (bed 10). */
  megalodon?: true;
}
export interface BedSpec {
  /** Fossil spots (bed 10's deep Megalodon bone is extra). */
  fossils: number;
  goal: BedGoal;
  /** Skeletons found here twice as often as others of their tier. */
  home?: readonly string[];
}
const bed = (level: number, place: string, seconds: number, fossils: number, goal: BedGoal, home?: readonly string[]): LevelSpec => ({
  level, place, gem: 'starSapphire', seconds, target: 0, gems: CAVE_GEMS, smallRocks: 4, bigRocks: 3, sacks: 2, crabs: 1,
  bed: { fossils, goal, ...(home ? { home } : {}) },
});
export const BEDS: readonly LevelSpec[] = [
  bed(21, 'Moa Swamp', 70, 6, { count: 3 }, ['moa']),
  bed(22, 'Penguin Cliffs', 70, 7, { count: 4 }, ['kumimanu']),
  bed(23, 'Tar Pits', 75, 7, { count: 4 }, ['triceratops']),
  bed(24, 'Amber Forest', 75, 8, { count: 5 }, ['stegosaurus']),
  bed(25, 'Sea Reptile Reef', 80, 8, { count: 5, atLeast: 'uncommon' }, ['mosasaur', 'plesiosaur']),
  bed(26, 'Ice Age Cave', 80, 9, { count: 5, skeletons: 2 }, ['sabretooth']),
  bed(27, 'Mammoth Steppe', 85, 9, { count: 6 }, ['mammoth']),
  bed(28, 'Dino Valley', 85, 10, { count: 6, atLeast: 'rare' }, ['trex']),
  bed(29, 'Volcanic Ash Layer', 90, 10, { count: 7 }, ['brachiosaurus']),
  bed(30, 'The Bone Heart', 90, 9, { count: 0, megalodon: true }),
];
export const FIRST_BED = LAST_CAVERN + 1;
export const LAST_BED = LAST_CAVERN + BEDS.length;
export const isBed = (level: number) => level >= FIRST_BED && level <= LAST_BED;

// ---- Asteroid Mine (docs/DIAMOND-ASTEROID-PLAN.md): 10 asteroid levels below the Fossil Dig, where things move ----
/** How rare a space find is (rarest last). Only the Star Heart is super rare. */
export type SpaceTier = 'common' | 'uncommon' | 'rare' | 'super';
export const SPACE_TIERS: readonly SpaceTier[] = ['common', 'uncommon', 'rare', 'super'];
export interface SpaceGoal {
  /** Space finds to bring up (a Shooting Star counts too). */
  count: number;
  /** At least one find this rare or rarer. */
  atLeast?: SpaceTier;
  /** Finds of at least this many different kinds. */
  kinds?: number;
  /** Bring up the Star Heart (level 40). */
  heart?: true;
}
export interface AsteroidSpec {
  /** Find spots (level 40's Star Heart is extra). */
  finds: number;
  goal: SpaceGoal;
  /** Drift: this share of the loose things (gems, small rocks, sacks, finds) drift slowly about, this fast (field units a tick). */
  drift?: { share: number; speed: readonly [number, number] };
  /** Orbit rings: small rocks and a find spinning round a big rock. */
  orbits: number;
  /** A meteor shower sweeps through every SHOWER_EVERY ticks and knocks the loose rocks about. */
  showers?: true;
  /** Black Hole Edge: the finds drift slowly towards the black hole in the middle. */
  pull?: true;
  /** The Star Heart, deep in the middle, with big rocks orbiting round it (level 40). */
  heart?: true;
}
const rock = (level: number, place: string, seconds: number, finds: number, goal: SpaceGoal, moving: Omit<AsteroidSpec, 'finds' | 'goal'>): LevelSpec => ({
  level, place, gem: 'starSapphire', seconds, target: 0, gems: CAVE_GEMS, smallRocks: 4, bigRocks: 3, sacks: 2, crabs: 1,
  asteroid: { finds, goal, ...moving },
});
const SLOW: AsteroidSpec['drift'] = { share: 0.4, speed: [0.15, 0.35] };
const DRIFT: AsteroidSpec['drift'] = { share: 0.5, speed: [0.25, 0.55] };
export const ASTEROIDS: readonly LevelSpec[] = [
  rock(31, 'Launch Pad Rock', 70, 6, { count: 3 }, { drift: SLOW, orbits: 0 }),
  rock(32, 'Moon Dust Plains', 70, 7, { count: 4 }, { drift: DRIFT, orbits: 0 }),
  rock(33, 'Comet Tail', 75, 7, { count: 4 }, { drift: DRIFT, orbits: 1 }),
  rock(34, 'Red Planet Rubble', 75, 8, { count: 5 }, { drift: DRIFT, orbits: 1 }),
  rock(35, 'Crystal Asteroid', 80, 8, { count: 5, atLeast: 'uncommon' }, { orbits: 2 }),
  rock(36, 'Ring Belt', 80, 9, { count: 5, kinds: 2 }, { orbits: 1, showers: true }),
  rock(37, 'Nebula Cloud', 80, 9, { count: 6 }, { drift: SLOW, orbits: 0, showers: true }),
  rock(38, 'Black Hole Edge', 85, 10, { count: 6, atLeast: 'rare' }, { orbits: 0, pull: true }),
  rock(39, 'Solar Flare Zone', 85, 10, { count: 7 }, { orbits: 1, showers: true }),
  rock(40, 'The Star Heart', 90, 9, { count: 0, heart: true }, { orbits: 0, heart: true }),
];
export const FIRST_ASTEROID = LAST_BED + 1;
export const LAST_ASTEROID = LAST_BED + ASTEROIDS.length;
export const isAsteroid = (level: number) => level >= FIRST_ASTEROID && level <= LAST_ASTEROID;
/** The deepest level of all. */
export const LAST_DEPTH = LAST_ASTEROID;
/** Low gravity: on the asteroids everything reels up this many times as fast. */
export const LOW_GRAVITY = 1.25;
/** A meteor shower every this many ticks (20 seconds), on shower levels. */
export const SHOWER_EVERY = 20 * TICKS_PER_SECOND;

// ---- Burrow Boss (docs/DIAMOND-BOSS-PLAN.md): a boss at the bottom of each part, fought with weak-spot Strikes ----
export type BossId = 'grumble' | 'wriggla' | 'bonejaw' | 'moleKing';
export interface BossSpec {
  id: BossId;
  name: string;
  /** What it is, for a pupil ("the Giant Mole"). */
  what: string;
  /** Opens for good once this level (the last of its part) was ever passed. */
  after: number;
  /** Hits on a weak spot to win. */
  health: number;
  /** Boss Chest coins for the day's counted win. */
  chest: number;
  /** Body size, and where it tunnels: side to side between xMin and xMax at depth y, `speed` field units a tick. */
  r: number;
  y: number;
  xMin: number;
  xMax: number;
  speed: number;
  /** It kicks up `kick` rocks into the field every `kickEvery` seconds. */
  kickEvery: number;
  kick: number;
  /** Small rocks lying in the field when the fight starts. */
  rocks: number;
  /** Weak spot size (smaller is harder to hit). */
  spot: number;
  /** The claw look (Workshop item id) its first win gives. */
  claw: string;
}
/** The boss fights' level ids: well clear of the digging levels (1 to 40), so they never clash. */
export const FIRST_BOSS = 101;
const boss = (level: number, place: string, spec: BossSpec): LevelSpec => ({
  level, place, gem: 'starSapphire', seconds: BOSS_SECONDS, target: 0, gems: [], smallRocks: 0, bigRocks: 0, sacks: 0, crabs: 0, boss: spec,
});
/** Every boss fight lasts this long (the clock stops for Strike! questions). */
export const BOSS_SECONDS = 90;
export const BOSSES: readonly LevelSpec[] = [
  boss(101, 'Grumble’s Burrow', { id: 'grumble', name: 'Grumble', what: 'the Giant Mole', after: 10, health: 6, chest: 100, r: 70, y: 575, xMin: 260, xMax: 740, speed: 1.6, kickEvery: 6, kick: 1, rocks: 3, spot: 8, claw: 'mole-paw' }),
  boss(102, 'Wriggla’s Nest', { id: 'wriggla', name: 'Queen Wriggla', what: 'the cave worm', after: 20, health: 8, chest: 200, r: 66, y: 570, xMin: 230, xMax: 770, speed: 1.6, kickEvery: 6, kick: 1, rocks: 3, spot: 13, claw: 'worm-hook' }),
  boss(103, 'Bonejaw’s Lair', { id: 'bonejaw', name: 'Old Bonejaw', what: 'the fossil dragon', after: 30, health: 10, chest: 300, r: 64, y: 565, xMin: 210, xMax: 790, speed: 1.6, kickEvery: 6, kick: 1, rocks: 3, spot: 13, claw: 'bone-talon' }),
  boss(104, 'The Meteor Crater', { id: 'moleKing', name: 'The Meteor Mole King', what: 'king of the asteroid moles', after: 40, health: 12, chest: 400, r: 62, y: 560, xMin: 200, xMax: 800, speed: 1.5, kickEvery: 5, kick: 1, rocks: 4, spot: 16, claw: 'meteor-grabber' }),
];
export const LAST_BOSS = FIRST_BOSS + BOSSES.length - 1;
export const isBoss = (level: number) => level >= FIRST_BOSS && level <= LAST_BOSS;
export const BOSS_IDS: readonly BossId[] = BOSSES.map((b) => b.boss!.id);
export const bossSpec = (id: BossId): BossSpec => BOSSES.find((b) => b.boss!.id === id)!.boss!;
/** A level any pupil might ask to start: a digging level or a boss fight. */
export const isLevel = (level: number) => Number.isInteger(level) && ((level >= 1 && level <= LAST_DEPTH) || isBoss(level));
/** Most Strike! questions in one fight. After that a weak-spot hit counts without a question. */
export const BOSS_QUESTION_CAP = 12;
/** Speed Strike: beat a boss with at least this many seconds left. */
export const SPEED_STRIKE_SECONDS = 30;

export const levelSpec = (level: number): LevelSpec =>
  isBoss(level) ? BOSSES[level - FIRST_BOSS] : level > LAST_BED ? ASTEROIDS[level - FIRST_ASTEROID] : level > LAST_CAVERN ? BEDS[level - FIRST_BED] : level > LAST_LEVEL ? CAVERNS[level - FIRST_CAVERN] : LEVELS[level - 1];
/** A field is made again (from the next seed in line) until its gems are worth at least this many times the target. */
export const FIELD_VALUE_MARGIN = 1.5;
/** Big rocks placed just above the Heart Diamond on level 10 (counted in bigRocks). */
export const DIAMOND_GUARDS = 2;
/** Extra room either side of the clear line down to the Heart Diamond. */
export const DIAMOND_CORRIDOR = 6;
/** The claw must reach the Heart Diamond first at this many whole degrees at least, so the gap isn't too fiddly. */
export const DIAMOND_OPENING = 6;

// ---- Hold on! ----
/** Most Hold on! questions in one level. After that nothing slips. */
export const QUESTION_CAP = 6;
export const QUESTION_CAP_LAST = 8;
export const questionCap = (level: number) => (isBoss(level) ? BOSS_QUESTION_CAP : level === LAST_LEVEL || level === LAST_CAVERN || level === LAST_BED || level === LAST_ASTEROID ? QUESTION_CAP_LAST : QUESTION_CAP);

// ---- Stars ----
/** Two stars: passed with at least this many seconds left. */
export const STAR_TWO_SECONDS = 15;

// ---- Boosts (the next level only, at most one of each) ----
export type BoostId = 'strongWinch' | 'luckyCharm' | 'extraTime' | 'rockBlaster' | 'monsterLure' | 'monsterNet' | 'fossilBrush' | 'digMap' | 'tractorBeam' | 'starScanner';
export interface Boost {
  id: BoostId;
  name: string;
  /** Price: base + perLevel × level. */
  base: number;
  perLevel: number;
  about: string;
  /** Only in the Monster Dig caverns. */
  caverns?: true;
  /** Only in the Fossil Dig beds. */
  beds?: true;
  /** Only on the Asteroid Mine's levels. */
  asteroids?: true;
}
export const BOOSTS: readonly Boost[] = [
  { id: 'strongWinch', name: 'Strong Winch', base: 20, perLevel: 10, about: 'Heavy things reel up 50% faster.' },
  { id: 'luckyCharm', name: 'Lucky Charm', base: 15, perLevel: 10, about: 'Gems slip half as often.' },
  { id: 'extraTime', name: 'Extra Time', base: 10, perLevel: 5, about: '10 more seconds.' },
  { id: 'rockBlaster', name: 'Rock Blaster', base: 10, perLevel: 5, about: 'The first rock you grab turns to dust.' },
  // Monster Dig (James, 25 Nov 2026). Prices use the cavern's number from 1 (cavern 1 is level 11).
  { id: 'monsterLure', name: 'Monster Lure', base: 30, perLevel: 5, about: 'Rare monsters turn up half as often again.', caverns: true },
  { id: 'monsterNet', name: 'Monster Net', base: 25, perLevel: 5, about: 'The first monster that wriggles is caught for free.', caverns: true },
  // Fossil Dig (docs/DIAMOND-FOSSILS-PLAN.md). Prices use the bed's number from 1 (bed 1 is level 21).
  { id: 'fossilBrush', name: 'Fossil Brush', base: 25, perLevel: 5, about: 'The first fossil that cracks comes up anyway.', beds: true },
  { id: 'digMap', name: 'Dig Map', base: 20, perLevel: 5, about: 'Shows whose bone each fossil is before you dig.', beds: true },
  // Asteroid Mine (docs/DIAMOND-ASTEROID-PLAN.md). Prices use the asteroid's number from 1 (asteroid 1 is level 31).
  { id: 'tractorBeam', name: 'Tractor Beam', base: 25, perLevel: 5, about: 'The first space find that wobbles comes up anyway.', asteroids: true },
  { id: 'starScanner', name: 'Star Scanner', base: 20, perLevel: 5, about: 'Shows which space finds are buried before you drop.', asteroids: true },
];
export const BOOST_IDS: readonly BoostId[] = BOOSTS.map((b) => b.id);
/** The boosts a mystery sack can give (the first four, so sacks are as they always were). */
export const SACK_BOOST_IDS: readonly BoostId[] = ['strongWinch', 'luckyCharm', 'extraTime', 'rockBlaster'];
/** The boosts on sale before a level. */
export const boostsFor = (level: number): readonly Boost[] => (isBoss(level) ? [] : BOOSTS).filter((b) => (b.caverns ? isCavern(level) : b.beds ? isBed(level) : b.asteroids ? isAsteroid(level) : true));
/** The number a boost's price is worked out from: the level, or the cavern's own number (1 to 10) in the Monster Dig. */
export const priceLevel = (level: number) => (isAsteroid(level) ? level - LAST_BED : isBed(level) ? level - LAST_CAVERN : isCavern(level) ? level - LAST_LEVEL : level);
/** Monster Lure: rare, giant and ultra monsters this many times as likely. */
export const MONSTER_LURE = 1.5;
/** Strong Winch: everything heavier than light reels this many times as fast. */
export const STRONG_WINCH = 1.5;
/** Lucky Charm: slip chances times this (not the Heart Diamond's). */
export const LUCKY_CHARM = 0.5;
export const EXTRA_TIME_SECONDS = 10;

// ---- The guided first go (level 1) ----
/** Until the first catch the claw swings slowly and only this far each way, over a big quartz straight below. */
export const STARTER = {
  swingRange: 150,
  swingSpeed: 8,
  quartz: { x: PIVOT.x, y: 250, r: 62, value: 5 },
};

// ---- Coins and the Workshop ----
/** A replay, or a try that doesn't pass, keeps this share of its coins (rounded down). Passing a new level keeps them all. */
export const REPLAY_COIN_SHARE = 0.12;

export type Slot = 'head' | 'rope' | 'trail' | 'catch' | 'winch' | 'hat';
export const SLOTS: readonly Slot[] = ['head', 'rope', 'trail', 'catch', 'winch', 'hat'];
export type Rarity = 'common' | 'cool' | 'epic' | 'legendary';
export const RARITY_PRICE: Record<Rarity, number> = { common: 100, cool: 250, epic: 600, legendary: 1800 };
/** The special of the week costs this share of its price (rounded to 5). */
export const SPECIAL_SHARE = 0.6;
/** Week numbers count Mondays from this New Zealand date (a Monday). */
export const WEEK_ZERO = '2024-01-01';

export type AchievementMeasure = 'diamond_found' | 'diamond_stars' | 'diamond_kinds' | 'diamond_grips';
export type RareMeasure = 'diamond_rare_kinds' | 'diamond_rare_total' | 'diamond_phoenix';
export type MonsterMeasure = 'diamond_monster_kinds' | 'diamond_monster_total' | 'diamond_monster_shiny' | 'diamond_monster_giant' | 'diamond_monster_ultra';
export type FossilMeasure = 'diamond_fossil_bones' | 'diamond_fossil_skeletons' | 'diamond_fossil_half' | 'diamond_fossil_ammonite' | 'diamond_fossil_megalodon';
export type FindMeasure = 'diamond_find_kinds' | 'diamond_find_lily';
export type SpaceMeasure = 'diamond_space_kinds' | 'diamond_space_shooting' | 'diamond_space_heart' | 'diamond_space_dodger' | 'diamond_space_stars';
export type BossMeasure = 'diamond_boss_kinds' | 'diamond_boss_mole' | 'diamond_boss_worm' | 'diamond_boss_dragon' | 'diamond_boss_king' | 'diamond_boss_speed';
/** Each boss's own achievement measure (1 once it has been beaten). */
export const BOSS_MEASURE: Record<BossId, BossMeasure> = { grumble: 'diamond_boss_mole', wriggla: 'diamond_boss_worm', bonejaw: 'diamond_boss_dragon', moleKing: 'diamond_boss_king' };
export type JewelMeasure = 'diamond_jewel_kinds' | 'diamond_jewel_sparkle' | 'diamond_jewel_crown';
export type PetMeasure = 'diamond_pet_count' | 'diamond_pet_level' | 'diamond_pet_treats';
export interface WorkshopItem {
  id: string;
  name: string;
  slot: Slot;
  rarity: Rarity;
  /** Can't be bought: comes with this achievement (or this many Monster Book kinds). */
  earnedBy?: AchievementMeasure | 'diamond_monster_kinds' | 'diamond_fossil_skeletons' | 'diamond_space_kinds' | BossMeasure;
  /** What `earnedBy` must reach, when not ACHIEVEMENT_NEEDS's number. */
  needs?: number;
}
/** What each earning achievement needs (docs/DIAMOND-PLAN.md, section 6.5). */
export const ACHIEVEMENT_NEEDS: Record<AchievementMeasure, number> = {
  diamond_found: 1,
  diamond_stars: 30,
  diamond_kinds: 9,
  diamond_grips: 10,
};

/**
 * The hub achievements (docs/DIAMOND-PLAN.md, section 6.5), as the migration lists them in achievement_types: the game
 * celebrates one when a level's result crosses its goal. All kept through New Season.
 */
export const ACHIEVEMENTS = [
  { id: 'diamond-first-catch', name: 'First Catch', emoji: '💎', measure: 'diamond_gems', goal: 1, for: 'Catch your first gem' },
  { id: 'diamond-firm-grip', name: 'Firm Grip: 10 slipping gems', emoji: '✊', measure: 'diamond_grips', goal: 10, for: 'Hold on to 10 slipping gems' },
  { id: 'diamond-halfway', name: 'Halfway Down: pass level 5', emoji: '⛏️', measure: 'diamond_level', goal: 5, for: 'Pass level 5' },
  { id: 'diamond-collector', name: 'Gem Collector: every kind of gem', emoji: '📖', measure: 'diamond_kinds', goal: 9, for: 'Catch every kind of gem' },
  { id: 'diamond-finder', name: 'Diamond Finder', emoji: '💖', measure: 'diamond_found', goal: 1, for: 'Catch the Heart Diamond' },
  { id: 'diamond-star-miner', name: 'Star Miner: all 30 stars', emoji: '⭐', measure: 'diamond_stars', goal: 30, for: '3 stars on every level' },
  // Rare gems (migration 20261118003400): kept for good, like the rest.
  { id: 'diamond-lucky-find', name: 'Lucky Find: a rare gem', emoji: '🍀', measure: 'diamond_rare_kinds', goal: 1, for: 'Catch your first rare gem' },
  { id: 'diamond-rare-hunter', name: 'Rare Hunter: 4 rare gems', emoji: '🔮', measure: 'diamond_rare_kinds', goal: 4, for: 'Catch 4 different rare gems' },
  { id: 'diamond-rare-hoard', name: 'Rare Hoard: 25 rare gems', emoji: '👑', measure: 'diamond_rare_total', goal: 25, for: 'Catch 25 rare gems' },
  { id: 'diamond-phoenix', name: 'Fablet Rose Finder', emoji: '🌹', measure: 'diamond_phoenix', goal: 1, for: 'Catch the Fablet Rose (1% chance!)' },
  { id: 'diamond-full-book', name: 'Complete Collection: all 7 rare gems', emoji: '🏆', measure: 'diamond_rare_kinds', goal: 7, for: 'Catch all 7 rare gems' },
  // Monster Dig (migration 20261125000400): kept for good.
  { id: 'diamond-monster-first', name: 'Monster Catcher', emoji: '🐾', measure: 'diamond_monster_kinds', goal: 1, for: 'Catch your first monster in the Monster Dig' },
  { id: 'diamond-monster-spotter', name: 'Monster Spotter: 10 kinds', emoji: '🔎', measure: 'diamond_monster_kinds', goal: 10, for: 'Catch 10 different monsters' },
  { id: 'diamond-monster-keeper', name: 'Monster Keeper: 30 kinds', emoji: '📗', measure: 'diamond_monster_kinds', goal: 30, for: 'Catch 30 different monsters' },
  { id: 'diamond-monster-shiny', name: 'Shiny Finder', emoji: '✨', measure: 'diamond_monster_shiny', goal: 1, for: 'Catch a shiny monster' },
  { id: 'diamond-monster-giant', name: 'Giant Tamer', emoji: '😴', measure: 'diamond_monster_giant', goal: 1, for: 'Catch a sleeping giant' },
  { id: 'diamond-monster-ultra', name: 'Ultra Catch', emoji: '🌟', measure: 'diamond_monster_ultra', goal: 1, for: 'Catch an ultra rare monster' },
  { id: 'diamond-monster-book', name: 'Full Monster Book: all 75', emoji: '🏆', measure: 'diamond_monster_kinds', goal: 75, for: 'Catch all 75 monsters' },
  // Fossil Dig (docs/DIAMOND-FOSSILS-PLAN.md): kept for good.
  { id: 'diamond-fossil-first', name: 'First Fossil', emoji: '🦴', measure: 'diamond_fossil_bones', goal: 1, for: 'Dig up your first fossil bone' },
  { id: 'diamond-fossil-half', name: 'Half a Dino', emoji: '🦕', measure: 'diamond_fossil_half', goal: 1, for: 'Find half the bones of any skeleton' },
  { id: 'diamond-fossil-whole', name: 'Whole Skeleton', emoji: '🦖', measure: 'diamond_fossil_skeletons', goal: 1, for: 'Find every bone of a skeleton' },
  { id: 'diamond-fossil-five', name: 'Five Skeletons', emoji: '🏛️', measure: 'diamond_fossil_skeletons', goal: 5, for: 'Finish 5 skeletons in the Fossil Museum' },
  { id: 'diamond-fossil-ammonite', name: 'Golden Ammonite', emoji: '🐚', measure: 'diamond_fossil_ammonite', goal: 1, for: 'Dig up a Golden Ammonite' },
  { id: 'diamond-fossil-megalodon', name: 'Megalodon!', emoji: '🦈', measure: 'diamond_fossil_megalodon', goal: 1, for: 'Bring up a Megalodon bone' },
  { id: 'diamond-fossil-museum', name: 'Full Museum: all 12', emoji: '🏆', measure: 'diamond_fossil_skeletons', goal: 12, for: 'Finish all 12 skeletons' },
  // Rare Bone Book (docs/DIAMOND-RARE-BONES-PLAN.md): kept for good.
  { id: 'diamond-find-first', name: 'Lucky Dig', emoji: '🥚', measure: 'diamond_find_kinds', goal: 1, for: 'Dig up your first rare find' },
  { id: 'diamond-find-hunter', name: 'Rare Bone Hunter: 4 finds', emoji: '🔍', measure: 'diamond_find_kinds', goal: 4, for: 'Dig up 4 different rare finds' },
  { id: 'diamond-find-book', name: 'Full Rare Bone Book: all 8', emoji: '📕', measure: 'diamond_find_kinds', goal: 8, for: 'Dig up all 8 rare finds' },
  { id: 'diamond-find-lily', name: 'Lily White Finder', emoji: '🤍', measure: 'diamond_find_lily', goal: 1, for: 'Dig up the Lily White Bone (1 in 200 goes!)' },
  // Asteroid Mine (docs/DIAMOND-ASTEROID-PLAN.md): kept for good.
  { id: 'diamond-space-first', name: 'First Meteorite', emoji: '☄️', measure: 'diamond_space_kinds', goal: 1, for: 'Bring up your first space find in the Asteroid Mine' },
  { id: 'diamond-space-half', name: 'Half the Chart: 6 kinds', emoji: '🔭', measure: 'diamond_space_kinds', goal: 6, for: 'Find 6 different space finds for the Star Chart' },
  { id: 'diamond-space-chart', name: 'Full Star Chart: all 12', emoji: '🌌', measure: 'diamond_space_kinds', goal: 12, for: 'Find all 12 space finds' },
  { id: 'diamond-space-shooting', name: 'Shooting Star', emoji: '🌠', measure: 'diamond_space_shooting', goal: 1, for: 'Catch a Shooting Star (1 in 80 find spots!)' },
  { id: 'diamond-space-heart', name: 'Star Heart', emoji: '💫', measure: 'diamond_space_heart', goal: 1, for: 'Bring up the Star Heart' },
  { id: 'diamond-space-dodger', name: 'Shower Dodger', emoji: '🛡️', measure: 'diamond_space_dodger', goal: 1, for: 'Pass a meteor shower level without one empty drop' },
  { id: 'diamond-space-ace', name: 'Space Ace: all 30 stars', emoji: '🚀', measure: 'diamond_space_stars', goal: 30, for: '3 stars on all 10 asteroid levels' },
  // Burrow Boss (docs/DIAMOND-BOSS-PLAN.md): kept for good.
  { id: 'diamond-boss-first', name: 'Boss Beater', emoji: '🥊', measure: 'diamond_boss_kinds', goal: 1, for: 'Beat your first Burrow Boss' },
  { id: 'diamond-boss-mole', name: 'Mole Mauler', emoji: '🐹', measure: 'diamond_boss_mole', goal: 1, for: 'Beat Grumble the Giant Mole' },
  { id: 'diamond-boss-worm', name: 'Worm Wrangler', emoji: '🪱', measure: 'diamond_boss_worm', goal: 1, for: 'Beat Queen Wriggla, the cave worm' },
  { id: 'diamond-boss-dragon', name: 'Dragon Tamer', emoji: '🐉', measure: 'diamond_boss_dragon', goal: 1, for: 'Beat Old Bonejaw, the fossil dragon' },
  { id: 'diamond-boss-king', name: 'Mole King Crusher', emoji: '👑', measure: 'diamond_boss_king', goal: 1, for: 'Beat the Meteor Mole King' },
  { id: 'diamond-boss-speed', name: 'Speed Strike', emoji: '⚡', measure: 'diamond_boss_speed', goal: 1, for: 'Beat any boss with 30 seconds left' },
  { id: 'diamond-boss-all', name: 'All Four Bosses', emoji: '🏆', measure: 'diamond_boss_kinds', goal: 4, for: 'Beat all four Burrow Bosses' },
  // Jeweller's Bench (docs/DIAMOND-JEWELLER-PLAN.md): kept for good.
  { id: 'diamond-jewel-first', name: 'First Jewel', emoji: '💍', measure: 'diamond_jewel_kinds', goal: 1, for: 'Make your first piece at the Jeweller’s Bench' },
  { id: 'diamond-jewel-five', name: 'Five Jewels', emoji: '📿', measure: 'diamond_jewel_kinds', goal: 5, for: 'Make 5 different pieces at the Jeweller’s Bench' },
  { id: 'diamond-jewel-sparkle', name: 'Sparkle Master', emoji: '✨', measure: 'diamond_jewel_sparkle', goal: 1, for: 'Polish a piece to 3 sparkles' },
  { id: 'diamond-jewel-royal', name: 'Royal Collection: all 16', emoji: '🏰', measure: 'diamond_jewel_kinds', goal: 16, for: 'Make all 16 pieces for your Jewel Case' },
  { id: 'diamond-jewel-crown', name: 'Crowned', emoji: '👑', measure: 'diamond_jewel_crown', goal: 1, for: 'Make the Heart Diamond Crown' },
  // Dig Pets (docs/DIAMOND-PET-PLAN.md): kept for good.
  { id: 'diamond-pet-hatched', name: 'Hatched!', emoji: '🥚', measure: 'diamond_pet_count', goal: 1, for: 'Hatch your first Dig Pet' },
  { id: 'diamond-pet-friends', name: 'Best Friends: pet level 3', emoji: '🤝', measure: 'diamond_pet_level', goal: 3, for: 'Grow a Dig Pet to level 3' },
  { id: 'diamond-pet-super', name: 'Super Pet: pet level 5', emoji: '🌟', measure: 'diamond_pet_level', goal: 5, for: 'Grow a Dig Pet to level 5' },
  { id: 'diamond-pet-two', name: 'Two Pets', emoji: '🐾', measure: 'diamond_pet_count', goal: 2, for: 'Hatch a second Dig Pet' },
  { id: 'diamond-pet-treats', name: 'Treat Time: 10 days', emoji: '🍪', measure: 'diamond_pet_treats', goal: 10, for: 'Play Treat Time on 10 different days' },
] as const;
/** Boss trophy steps: bosses beaten for bronze, silver and gold. */
export const BOSS_CUP_STEPS = [1, 3, 4] as const;
/** Pet trophy steps (bronze, silver, gold): a pet at level 3, a pet at level 5, two pets at level 5. */
export const PET_CUP_STEPS = ['a pet at level 3', 'a pet at level 5', 'two pets at level 5'] as const;
/** Star Chart trophy steps: kinds of space find for bronze, silver and gold. */
export const STAR_CHART_CUP_STEPS = [4, 8, 12] as const;
/** Fossil Museum trophy steps: whole skeletons for bronze, silver and gold. */
export const FOSSIL_CUP_STEPS = [3, 8, 12] as const;
/** Monster Book trophy steps: kinds caught for bronze, silver and gold. */
export const MONSTER_CUP_STEPS = [15, 40, 75] as const;
/** Gem Book trophy steps: different rare gems caught for bronze, silver and gold (the Rare Gem Cup). */
export const RARE_CUP_STEPS = [3, 5, 7] as const;

// ---- Points (rules_fn, Stage 4) ----
export const POINTS = { firstPass: 2, newStar: 1, diamond: 5, firstMonster: 3, firstFossil: 3, firstSpace: 3, firstBoss: 5 };
