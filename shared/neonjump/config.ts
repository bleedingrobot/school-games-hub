/**
 * Every tuning number for Neon Jump, in one place (docs/NEONJUMP-PLAN.md, docs/plans/neonjump/CONTRACT.md "Engine").
 *
 * World units are tiles (1 tile = 1 unit). A level is `ROWS` tiles tall and y grows DOWN (row 0 is the top). Speeds are
 * tiles a second, accelerations tiles a second squared. The physics only adds, subtracts, multiplies, divides and takes
 * remainders, so it gives identical answers in every browser and on the server (no Math.sin, no Math.random, no Date).
 *
 * Exported names are used by the screens (How to play reads them) and the server: keep them stable.
 */

/** The physics always moves forward this many steps a second, whatever the screen is doing. */
export const STEPS_PER_SECOND = 60;
export const DT = 1 / STEPS_PER_SECOND;

/** Every level map is this many rows tall. */
export const ROWS = 14;

/** Input bits, one number per step: `LEFT | RIGHT | JUMP`. */
export const LEFT = 1;
export const RIGHT = 2;
export const JUMP = 4;

/** Bit Bot's hit box (x is the middle of the box, y is its feet). */
export const BOT_W = 0.75;
export const BOT_H = 0.95;

/** Running: top speed and how quickly it gets there or stops. */
export const RUN_SPEED = 7.5;
export const GROUND_ACCEL = 60;
export const GROUND_DECEL = 70;
export const AIR_ACCEL = 40;
export const AIR_DECEL = 18;

/** Jumping: a full jump rises about 4.1 tiles (a little under JUMP_V² / 2·GRAVITY, step by step), so the 3-tile ledges kids climb all the time have room to spare (James, 1 Dec 2026: some were too high at 3.3). Letting go early falls faster, so it's lower. */
export const GRAVITY = 62;
export const JUMP_V = 23;
export const JUMP_HEIGHT = 4.1;
/** Gravity is this much stronger while rising with the jump button let go (a short hop). */
export const RELEASE_GRAVITY = 2.6;
/** The double jump (level 2 on): about 2.6 tiles more. */
export const DOUBLE_V = 18.5;
export const MAX_FALL = 20;
/** Wall jumps (level 6 on): sliding down a wall you push into is slow, and a jump kicks you off it. */
export const WALL_SLIDE = 4.5;
export const WALL_JUMP_V = 18.5;
export const WALL_JUMP_VX = 8.5;
/** Steps after a wall jump when left/right are ignored (so the kick carries you away). */
export const WALL_LOCK_STEPS = 9;
/** Coyote time: a jump still works this many steps after running off an edge (doubled in Gentle mode). */
export const COYOTE_STEPS = 6;
/** Jump buffer: a jump pressed this many steps before landing still happens. */
export const BUFFER_STEPS = 6;

/** Springs `T` throw you about 6 tiles up. */
export const SPRING_V = 28;
/** Fans `F` push up; you rise no faster than FAN_RISE in a fan (a jump keeps its own speed). */
export const FAN_ACCEL = 115;
export const FAN_RISE = 9;
/** Conveyor belts `<` `>` carry you this fast. */
export const BELT_SPEED = 3.5;
/** Stomping a drone or crawler bounces you up this fast and pays this many bits. */
export const STOMP_BOUNCE = 14;
export const STOMP_BITS = 5;
/** Crumbling blocks `%` break this long after you step on them, and come back this long after. */
export const CRUMBLE_STEPS = 30;
export const CRUMBLE_BACK = 180;
/** Falling blocks `v` drop this long after you step on them, and fall this fast (tiles/s²). */
export const FALL_DELAY = 24;
export const FALL_GRAVITY = 30;

/** Below the map by this much is a fall (a bump). */
export const FALL_OUT = 1.5;

/** A bump: +3 s, and Bit Bot beams back at the last station. A short safe moment after beaming in. */
export const BUMP_PENALTY_STEPS = 3 * STEPS_PER_SECOND;
export const SAFE_STEPS = 60;
/** A station answered right takes 3 s off, the right answer door 2 s (and shows +10 bits). */
export const STATION_BONUS_STEPS = 3 * STEPS_PER_SECOND;
export const DOOR_BONUS_STEPS = 2 * STEPS_PER_SECOND;
export const DOOR_BITS = 10;
/** Door signs show this long before their doors (the screens place them at RUN_SPEED × this). */
export const SIGN_SECONDS = 3;
/** A power core `*`: a shield for 8 s that takes one bump. */
export const SHIELD_STEPS = 8 * STEPS_PER_SECOND;

/** Bosses: a right answer drops the shield for 6 s; a wrong one cools the pad down for 3 s. */
export const BOSS_DOWN_STEPS = 6 * STEPS_PER_SECOND;
export const BOSS_COOL_STEPS = 3 * STEPS_PER_SECOND;
/** Most boss questions a run can ask (after that the pad just drops the shield: "Overload!"). */
export const BOSS_SLOTS = { 'glitch-king': 8, 'mega-core': 12 } as const;
export const BOSS_HITS = { 'glitch-king': 3, 'mega-core': 5 } as const;
/** The boss's box (w × h tiles; it hovers with its bottom at its `B` cell's bottom). */
export const BOSS_SIZE = { 'glitch-king': { w: 2.6, h: 1.3 }, 'mega-core': { w: 3.2, h: 1.6 } } as const;
/** Falling glitch bolts in the arena: one every `every` steps, falling `speed` tiles/s, `size` tiles square. */
export const BOLT = { size: 0.6, speed: 7 } as const;

/** The level 9 glitch wall starts this far behind you (and behind the station after a bump). */
export const CHASE_GAP = 9;

/** A run longer than this (all steps, docked too) is stopped: 6 minutes. */
export const MAX_RUN_STEPS = 6 * 60 * STEPS_PER_SECOND;

/** Gentle mode (per pupil, any level): hazards, enemies and moving things at 0.8× speed, coyote time doubled. */
export const GENTLE_SPEED = 0.8;

/** Points (copy Toon Flap): only the first point runs of a day earn points. */
export const POINTS = { finish: 2, firstFinish: 5, newGold: 3 } as const;
export const POINT_RUNS_A_DAY = 10;
/** Goes a day (James, 29 Nov 2026: "max 10 replays"); a teacher's Unlimited today lifts it. */
export const RUNS_A_DAY = 10;
/** Bits banked a day from replays (first finishes always pay in full). */
export const BITS_A_DAY = 300;

/** Medals: gold ≈ bot time + 15%, silver + 40% (the sim writes medals.ts). */
export const GOLD_SLACK = 1.15;
export const SILVER_SLACK = 1.4;
