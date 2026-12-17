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
 *   The Far Islands (docs/plans/falcon-areas/PLAN.md): GroundKind, RAM_POPS, SURFACE, KITE, FIXER, SHIELDBOT, BELOW_WARN, BELOW_Y,
 *   HazardKind, HAZARD_WARN, HAZARDS, BossMove, BURROW, CRANE, OWL, BOSS_GLIDE.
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
/**
 * The modes (shared/falcon/modes.ts, docs/plans/falcon-areas/PLAN.md stage A.4) may fly longer: 10 minutes and the fly-off. Ten
 * minutes of inputs that change every step is about 330,000 characters, still under MAX_INPUT_TEXT.
 */
export const MODE_MAX_STEPS = 10 * 60 * STEPS_PER_SECOND + 4 * STEPS_PER_SECOND;
/**
 * Boss Rush: the first boss arrives after `first` steps. A beaten boss stays `leave` steps (its fall), then the supply crate
 * drops (prizes in turn from `prizes`; none with maths off) and the next boss arrives `gap` steps later. Enemy shots fly at
 * `shotSpeed` (× GENTLE_SHOT in Gentle mode).
 */
export const RUSH = { first: 90, leave: 90, gap: 330, shotSpeed: 1.1, crateX: 4.5, prizes: ['shield', 'guns', 'shield', 'bomb'] } as const;
/**
 * Endless Skies: it lasts at most `seconds` (then it is finished). A maths checkpoint every `checkpoint` steps pauses the flight
 * for one question: right gives `shield` shield back (up to the most) and `stars` bonus stars, wrong gives nothing and takes
 * nothing. After a checkpoint the enemy shots are cleared and the plane is safe for `safe` steps, so the pause never costs shield.
 * Robots' shots fly `faster` quicker for every minute flown (up to nine minutes).
 */
export const ENDLESS = { seconds: 600, checkpoint: 60 * STEPS_PER_SECOND, shield: 30, stars: 20, safe: 90, faster: 0.05 } as const;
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

/**
 * The enemy kinds (plan section 1, contract "Enemies"). The Far Islands (docs/plans/falcon-areas/PLAN.md) add: `sub` (Bubble
 * Sub: ground, dives and surfaces, only hittable while up, fires a ring of bubbles), `kite` (Spark Kite: zigzags and leaves a
 * crackle trail that hurts), `skater` (Ice Skater: ground, slides fast side to side), `burrower` (pops out of the sand, fires,
 * hides), `fixer` (Fix-it Drone: hovers and mends hurt robots near it), `lantern` (Lantern Drone: lights the dark) and
 * `shieldbot` (Shield Bot: hovers and shields the robots near it until popped).
 */
export type EnemyKind =
  | 'drone' | 'zig' | 'diver' | 'shooter' | 'tank' | 'boat' | 'turret' | 'mine' | 'carrier' | 'crate'
  | 'sub' | 'kite' | 'skater' | 'burrower' | 'fixer' | 'lantern' | 'shieldbot';
/** The ground kinds a wave can place along the scroll. */
export type GroundKind = 'tank' | 'boat' | 'turret' | 'sub' | 'skater' | 'burrower';
/** `spray5`: five shots fanned straight down (not aimed); `spiral`: three shots that turn a little each volley. */
export type ShotPattern = 'aim' | 'fan3' | 'fan5' | 'ring8' | 'curtain3' | 'spray5' | 'spiral';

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
  // The Far Islands. Subs and burrowers fire on their own clock (SURFACE), kites drop their trail (KITE).
  sub: { hp: 10, r: 0.55, stars: 8, speed: 0, ground: true, fireEvery: 0, pattern: 'ring8', shotSpeed: 2.0 },
  kite: { hp: 4, r: 0.4, stars: 4, speed: 2.2, ground: false, fireEvery: 0, shotSpeed: 0 },
  skater: { hp: 14, r: 0.5, stars: 8, speed: 2.4, ground: true, fireEvery: 130, pattern: 'aim', shotSpeed: 2.6 },
  burrower: { hp: 8, r: 0.5, stars: 7, speed: 0, ground: true, fireEvery: 0, pattern: 'fan3', shotSpeed: 2.5 },
  fixer: { hp: 8, r: 0.45, stars: 8, speed: 1.8, ground: false, fireEvery: 0, shotSpeed: 0 },
  lantern: { hp: 3, r: 0.4, stars: 6, speed: 1.4, ground: false, fireEvery: 150, pattern: 'aim', shotSpeed: 2.4 },
  shieldbot: { hp: 12, r: 0.5, stars: 10, speed: 1.8, ground: false, fireEvery: 0, shotSpeed: 0 },
};

