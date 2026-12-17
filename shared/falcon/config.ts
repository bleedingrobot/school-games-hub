/**
 * Every tuning number for Falcon Flight, in one place (docs/FALCON-PLAN.md, docs/plans/falcon/CONTRACT.md "Engine").
 *
 * Field units: the playfield is FIELD_W (9) wide by FIELD_H (16) tall; x grows right, y grows DOWN, (0,0) is the top left.
 * Speeds are units a second. The engine only adds, subtracts, multiplies, divides and takes Math.sqrt/floor/round/ceil/abs/
 * min/max/sign, so a flight replays identically on Safari/iPad and in Deno: no Math.sin/cos/atan2/pow/random, no Date.
 * Angles come from the literal table DIRS (below) or from normalising a vector with Math.sqrt.
 *
 * Ground things (tanks, boats, turrets, the painted ground) have a WORLD y: they appear at the top of the screen when the
 * scroll (`scroll` units, `t * SCROLL_SPEED`) reaches their `worldY` and are then at screen `y = scroll - worldY`.
 *
 * Exports (the screens' How to play and the server read these; keep them stable):
 *   STEPS_PER_SECOND, DT, FIELD_W, FIELD_H, DIRS (64 unit vectors, index 0 = straight down (0,1), clockwise on screen:
 *   16 = left, 32 = straight up (0,-1), 48 = right), ROT (cos/sin literals for fans), EnemyKind, ENEMIES, BossKind, BOSSES,
 *   plane, shot, bomb, star, crate, medal, points and daily-cap numbers, input bit layout.
 */

/** The flight always moves forward this many steps a second, whatever the screen is doing. */
export const STEPS_PER_SECOND = 60;
export const DT = 1 / STEPS_PER_SECOND;

export const FIELD_W = 9;
export const FIELD_H = 16;
/** How fast the ground scrolls (units a second); it stops when a boss arrives. */
export const SCROLL_SPEED = 1.5;

/** 64 unit vectors, index 0 = straight down (0, 1), turning clockwise as seen on screen (y down): 16 = left, 32 = up, 48 = right. */
export const DIRS: ReadonlyArray<readonly [number, number]> = [
  [0, 1],
  [-0.098017, 0.995185],
  [-0.19509, 0.980785],
  [-0.290285, 0.95694],
  [-0.382683, 0.92388],
  [-0.471397, 0.881921],
  [-0.55557, 0.83147],
  [-0.634393, 0.77301],
  [-0.707107, 0.707107],
  [-0.77301, 0.634393],
  [-0.83147, 0.55557],
  [-0.881921, 0.471397],
  [-0.92388, 0.382683],
  [-0.95694, 0.290285],
  [-0.980785, 0.19509],
  [-0.995185, 0.098017],
  [-1, 0],
  [-0.995185, -0.098017],
  [-0.980785, -0.19509],
  [-0.95694, -0.290285],
  [-0.92388, -0.382683],
  [-0.881921, -0.471397],
  [-0.83147, -0.55557],
  [-0.77301, -0.634393],
  [-0.707107, -0.707107],
  [-0.634393, -0.77301],
  [-0.55557, -0.83147],
  [-0.471397, -0.881921],
  [-0.382683, -0.92388],
  [-0.290285, -0.95694],
  [-0.19509, -0.980785],
  [-0.098017, -0.995185],
  [0, -1],
  [0.098017, -0.995185],
  [0.19509, -0.980785],
  [0.290285, -0.95694],
  [0.382683, -0.92388],
  [0.471397, -0.881921],
  [0.55557, -0.83147],
  [0.634393, -0.77301],
  [0.707107, -0.707107],
  [0.77301, -0.634393],
  [0.83147, -0.55557],
  [0.881921, -0.471397],
  [0.92388, -0.382683],
  [0.95694, -0.290285],
  [0.980785, -0.19509],
  [0.995185, -0.098017],
  [1, 0],
  [0.995185, 0.098017],
  [0.980785, 0.19509],
  [0.95694, 0.290285],
  [0.92388, 0.382683],
  [0.881921, 0.471397],
  [0.83147, 0.55557],
  [0.77301, 0.634393],
  [0.707107, 0.707107],
  [0.634393, 0.77301],
  [0.55557, 0.83147],
  [0.471397, 0.881921],
  [0.382683, 0.92388],
  [0.290285, 0.95694],
  [0.19509, 0.980785],
  [0.098017, 0.995185],
];

