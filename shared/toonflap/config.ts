/**
 * Every tuning number for Toon Flap, in one place (docs/TOON-FLAP-PLAN.md, sections 1, 2 and 5a).
 *
 * The physics only adds, subtracts, multiplies and divides, so it gives identical answers in every browser and on the
 * server (no Math.sin: moving walls use a smoothed triangle wave). Distances are in "units": the sky is `SKY` units tall,
 * from the ground (0) to the top (SKY). Speeds are units a second, accelerations units a second squared.
 */

/** The physics always moves forward this many steps a second, whatever the screen is doing. */
export const STEPS_PER_SECOND = 60;
export const DT = 1 / STEPS_PER_SECOND;

/** Height of the sky, ground to top. The screen shows all of it. */
export const SKY = 10;
/** How much of the course shows ahead of the bird, so the screen can be any width. */
export const VIEW_AHEAD = 12;
/** The bird's hit box: a square this big. Every flyer uses it, whatever its picture (plan section 5a). */
export const BIRD_SIZE = 0.6;
export const BIRD_HALF = BIRD_SIZE / 2;
/** How wide a wall is. */
export const WALL_WIDTH = 1.3;
/** Where the course starts and the bird first hovers. */
export const START_X = 2;
export const START_Y = SKY / 2;
/** Distance from the start to the first wall, in seconds of flying. */
export const LEAD_IN_SECONDS = 2.2;
/** Distance from the last wall to the nest. */
export const NEST_AFTER = 4;

/** A bump costs this much time (plan: +3 s), and the bird hovers again just before the wall it hit. */
export const BUMP_PENALTY_STEPS = 3 * STEPS_PER_SECOND;
/** After a bump the bird comes back this far in front of the wall it hit (a share of the gap to the wall before). */
export const RESPAWN_BACK = 0.55;
/** …and this far below the middle of the opening, since the flap that sets off lifts it. */
export const RESPAWN_LOW = 0.45;
/** After bumping an answer wall the bird comes back this far past the wall before, so it can reach every answer. */
export const ANSWER_RESPAWN_ROOM = 0.5;
/** A right check takes this much off. */
export const CHECK_BONUS_STEPS = 3 * STEPS_PER_SECOND;
/** Flying through the right answer gap: a tailwind, this much off. */
export const TAILWIND_STEPS = 2 * STEPS_PER_SECOND;
/** The answer sign shows this long before its wall. */
export const SIGN_SECONDS = 4;
/* Read time (on by default, every level with answer gaps, James 26 Nov 2026): the game waits at each answer sign until the
   pupil clicks Go or presses Enter, with no time limit, just like a check question. */
/** A run longer than this (flying steps) is stopped: nobody needs 5 minutes for one level. */
export const MAX_RUN_STEPS = 5 * 60 * STEPS_PER_SECOND;

/** Gentle wings (per pupil, any level): slower, slightly bigger gaps. Finishing counts; gold needs normal wings. */
export const GENTLE_SPEED = 0.8;
export const GENTLE_GAP = 1.15;

/** Flying feel at each speed. "Floaty" early: less gravity and a softer lift. */
export const WINGS = {
  slow: { speed: 3, gravity: 15, lift: 5.4, maxFall: 7 },
  medium: { speed: 3.5, gravity: 17, lift: 5.8, maxFall: 7.5 },
  'medium-fast': { speed: 3.9, gravity: 18.5, lift: 6.1, maxFall: 8 },
  fast: { speed: 4.3, gravity: 20, lift: 6.4, maxFall: 8.5 },
} as const;
export type Pace = keyof typeof WINGS;

/** Bubble Reef's underwater flaps: gentler gravity and fall. */
export const UNDERWATER = { gravity: 0.7, lift: 0.8, maxFall: 0.7 };

/**
 * World 2, Toon Studios (docs/plans/toonflap-expansions/PLAN.md). Springs bounce the bird up at this share of a flap's
 * top speed; jelly walls shrink by up to BREATHE_AMP of their opening; windmill walls have two openings this share of a
 * normal one, swinging up to SPIN_AMP units; updrafts push up this share of gravity; gate walls have a tiny gap (in bird
 * heights) this far from the big one; a portal only goes where the next opening is at least this far up or down; Brick
 * Town's smash walls give a bigger tailwind.
 */
