// Adapted from neon-fist (https://github.com/developerrutu/neon-fist), MIT licence © 2026 Rutu (developerrutu). See NEON-FIST-LICENSE.txt.
/**
 * Every tuning number for Bolt Brawlers, in one place (docs/BRAWL-PLAN.md, docs/plans/brawl/CONTRACT.md "Engine"). The stage,
 * physics, round flow and hit stop numbers are neon-fist's (public/data/rules.json, stage.synthwave.json, fighter.neon.json
 * physics); the round length, garage, bolts, points and Super numbers are Bolt Brawlers'.
 *
 * Stage units are neon-fist's pixels: the stage is STAGE_W (960) wide, the floor is at FLOOR_Y (452), y grows DOWN, and the
 * fighters stay between WALL_L and WALL_R. A fighter's (x, y) is the middle of its feet. Speeds are units a step (1/60 s).
 * The engine only adds, subtracts, multiplies, divides and takes Math.sqrt/floor/round/ceil/abs/min/max/sign, so a fight replays
 * identically on Safari/iPad and in Deno: no Math.sin/cos/atan2/pow/random, no Date.
 *
 * Exports (the screens' How to play and the server read these; keep them stable): see each constant.
 */

/** The fight always moves forward this many steps a second, whatever the screen is doing. */
export const STEPS_PER_SECOND = 60;
export const DT = 1 / STEPS_PER_SECOND;

/** The stage (neon-fist's synthwave rooftop world). */
export const STAGE_W = 960;
export const STAGE_H = 540;
export const FLOOR_Y = 452;
export const WALL_L = 40;
export const WALL_R = 920;
/** Where the two robots start a round. */
export const START_X: readonly [number, number] = [330, 630];

/** neon-fist's physics (fighter.neon.json). */
export const PHYS = {
  gravity: 0.92,
  jumpVel: -17.4,
  walkSpeed: 4.1,
  backSpeed: 3.2,
  airDrift: 0.55,
  friction: 0.78,
  airFriction: 0.965,
  maxPush: 16,
  /** Sideways speed of a jump with a direction held. */
  jumpVx: 4.4,
  airMaxVx: 6.2,
} as const;

/** The input mask (pupil only; absolute directions). */
export const BTN = { LEFT: 1, RIGHT: 2, UP: 4, DOWN: 8, PUNCH: 16, KICK: 32, BLOCK: 64, SPECIAL: 128, SUPER: 256 } as const;
export const MASK_LIMIT = 512;

/** Rounds: 60 seconds each, best of 3. */
export const ROUND_SECONDS = 60;
export const WINS_NEEDED = 2;
export const MAX_ROUNDS = 3;
/** Round flow, in steps (neon-fist's rules.json): READY at 70, FIGHT! at 130, a KO holds 120, then 110 before the next round. */
export const INTRO_READY = 70;
export const INTRO_FIGHT = 130;
export const KO_HOLD = 120;
export const ROUND_END = 110;
/** A press counts for this many steps after it happens (neon-fist's input buffer). */
export const BUFFER_STEPS = 10;
/** ↑ jumps once it has been held this many steps, so ↑ + Special pressed a moment apart still makes a Rocket Uppercut. */
export const JUMP_DELAY = 4;

/** Hit stop (freeze steps) by what landed (neon-fist's rules.json). */
export const HITSTOP = { block: 2, light: 3, heavy: 6, special: 8, multiHit: 2, ko: 18, super: 14 } as const;

/**
 * Knockdowns and counter hits (docs/plans/brawl-combat/PLAN.md C3): a knocked-down robot lies `down` steps, then takes `getup`
 * steps to stand; it can't be hit through both. A hit during the other robot's wind-up is a counter: × `counterStun` hit stun.
 * Rivals wind up `rivalWindup[league - 1]` extra steps before each attack (Champion rematches half, Gentle + `gentleWindup`).
 */
export const KNOCKDOWN = { down: 40, getup: 14, comboHits: 3, counterStun: 1.5, rivalWindup: [6, 3, 0], gentleWindup: 3 } as const;

/** The longest fight the server replays (6 minutes), and the biggest inputs text it reads. */
export const MAX_FIGHT_STEPS = 6 * 60 * STEPS_PER_SECOND;
export const MAX_INPUT_TEXT = 200_000;

/** Power (hp) by armour level 1..4, damage by power core level 1..3, Super bar fill by Super charger level 1..3 (plan section 3). */
export const ARMOUR_HP: readonly number[] = [100, 115, 130, 150];
export const CORE_DAMAGE: readonly number[] = [1, 1.1, 1.2];
export const CHARGER_GAIN: readonly number[] = [1, 1.25, 1.5];

/** The Super bar. */
export const METER_MAX = 100;
/** A wrong Super answer leaves the bar at half. */
export const SUPER_MISS_METER = 50;
/** The Super's damage (× power core), unblockable. */
export const SUPER_DAMAGE = 30;
/** Super questions kept with a fight (asks past these count as right). */
export const SUPER_SLOTS = 6;

/** Gentle mode: the rival deals 60% damage, thinks slower and blocks less. */
export const GENTLE_DAMAGE = 0.6;
export const GENTLE_CPU = { react: 8, block: 0.4, punish: 0.4, antiAir: 0.5 } as const;
/** On the pupil's very first fight their power never drops below this. */
export const FIRST_FIGHT_FLOOR = 20;

/** Bolts: per hit landed, a win, a round won, a Super landed; × the rival's league (TIER_BOLTS[league - 1]). */
export const BOLTS = { hit: 2, win: 60, round: 20, super: 10 } as const;
export const TIER_BOLTS: readonly number[] = [1, 1.5, 2];
/** Champion rematches pay this many times the bolts (docs/plans/brawl-champion/PLAN.md). */
export const CHAMPION_BOLTS = 1.5;
/** Bolts from rematches (anything but a first win) bank at most this many a day. */
export const BOLTS_A_DAY = 500;

/** Medals: gold needs a 2-0 win with at least this much power left (%), not Gentle. */
export const GOLD_HP_PCT = 50;

/** Points (hub), points fights a day, goes a day (copy Falcon Flight). */
export const POINTS = { finish: 2, firstWin: 5, newGold: 3 } as const;
export const POINT_RUNS_A_DAY = 10;
export const RUNS_A_DAY = 10;