/** cos/sin of fan angles (radians written as literals): 12, 18 and 36 degrees. */
export const ROT = {
  a12: { c: 0.978148, s: 0.207912 },
  a18: { c: 0.951057, s: 0.309017 },
  a36: { c: 0.809017, s: 0.587785 },
} as const;

/** Input per step: `qx | qy << 8 | bomb << 16 | touching << 17`, qx = round(x*8) (0..72), qy = round(y*8) (0..128). */
export const INPUT_SCALE = 8;
export const BOMB_BIT = 1 << 16;
export const TOUCH_BIT = 1 << 17;
export const MAX_QX = FIELD_W * INPUT_SCALE;
export const MAX_QY = FIELD_H * INPUT_SCALE;
/** A flight longer than this (every step, crate questions don't add steps) is stopped: 6 minutes. */
export const MAX_FLIGHT_STEPS = 6 * 60 * STEPS_PER_SECOND;
/** The text of a flight's inputs may not be longer than this many characters. */
export const MAX_INPUT_TEXT = 400_000;

/** The plane: flies toward its target at most PLANE_SPEED, kept PLANE_MARGIN inside the field; hit radius PLANE_R (small, fair). */
export const PLANE_SPEED = 9;
export const PLANE_MARGIN_X = 0.5;
export const PLANE_MARGIN_TOP = 1.2;
export const PLANE_MARGIN_BOTTOM = 0.8;
export const PLANE_R = 0.22;
export const PLANE_START = { x: FIELD_W / 2, y: FIELD_H - 2.2 } as const;
/** After a hit the plane is safe this many steps (shots that touch it then are used up without damage). */
export const HIT_SAFE_STEPS = 75;

/** Shield: the first flight never takes it below this. Damage a round shot does, ramming an enemy does. */
export const FIRST_FLIGHT_FLOOR = 30;
export const SHOT_DAMAGE = 10;
export const RAM_DAMAGE = 20;
/** Gentle mode (per pupil, any wave, or "gentle for all"): enemy shots at 70% speed, shield damage halved. */
export const GENTLE_SHOT = 0.7;
export const GENTLE_DAMAGE = 0.5;
/** Enemy round shots: radius. */
export const SHOT_R = 0.15;

/** Shield by shield level 1 to 4. */
export const SHIELD_BY_LEVEL: readonly number[] = [100, 130, 160, 200];

/** Bombs: damage to everything on screen, the white flash (steps), and the most a flight can hold. */
export const BOMB_DAMAGE = 10;
export const BOMB_FLASH_STEPS = 18;
export const BOMB_CAP = 5;

/** Crates (supply drops): shield repair, bonus stars for a wrong answer, how far a power-up lifts the guns. */
export const CRATE_SHIELD = 40;
export const CRATE_CONSOLATION = 5;
export const GUN_LEVEL_MAX = 5;

/** Clear: the fly-off lasts this many steps (the plane climbs this fast). */
export const FLYOFF_STEPS = 2 * STEPS_PER_SECOND;
export const FLYOFF_SPEED = 9;

/** Medals: silver at 60% of the Swarm popped, gold at 85% with at least half the shield left (normal mode only). */
export const SILVER_RATE = 0.6;
export const GOLD_RATE = 0.85;
export const GOLD_SHIELD = 0.5;

/** Points (copy Neon Jump): only the first point flights of a day earn points. */
export const POINTS = { finish: 2, firstClear: 5, newGold: 3 } as const;
export const POINT_RUNS_A_DAY = 10;
/** Goes a day; a teacher's Unlimited today lifts it, a Double Turns Day doubles it. */
export const RUNS_A_DAY = 10;
/** Stars banked a day from replays (first clears always pay in full). */
export const STARS_A_DAY = 600;
/** Replays of a wave already beaten keep this share of the stars they collect (James, 17 Dec 2026: stops farming easy waves). */
export const REPLAY_SHARE = 0.25;