export const SPRING_BOUNCE = 1.5;
export const BREATHE_AMP = 0.32;
export const SPIN_GAP = 0.85;
export const SPIN_AMP = 1.7;
export const UPDRAFT_SHARE = 0.8;
export const KEY_TINY_GAP = 2.2;
export const KEY_TINY_AWAY = 2.2;
export const PORTAL_MIN_JUMP = 1.2;
export const SMASH_TAILWIND_STEPS = 3 * 60;
/** How close the bird's middle must come to a key's or portal's middle. */
export const PICKUP_REACH = 0.6;

/** Answer walls: 2 or 3 gaps spread up the sky, each this tall at least. */
export const ANSWER_GAP_MIN = { 2: 2.6, 3: 2.2 } as const;

/**
 * Flyers: finish a level this many times (any medal) to unlock its flyer. More on the easy levels, so flyers take a
 * while (James, 11 Nov 2026: 15 on easy levels, 10 on harder ones).
 */
export const UNLOCK_RUNS = { easy: 15, hard: 10 } as const;
/** A seasonal level (Christmas Coast) is only open for two months, so its flyer needs fewer finishes. */
export const SEASONAL_UNLOCK_RUNS = 5;
/** Pupils' rule for Christmas Coast (26 Nov 2026): this many presents make one revive potion (at most one a flight). */
export const PRESENTS_PER_POTION = 3;
/** Boss flights (Expansion 2): right answer gaps that beat a boss, and boss wins that unlock its flyer. */
export const BOSS_HITS = 3;
export const BOSS_FLYER_WINS = 5;
/** Levels up to this one count as easy for unlocking. */
export const EASY_LEVELS = 5;
/** Revive potions (rare, about one a week; the sim checks): earned for this many checks right in a row (the run of right answers carries on between levels, since no level has 5 checks) or a first gold on a level. */
export const POTION_STREAK = 10;
export const POTIONS_MAX = 3;
/** At most this many potions in one run (each cancels one bump). */
export const POTIONS_PER_RUN = 1;
/** Sky Dash (the one-touch mode, stage F.7) opens after this level. */
export const SKY_DASH_AFTER = 5;

/** Points (plan section 5): only the first runs of a day earn points; a break is suggested after many runs. */
export const POINTS = { finish: 2, firstFinish: 5, newGold: 3 } as const;
export const POINT_RUNS_A_DAY = 10;
export const BREAK_AFTER_RUNS = 30;
/** Daily limits (James, 20 Nov 2026): levels finished, and Sky Dashes started. The teacher's "Unlimited today" lifts both. */
export const WINS_A_DAY = 10;
export const DASHES_A_DAY = 2;

/** Medal times: how many bumps silver allows (each bump is 3 s plus flying back), on top of a perfect run. */
export const SILVER_BUMPS = 2;
/** Silver also allows this many wrong checks or gaps. */
export const SILVER_MISSES = 1;

/**
 * Sky Dash (stage F.7, plan section 9): the classic one-touch mode. A bump ends the run unless a spare feather (one for
 * each check right, at most `DASH_FEATHERS_MAX` held) or a revive potion (one a dash) saves it. Score = walls flown past.
 * The course gets harder slowly: walls closer together and openings smaller over the first `DASH_RAMP_WALLS` walls.
 */
export const DASH_CHECK_SECONDS = 30;
/**
 * The longest a dash can go, seconds of flying. It used to share the levels' 5-minute cap, so a pupil who never bumped
 * was stopped dead at about wall 143 (James, 26 Nov 2026: "crashes at wall 143"). 20 minutes is about 600 walls.
 */
export const DASH_MAX_SECONDS = 20 * 60;
export const DASH_FEATHERS_MAX = 3;
export const DASH_RAMP_WALLS = 80;
export const DASH_START = { spacing: 2.4, gap: 4.6, wander: 1.6 } as const;
export const DASH_END = { spacing: 1.9, gap: 3.7, wander: 2.4 } as const;
/** Points: one for each finished dash (inside the day's point runs) and 3 for a new best. */
export const DASH_POINTS = { dash: 1, newBest: 3 } as const;
/** The class board shows this many. */
export const DASH_BOARD_SIZE = 10;
