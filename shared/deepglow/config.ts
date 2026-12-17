/**
 * Every tuning number for Deepglow, in one place (docs/DEEPGLOW-PLAN.md, docs/plans/deepglow/CONTRACT.md "config.ts").
 *
 * Units: positions and distances are in tiles (a tile is one square of the map, drawn as a diamond); speeds are tiles a
 * second; times are seconds unless a name ends in `_STEPS`. The engine steps STEPS_PER_SECOND times a second and only adds,
 * subtracts, multiplies, divides and takes Math.sqrt/floor/round/ceil/abs/min/max/sign, so a run replays the same on
 * Safari/iPad and in Deno.
 *
 * Exports (the screens' How to play and the server read these; keep them stable):
 *   STEPS_PER_SECOND, DT, MAX_RUN_STEPS, MAX_INPUT_TEXT, TAP_BASE, SKILL_1, SKILL_2, POTION, QUIT, TAP_R
 *   HERO_SPEED, HERO_SAFE_S, LANTERN_R, HEALTH_BY_LEVEL, POWER_PER_LEVEL, SPEED_CAP
 *   CritterKind, CritterDef, CRITTERS, CRITTER_KINDS, FLOOR_HP_GROWTH, FLOOR_DAMAGE_GROWTH, FLOOR_GEM_GROWTH
 *   WAKE_FRIENDS, REPATH_STEPS, CRITTER_PATH_NODES, PEBBLE, SHARD, TRAIL, HOP, BONES_DOWN_S, POTION_EVERY
 *   BossKind, BossMove, BossDef, BOSSES, TELEGRAPH_S, BOSS_DAZE_S, BOSS_WRONG_DAZE_S
 *   FIRST_RUN_FLOOR, QUIET_S, GENTLE_DAMAGE, GENTLE_SPEED, SILVER_RATE, GOLD_RATE, GOLD_HEALTH
 *   POINTS, POINT_RUNS_A_DAY, RUNS_A_DAY, GEMS_A_DAY, REPLAY_SHARE, CHEST_CONSOLATION, DOOR_TRIES, POTION_HEAL, POTION_CAP,
 *   BAG_SIZE, BOSS_STUN_HIT, DIR8, DEEP
 */

/** The run always moves forward this many steps a second. */
export const STEPS_PER_SECOND = 30;
export const DT = 1 / STEPS_PER_SECOND;
/** Ten minutes: a run still going then ends as fainted (Pip pulls you out). */
export const MAX_RUN_STEPS = 10 * 60 * 30;
/** The longest inputs text the server reads. */
export const MAX_INPUT_TEXT = 200_000;

// ---- commands (one per step at most; 0 = none) -------------------------------------------------------------------------------
/** A tap on tile (tx, ty) is `TAP_BASE + tx + ty * 64` (tx, ty 0..63). */
export const TAP_BASE = 1;
export const SKILL_1 = 5001;
export const SKILL_2 = 5002;
export const POTION = 5003;
/** Leave the floor (the screens' "Leave" button): the run ends as fainted, gems and loot kept. */
export const QUIT = 5004;
/** A tap within this many tiles of a critter picks it. */
export const TAP_R = 0.75;

// ---- the hero ------------------------------------------------------------------------------------------------------------------
/** Walking speed (tiles a second) before Speed from loot. */
export const HERO_SPEED = 3.0;
/** After a hit the hero can't be hurt again for this long. */
export const HERO_SAFE_S = 0.6;
/** Lantern light radius (tiles) by lantern level 1..3 (index 0 = level 1). It also pulls gems from further (screens only). */
export const LANTERN_R = [4.5, 5.75, 7] as const;
/** Hearts (max health) by Health level 1..5, before the hero's own bonus and armour. */
export const HEALTH_BY_LEVEL = [100, 125, 150, 180, 220] as const;
/** Attack added by each Power level above 1. */
export const POWER_PER_LEVEL = 2;
/** Speed from loot (percent) is capped at this. */
export const SPEED_CAP = 30;

// ---- Gloomlings -----------------------------------------------------------------------------------------------------------------
export type CritterKind = 'slime' | 'bat' | 'hopper' | 'crab' | 'wisp' | 'archer' | 'imp' | 'bones';
export const CRITTER_KINDS: readonly CritterKind[] = ['slime', 'bat', 'hopper', 'crab', 'wisp', 'archer', 'imp', 'bones'];