/** The enemy kinds (plan section 1, contract "Enemies"). */
export type EnemyKind = 'drone' | 'zig' | 'diver' | 'shooter' | 'tank' | 'boat' | 'turret' | 'mine' | 'carrier' | 'crate';
export type ShotPattern = 'aim' | 'fan3' | 'fan5' | 'ring8' | 'curtain3';

export interface EnemyDef {
  hp: number;
  /** Body radius (hit radius for your bullets, and for ramming). */
  r: number;
  /** Stars dropped when popped. */
  stars: number;
  /** Speed (units/s): flying down, diving, or rolling/drifting for ground things. */
  speed: number;
  ground: boolean;
  /** Steps between shots (0: never fires) and the pattern; shotSpeed is units/s (before the wave's and gentle's scaling). */
  fireEvery: number;
  pattern?: ShotPattern;
  shotSpeed: number;
}

export const ENEMIES: Record<EnemyKind, EnemyDef> = {
  drone: { hp: 2, r: 0.38, stars: 2, speed: 2.4, ground: false, fireEvery: 0, shotSpeed: 0 },
  zig: { hp: 3, r: 0.38, stars: 3, speed: 2.0, ground: false, fireEvery: 0, shotSpeed: 0 },
  diver: { hp: 4, r: 0.4, stars: 4, speed: 4.2, ground: false, fireEvery: 0, shotSpeed: 0 },
  shooter: { hp: 16, r: 0.5, stars: 6, speed: 2.6, ground: false, fireEvery: 90, pattern: 'aim', shotSpeed: 2.8 },
  tank: { hp: 16, r: 0.55, stars: 8, speed: 0.5, ground: true, fireEvery: 120, pattern: 'aim', shotSpeed: 2.6 },
  boat: { hp: 14, r: 0.55, stars: 7, speed: 0.45, ground: true, fireEvery: 140, pattern: 'aim', shotSpeed: 2.5 },
  turret: { hp: 16, r: 0.5, stars: 10, speed: 0, ground: true, fireEvery: 140, pattern: 'fan3', shotSpeed: 2.6 },
  mine: { hp: 5, r: 0.45, stars: 5, speed: 1.3, ground: false, fireEvery: 0, pattern: 'ring8', shotSpeed: 2.2 },
  carrier: { hp: 70, r: 0.95, stars: 25, speed: 0.9, ground: false, fireEvery: 0, shotSpeed: 0 },
  crate: { hp: 6, r: 0.5, stars: 0, speed: 1.5, ground: false, fireEvery: 0, shotSpeed: 0 },
};

/** Zigzag drones swing sideways this fast and turn every ZIG_HALF steps. */
export const ZIG_VX = 2.1;
export const ZIG_HALF = 55;
/** Drift of a spawn's `path` 'left' / 'right' (units/s). */
export const PATH_DRIFT = 0.9;
/** Air things appear just above the top. */
export const SPAWN_Y = -0.7;
/** Shooters and carriers fly down to this y, hold for `hold` steps (firing / launching), then fly on down. */
export const SHOOTER = { stopY: 3.0, hold: 480 } as const;
export const CARRIER = { stopY: 3.4, hold: 650, every: 140, launches: 5 } as const;
/** A mine bursts by itself after this many steps. */
export const MINE_FUSE = 420;
/** Ground things fire only while on screen between these y values. */
export const GROUND_FIRE_Y = { min: 0.8, max: FIELD_H - 1.5 } as const;
/** A ground thing appears when its top reaches the screen top (a little early so it never pops into view). */
export const GROUND_ENTRY_Y = -0.9;
/** Things leave the field this far outside it. */
export const LEAVE_MARGIN = 1.5;

/** Your shots. */
export const PLAYER_SHOT_SPEED = 15;
export const PLAYER_SHOT_R = 0.12;
export const WING_INTERVAL = 18;
export const WING_OFFSET = 1.15;
export const HOMING_SPEED = 11;
export const HOMING_TURN = 0.16;