/** Robots that pop when they bump the plane (the small ones). */
export const RAM_POPS: ReadonlySet<EnemyKind> = new Set<EnemyKind>(['drone', 'zig', 'diver', 'mine', 'kite', 'lantern']);

/**
 * Subs and burrowers go round a cycle from when they appear: `hidden` steps under (can't be hit), `warn` steps coming up (bubbles
 * or a shaking sand mound: still can't be hit), `up` steps up (can be hit), firing once `fireAt` steps after coming up.
 */
export const SURFACE: Record<'sub' | 'burrower', { hidden: number; warn: number; up: number; fireAt: number }> = {
  sub: { hidden: 70, warn: 60, up: 140, fireAt: 50 },
  burrower: { hidden: 90, warn: 60, up: 110, fireAt: 45 },
};
/** Spark kites: zigzag speed and turn, and a crackle spark left every `every` steps that lasts `life` steps. */
export const KITE = { vx: 2.4, half: 42, every: 9, life: 60, drift: 0.4 } as const;
/** Fix-it drones mend `heal` hp of every hurt robot within `r` every `every` steps; shield bots shield every robot within `r`. */
export const FIXER = { r: 2.2, heal: 1, every: 24, stopY: 4.2, hold: 600 } as const;
export const SHIELDBOT = { r: 2.0, stopY: 2.4, hold: 720 } as const;
/** Bosses with a special move glide to where they should be at most this fast (units/s), so they never jump. */
export const BOSS_GLIDE = 4;
/** Robots from below wait this many steps just under the bottom edge (a flashing warning) before they fly up. */
export const BELOW_WARN = 60;
export const BELOW_Y = FIELD_H + 0.9;

/**
 * Hazards (the Far Islands). Each one shows a warning for HAZARD_WARN steps (1 second) before it does anything.
 *   whirlpool:   a swirl on the water (moves with the ground) that pulls the plane toward its middle when within `r`
 *   lightning:   a column `half` wide each side that strikes for `strike` steps (damage `damage`)
 *   wind:        a band `half` tall each side of its y that pushes the plane sideways for `life` steps
 *   devil:       a dust devil crossing the screen that pushes the plane away when within `reach`
 *   sparks:      a chimney at the bottom edge that sends up a row of `count` sparks `gap` apart
 *   searchlight: a sweeping beam; flying through it calls `drones` extra drones (then rests `cooldown` steps)
 *   cannon:      a cannon at the side that fires a line of `shots` shots across the screen along its row
 */
export type HazardKind = 'whirlpool' | 'lightning' | 'wind' | 'devil' | 'sparks' | 'searchlight' | 'cannon';
export const HAZARD_WARN = 60;
export const HAZARDS = {
  whirlpool: { r: 1.9, pull: 1.3, life: 840 },
  lightning: { half: 0.45, strike: 24, damage: 15 },
  wind: { half: 1.3, push: 1.8, life: 300 },
  devil: { r: 0.7, reach: 1.5, push: 2.6, speed: 1.2, drift: 0.5 },
  sparks: { count: 5, gap: 0.55, speed: 3.0 },
  searchlight: { half: 0.6, sway: 2.6, period: 400, life: 720, cooldown: 240, drones: 3 },
  cannon: { shots: 6, every: 10, speed: 4.2 },
} as const;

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

export type BossKind = 'crab' | 'moa' | 'king' | 'octopus' | 'stormkite' | 'walrus' | 'drill' | 'crane' | 'owl' | 'queen';
/**
 * A boss's special move (the Far Islands bosses):
 *   arms:      only the first part still standing in the phase is up (can be hit and fires); the others wait under the water
 *   lightning: every `moveEvery` steps a lightning column (with its 1 s warning) aims where the plane is
 *   spray:     every `moveEvery` steps a fan of 5 snowballs straight down
 *   burrow:    fights for `moveEvery` steps, sinks, then bursts up somewhere else (sand ring warning first)
 *   crane:     a wrecking ball on a chain swings under it (rests and glows for 1 s before each swing)
 *   owl:       fights for `moveEvery` steps, hides, shows its eyes where it will swoop, then swoops down and back
 *   queen:     its sway changes each phase (`phaseSway`): shielded, spinning, then fast
 */