export interface CritterDef {
  name: string;
  hp: number;
  /** A hit's damage (before the floor's growth and Gentle). */
  damage: number;
  speed: number;
  /** How close it must be to hit (tiles), or, for an archer, to throw. */
  reach: number;
  /** Seconds between hits, and the wind-up shown before each one (the hit lands only if the hero is still in reach). */
  cooldown: number;
  windup: number;
  /** Wakes when the hero comes this close (and it can see the hero), or when hit. */
  wake: number;
  gems: number;
  /** Body radius (tiles) for taps and bumping. */
  r: number;
}

export const CRITTERS: Record<CritterKind, CritterDef> = {
  slime: { name: 'Slime', hp: 14, damage: 6, speed: 1.5, reach: 0.95, cooldown: 1.5, windup: 0.4, wake: 3.5, gems: 3, r: 0.38 },
  bat: { name: 'Bat', hp: 8, damage: 4, speed: 2.7, reach: 0.85, cooldown: 1.1, windup: 0.3, wake: 4.5, gems: 3, r: 0.32 },
  hopper: { name: 'Mushroom hopper', hp: 16, damage: 6, speed: 1.4, reach: 0.95, cooldown: 1.6, windup: 0.4, wake: 4, gems: 4, r: 0.38 },
  crab: { name: 'Crystal crab', hp: 30, damage: 8, speed: 1.2, reach: 1.0, cooldown: 1.7, windup: 0.5, wake: 3.5, gems: 6, r: 0.42 },
  wisp: { name: 'Frost wisp', hp: 15, damage: 5, speed: 2.1, reach: 0.9, cooldown: 1.4, windup: 0.4, wake: 4.5, gems: 5, r: 0.34 },
  archer: { name: 'Pebble archer', hp: 14, damage: 4, speed: 1.4, reach: 5.5, cooldown: 2.4, windup: 0.6, wake: 5, gems: 5, r: 0.36 },
  imp: { name: 'Ember imp', hp: 16, damage: 6, speed: 2.6, reach: 0.9, cooldown: 1.3, windup: 0.35, wake: 4.5, gems: 5, r: 0.34 },
  bones: { name: 'Rattle-bones', hp: 20, damage: 7, speed: 1.6, reach: 1.0, cooldown: 1.5, windup: 0.45, wake: 4, gems: 6, r: 0.38 },
};

/** Each floor below the first: critters have this much more health and hit this much harder, and drop more gems (×(1 + g·(n−1))). */
export const FLOOR_HP_GROWTH = 0.09;
export const FLOOR_DAMAGE_GROWTH = 0.08;
export const FLOOR_GEM_GROWTH = 0.15;
/**
 * Deeper floors (13 to 24, floors.ts DEEPER): floor k's course one tier harder. Critters have `hp` times the health and hit
 * `damage` times as hard as on floor k, drop `gems` times the gems, and each kind comes `more` more of them (rounded up); the
 * bosses have `bossHp` times the health and hit `bossDamage` times as hard and drop `gems` times the gems. Chests roll loot as if
 * `lootFloors` floors further down (one cave). Floors 1 to 12 never read these.
 */
export const DEEP = { hp: 1.6, damage: 1.4, gems: 1.5, more: 0.25, bossHp: 1.5, bossDamage: 1.3, lootFloors: 4 } as const;

/** A critter that wakes wakes the others in its room within this many tiles. */
export const WAKE_FRIENDS = 4.5;

/** Awake critters work out a new path to the hero at most this often (steps), with at most this many tiles looked at. */
export const REPATH_STEPS = 10;
export const CRITTER_PATH_NODES = 600;

/** An archer's pebble: slow enough to walk out of. A Crystal Wyrm shard is the same kind of shot. Range in seconds of flight. */
export const PEBBLE = { speed: 3.6, damage: 7, r: 0.4, life: 2.2, keepAway: 2.6 } as const;
export const SHARD = { speed: 3.4, damage: 8, r: 0.4, life: 2.4 } as const;
/** Ember imps leave a little fire behind them as they run: a spot every `every` s that lasts `life` s and stings `damage`. */
export const TRAIL = { every: 0.5, life: 2, damage: 3, r: 0.45, max: 40 } as const;
/** Mushroom hoppers jump at you: every `every` s when `min`..`max` tiles away, a `windup` (the landing spot shows), a `flight`, `damage` within `r` of it. */
export const HOP = { every: 3.2, min: 1.6, max: 3.6, windup: 0.6, flight: 0.3, damage: 8, r: 0.9 } as const;
/** Rattle-bones fall down once and get back up after this long with half their health. */
export const BONES_DOWN_S = 2.5;
/** Every this-many-th critter popped drops a potion (if the hero has room for it). */
export const POTION_EVERY = 5;