export type BossKind = 'crab' | 'moa' | 'king';
export interface BossPartDef {
  id: string;
  /** Offset from the boss's middle. */
  dx: number;
  dy: number;
  r: number;
  hp: number;
  /** The phase this part belongs to: a part can be hurt, and fires, only in its phase (a later phase's part is shielded). */
  phase: number;
  /** Steps between its shots (0: none), the first shot after `offset` steps, and what it fires. */
  every: number;
  offset: number;
  pattern?: ShotPattern;
  shotSpeed: number;
  stars: number;
}
export interface BossDef {
  name: string;
  /** The wave that has it. */
  wave: number;
  phases: number;
  /** Where it hovers, how far and how fast it sways (steps for a full swing). */
  y: number;
  sway: number;
  period: number;
  /** Size for drawing (units wide and tall). */
  w: number;
  h: number;
  stars: number;
  parts: readonly BossPartDef[];
}
/** How fast a boss flies in. */
export const BOSS_ENTRY_SPEED = 1.6;
export const BOSS_START_Y = -3.2;

export const BOSSES: Record<BossKind, BossDef> = {
  crab: {
    name: 'Crab-Tank', wave: 4, phases: 2, y: 3.4, sway: 1.8, period: 600, w: 6.2, h: 3, stars: 60,
    parts: [
      { id: 'claw-l', dx: -2.3, dy: 0.5, r: 0.8, hp: 70, phase: 1, every: 120, offset: 60, pattern: 'aim', shotSpeed: 2.6, stars: 15 },
      { id: 'claw-r', dx: 2.3, dy: 0.5, r: 0.8, hp: 70, phase: 1, every: 120, offset: 120, pattern: 'aim', shotSpeed: 2.6, stars: 15 },
      { id: 'core', dx: 0, dy: -0.1, r: 1.0, hp: 90, phase: 2, every: 140, offset: 60, pattern: 'fan3', shotSpeed: 2.6, stars: 20 },
    ],
  },
  moa: {
    name: 'Junk Moa', wave: 8, phases: 2, y: 3.6, sway: 2.0, period: 660, w: 6.4, h: 3.6, stars: 80,
    parts: [
      { id: 'leg-l', dx: -1.2, dy: 1.3, r: 0.7, hp: 45, phase: 1, every: 110, offset: 40, pattern: 'aim', shotSpeed: 2.8, stars: 15 },
      { id: 'leg-r', dx: 1.2, dy: 1.3, r: 0.7, hp: 45, phase: 1, every: 110, offset: 95, pattern: 'aim', shotSpeed: 2.8, stars: 15 },
      { id: 'wing-l', dx: -2.7, dy: -0.2, r: 0.8, hp: 45, phase: 1, every: 170, offset: 80, pattern: 'curtain3', shotSpeed: 2.6, stars: 15 },
      { id: 'wing-r', dx: 2.7, dy: -0.2, r: 0.8, hp: 45, phase: 1, every: 170, offset: 150, pattern: 'curtain3', shotSpeed: 2.6, stars: 15 },
      { id: 'core', dx: 0, dy: 0.1, r: 1.0, hp: 100, phase: 2, every: 170, offset: 60, pattern: 'ring8', shotSpeed: 2.2, stars: 20 },
    ],
  },
  king: {
    name: 'Scrap King', wave: 12, phases: 3, y: 3.8, sway: 2.2, period: 720, w: 7.4, h: 4, stars: 120,
    parts: [
      { id: 'gun-l', dx: -2.6, dy: 0.7, r: 0.8, hp: 50, phase: 1, every: 100, offset: 50, pattern: 'aim', shotSpeed: 2.8, stars: 12 },
      { id: 'gun-r', dx: 2.6, dy: 0.7, r: 0.8, hp: 50, phase: 1, every: 100, offset: 100, pattern: 'aim', shotSpeed: 2.8, stars: 12 },
      { id: 'cannon-l', dx: -1.3, dy: 1.2, r: 0.8, hp: 60, phase: 2, every: 150, offset: 60, pattern: 'fan3', shotSpeed: 2.7, stars: 15 },
      { id: 'cannon-r', dx: 1.3, dy: 1.2, r: 0.8, hp: 60, phase: 2, every: 150, offset: 120, pattern: 'fan3', shotSpeed: 2.7, stars: 15 },
      { id: 'core', dx: 0, dy: 0, r: 1.1, hp: 130, phase: 3, every: 130, offset: 50, pattern: 'fan5', shotSpeed: 2.5, stars: 30 },
    ],
  },
};