export type BossMove = 'arms' | 'lightning' | 'spray' | 'burrow' | 'crane' | 'owl' | 'queen';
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
  move?: BossMove;
  /** Steps between special moves (lightning, spray), or of fighting between them (burrow, owl). */
  moveEvery?: number;
  /** Sway and period by phase (1, 2, 3…), instead of `sway` and `period`. */
  phaseSway?: ReadonlyArray<{ sway: number; period: number }>;
}
/** Burrow: steps sinking, under, and showing where it will come up; the places it comes up (in turn). */
export const BURROW = { sink: 60, under: 40, rise: 60, xs: [2.6, 6.4, 4.5, 3.2, 5.8] } as const;
/** Crane: the chain hangs `drop` below the boss, `length` long; the ball's radius; swing `amp` DIRS steps each side over `period`; rest (glowing) `rest` steps, then `swings` swings. */
export const CRANE = { drop: 1.0, length: 6.6, r: 0.7, amp: 8, period: 300, rest: 60, swings: 2 } as const;
/** Owl: steps hiding, steps showing its eyes, swoop speed down to `low`, climb speed back. */
export const OWL = { hide: 50, eyes: 72, swoop: 8, low: 11.2, climb: 4, minX: 2.6, maxX: 6.4 } as const;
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
  // ---- the Far Islands ----
  octopus: {
    name: 'Iron Octopus', wave: 16, phases: 2, y: 3.4, sway: 1.4, period: 640, w: 6.4, h: 3.6, stars: 90, move: 'arms',
    parts: [
      { id: 'arm-1', dx: -2.5, dy: 1.2, r: 0.7, hp: 36, phase: 1, every: 80, offset: 40, pattern: 'aim', shotSpeed: 2.7, stars: 10 },
      { id: 'arm-2', dx: 2.5, dy: 1.2, r: 0.7, hp: 36, phase: 1, every: 80, offset: 40, pattern: 'aim', shotSpeed: 2.7, stars: 10 },
      { id: 'arm-3', dx: -1.2, dy: 1.8, r: 0.7, hp: 36, phase: 1, every: 110, offset: 40, pattern: 'fan3', shotSpeed: 2.6, stars: 10 },
      { id: 'arm-4', dx: 1.2, dy: 1.8, r: 0.7, hp: 36, phase: 1, every: 110, offset: 40, pattern: 'fan3', shotSpeed: 2.6, stars: 10 },
      { id: 'core', dx: 0, dy: -0.1, r: 1.1, hp: 110, phase: 2, every: 140, offset: 60, pattern: 'ring8', shotSpeed: 2.2, stars: 25 },
    ],
  },
  stormkite: {
    name: 'Storm Kite', wave: 20, phases: 2, y: 3.2, sway: 2.2, period: 560, w: 5.6, h: 3.4, stars: 100, move: 'lightning', moveEvery: 230,
    parts: [
      { id: 'wing-l', dx: -2.2, dy: 0, r: 0.8, hp: 55, phase: 1, every: 130, offset: 50, pattern: 'aim', shotSpeed: 2.7, stars: 12 },
      { id: 'wing-r', dx: 2.2, dy: 0, r: 0.8, hp: 55, phase: 1, every: 130, offset: 115, pattern: 'aim', shotSpeed: 2.7, stars: 12 },
      { id: 'tail', dx: 0, dy: 1.5, r: 0.6, hp: 45, phase: 1, every: 170, offset: 90, pattern: 'curtain3', shotSpeed: 2.6, stars: 12 },
      { id: 'core', dx: 0, dy: -0.2, r: 1.0, hp: 120, phase: 2, every: 150, offset: 60, pattern: 'fan3', shotSpeed: 2.6, stars: 25 },
    ],
  },
  walrus: {
    name: 'Walrus Plough', wave: 24, phases: 2, y: 3.4, sway: 2.6, period: 380, w: 5.6, h: 3.2, stars: 110, move: 'spray', moveEvery: 170,
    parts: [
      { id: 'tusk-l', dx: -1.0, dy: 1.2, r: 0.65, hp: 60, phase: 1, every: 120, offset: 50, pattern: 'aim', shotSpeed: 2.7, stars: 14 },
      { id: 'tusk-r', dx: 1.0, dy: 1.2, r: 0.65, hp: 60, phase: 1, every: 120, offset: 110, pattern: 'aim', shotSpeed: 2.7, stars: 14 },
      { id: 'core', dx: 0, dy: -0.1, r: 1.05, hp: 140, phase: 2, every: 140, offset: 60, pattern: 'fan3', shotSpeed: 2.6, stars: 28 },
    ],
  },
  drill: {
    name: 'Sand Drill', wave: 28, phases: 2, y: 3.6, sway: 0.6, period: 400, w: 4.6, h: 3.6, stars: 120, move: 'burrow', moveEvery: 420,
    parts: [
      { id: 'gun-l', dx: -1.6, dy: 0.5, r: 0.7, hp: 60, phase: 1, every: 100, offset: 50, pattern: 'aim', shotSpeed: 2.7, stars: 14 },
      { id: 'gun-r', dx: 1.6, dy: 0.5, r: 0.7, hp: 60, phase: 1, every: 100, offset: 100, pattern: 'aim', shotSpeed: 2.7, stars: 14 },
      { id: 'core', dx: 0, dy: 0.9, r: 1.0, hp: 150, phase: 2, every: 130, offset: 60, pattern: 'fan3', shotSpeed: 2.6, stars: 30 },
    ],
  },
  crane: {
    name: 'Mega Crane', wave: 32, phases: 2, y: 2.8, sway: 1.6, period: 720, w: 6.8, h: 3.0, stars: 130, move: 'crane',
    parts: [
      { id: 'gun-l', dx: -2.6, dy: 0.4, r: 0.75, hp: 70, phase: 1, every: 110, offset: 50, pattern: 'aim', shotSpeed: 2.7, stars: 15 },
      { id: 'gun-r', dx: 2.6, dy: 0.4, r: 0.75, hp: 70, phase: 1, every: 110, offset: 105, pattern: 'aim', shotSpeed: 2.7, stars: 15 },
      { id: 'core', dx: 0, dy: -0.3, r: 1.05, hp: 160, phase: 2, every: 150, offset: 60, pattern: 'fan5', shotSpeed: 2.5, stars: 30 },
    ],
  },
  owl: {
    name: 'Owl-bot', wave: 36, phases: 2, y: 3.4, sway: 2.2, period: 600, w: 5.0, h: 3.4, stars: 140, move: 'owl', moveEvery: 420,
    parts: [
      { id: 'wing-l', dx: -1.8, dy: 0.2, r: 0.7, hp: 70, phase: 1, every: 150, offset: 50, pattern: 'curtain3', shotSpeed: 2.6, stars: 15 },
      { id: 'wing-r', dx: 1.8, dy: 0.2, r: 0.7, hp: 70, phase: 1, every: 150, offset: 125, pattern: 'curtain3', shotSpeed: 2.6, stars: 15 },
      { id: 'core', dx: 0, dy: 0.2, r: 1.0, hp: 170, phase: 2, every: 140, offset: 60, pattern: 'ring8', shotSpeed: 2.3, stars: 32 },
    ],
  },
  queen: {
    name: 'Swarm Queen', wave: 40, phases: 3, y: 3.4, sway: 1.6, period: 720, w: 7.0, h: 4.0, stars: 200, move: 'queen',
    phaseSway: [{ sway: 1.6, period: 720 }, { sway: 2.0, period: 600 }, { sway: 3.0, period: 300 }],
    parts: [
      { id: 'shield-l', dx: -2.6, dy: 0.4, r: 0.75, hp: 65, phase: 1, every: 110, offset: 50, pattern: 'aim', shotSpeed: 2.7, stars: 14 },
      { id: 'shield-r', dx: 2.6, dy: 0.4, r: 0.75, hp: 65, phase: 1, every: 110, offset: 105, pattern: 'aim', shotSpeed: 2.7, stars: 14 },
      { id: 'shield-b', dx: 0, dy: 1.7, r: 0.7, hp: 65, phase: 1, every: 170, offset: 80, pattern: 'curtain3', shotSpeed: 2.6, stars: 14 },
      { id: 'spin-l', dx: -1.5, dy: 1.0, r: 0.75, hp: 80, phase: 2, every: 34, offset: 30, pattern: 'spiral', shotSpeed: 2.1, stars: 18 },
      { id: 'spin-r', dx: 1.5, dy: 1.0, r: 0.75, hp: 80, phase: 2, every: 34, offset: 47, pattern: 'spiral', shotSpeed: 2.1, stars: 18 },
      { id: 'core', dx: 0, dy: -0.1, r: 1.15, hp: 180, phase: 3, every: 110, offset: 50, pattern: 'fan5', shotSpeed: 2.5, stars: 40 },
    ],
  },
};