/** Eight unit vectors (east, south-east … ): shard rings and rock spots without trigonometry. */
export const DIR8: ReadonlyArray<readonly [number, number]> = [
  [1, 0], [0.707107, 0.707107], [0, 1], [-0.707107, 0.707107], [-1, 0], [-0.707107, -0.707107], [0, -1], [0.707107, -0.707107],
];

// ---- bosses -------------------------------------------------------------------------------------------------------------------
export type BossKind = 'king' | 'wyrm' | 'golem';
/** A boss move. Every move that hurts shows its ring (telegraph) TELEGRAPH_S before it lands. */
export type BossMove = 'idle' | 'spore' | 'bonk' | 'summon' | 'burrow' | 'shards' | 'bite' | 'slam' | 'rocks';

export interface BossDef {
  name: string;
  hp: number;
  /** 2 or 3 phases; a question (weak spot) at each phase line. */
  phases: number;
  speed: number;
  /** Body radius (tiles). */
  r: number;
  /** The moves in order, by phase (index 0 = first phase); the boss goes round them. */
  moves: ReadonlyArray<readonly BossMove[]>;
  /** Seconds between moves by phase. */
  gap: readonly number[];
  /** Damage of each hurting move, and ring sizes. */
  damage: Partial<Record<BossMove, number>>;
  radius: Partial<Record<BossMove, number>>;
  gems: number;
}

export const BOSSES: Record<BossKind, BossDef> = {
  king: {
    name: 'the Mushroom King', hp: 320, phases: 2, speed: 1.1, r: 0.9,
    moves: [['bonk', 'spore', 'bonk', 'spore'], ['summon', 'spore', 'bonk', 'spore', 'bonk']],
    gap: [2.2, 1.8],
    damage: { spore: 12, bonk: 10 }, radius: { spore: 2.4, bonk: 1.3 },
    gems: 60,
  },
  wyrm: {
    name: 'the Crystal Wyrm', hp: 560, phases: 3, speed: 1.3, r: 0.9,
    moves: [['bite', 'shards', 'bite', 'burrow'], ['burrow', 'shards', 'bite'], ['burrow', 'shards', 'bite', 'shards']],
    gap: [2.2, 1.9, 1.6],
    damage: { bite: 11, burrow: 12, shards: SHARD.damage }, radius: { bite: 1.4, burrow: 1.4, shards: 1.0 },
    gems: 120,
  },
  golem: {
    name: 'the Ember Golem', hp: 900, phases: 3, speed: 1.0, r: 1.0,
    moves: [['slam', 'rocks', 'bonk'], ['rocks', 'slam', 'bonk', 'rocks'], ['slam', 'rocks', 'slam', 'rocks']],
    gap: [2.2, 1.9, 1.6],
    damage: { slam: 14, rocks: 10, bonk: 11 }, radius: { slam: 2.6, rocks: 1.0, bonk: 1.4 },
    gems: 200,
  },
};

/** A hurting boss move shows its ring this long before it lands (longer in Gentle: ÷ GENTLE_SPEED). Rocks fall a little later. */
export const TELEGRAPH_S = 0.8;
/** After a weak-spot question the boss stays dazed this long (right answer), or this long (wrong). */
export const BOSS_DAZE_S = 1.5;
export const BOSS_WRONG_DAZE_S = 0.6;

// ---- kindness ------------------------------------------------------------------------------------------------------------------
/** On a pupil's very first run health never drops below this. */
export const FIRST_RUN_FLOOR = 30;
/** Floor 1's critters don't attack for this long. */
export const QUIET_S = 20;
/** Gentle mode: critters hit half as hard and move at 80% speed. */
export const GENTLE_DAMAGE = 0.5;
export const GENTLE_SPEED = 0.8;

// ---- medals, points, daily caps -------------------------------------------------------------------------------------------------
export const SILVER_RATE = 0.6;
export const GOLD_RATE = 0.85;
export const GOLD_HEALTH = 0.5;
export const POINTS = { finish: 2, firstClear: 5, newGold: 3 } as const;
export const POINT_RUNS_A_DAY = 10;
export const RUNS_A_DAY = 10;
export const GEMS_A_DAY = 600;
export const REPLAY_SHARE = 0.25;

// ---- chests, doors, potions, bag, bosses ------------------------------------------------------------------------------------------
/** Gems a chest gives for a wrong answer. */
export const CHEST_CONSOLATION = 5;
/** A rune door opens anyway after this many wrong tries. */
export const DOOR_TRIES = 3;
/** A potion heals this share of max health; a hero carries at most POTION_CAP. */
export const POTION_HEAL = 0.4;
export const POTION_CAP = 3;
export const BAG_SIZE = 20;
/** A right answer at a boss's weak spot hits it for this share of its max health. */
export const BOSS_STUN_HIT = 0.25;
