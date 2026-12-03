/**
 * Every Iron Thunder tuning number (docs/IRON-PLAN.md, sections 1 and 2). Starting values come from reading
 * SuperTuxKart's kart_characteristics.xml and stk_config.xml (GPL v3, ideas and numbers only; see physics.ts).
 *
 * The engine only uses + − × ÷, Math.sqrt, Math.floor and Math.round (all exact in every browser and on the server), and
 * its own sine and cosine (`sin`, `cos` below), so the same inputs give the same race on every device and the server.
 */

/** Physics steps a second. */
export const STEPS_PER_SECOND = 30;
export const DT = 1 / STEPS_PER_SECOND;
export const steps = (seconds: number) => Math.round(seconds * STEPS_PER_SECOND);

/** The countdown before GO. */
export const COUNTDOWN_STEPS = steps(3);
/** A race never runs longer than this (a stuck replay can't spin forever). */
export const MAX_RACE_STEPS = steps(8 * 60);

// ---- The car ----

/** Base top speed, m/s (SuperTuxKart's base kart). */
export const TOP_SPEED = 25;
/** Base engine pull at a standstill, m/s². It fades to nothing at top speed. */
export const ENGINE_ACCEL = 13;
/** Brakes, m/s². */
export const BRAKE_DECEL = 22;
/** Fastest backwards, m/s. */
export const REVERSE_SPEED = 7;
/** Rolling slow-down with nothing pressed, m/s². */
export const COAST_DECEL = 3;
/** Turn radius by speed (m/s → m): SuperTuxKart's curve, times the class's turn factor. */
export const TURN_RADIUS: readonly (readonly [number, number])[] = [[0, 2], [10, 7.5], [25, 15], [45, 30]];
/** Off the tarmac (inside the walls): top speed and pull are cut to this. */
export const ROUGH_FACTOR = 0.6;
export const GRAVITY = 20;
/** Car size for bumps: a car is two circles this far apart along it. */
export const CAR_RADIUS = 1.05;
export const CAR_HALF_LENGTH = 0.95;

export type CarClass = 'sprint' | 'muscle' | 'heavy';

export interface ClassStats {
  name: string;
  /** × top speed. */
  speed: number;
  /** × engine pull. */
  engine: number;
  /** Mass for bumps: a car's share of a push is the other car's mass ÷ both masses. */
  mass: number;
  /** × turn radius (bigger turns wider). */
  turn: number;
  /** × launch boost. */
  start: number;
  /** × time spun out. */
  knock: number;
}

/** James's numbers (1 Dec 2026), from SuperTuxKart's light / medium / heavy karts. */
export const CLASSES: Record<CarClass, ClassStats> = {
  sprint: { name: 'Sprint', speed: 0.95, engine: 0.8, mass: 0.6, turn: 1, start: 1, knock: 1 },
  muscle: { name: 'Muscle', speed: 1, engine: 0.875, mass: 0.75, turn: 1.15, start: 0.8, knock: 0.8 },
  heavy: { name: 'Heavy', speed: 1.05, engine: 1, mass: 1, turn: 1.3, start: 0.6, knock: 0.6 },
};
/** Heavy cars lose a little grip in hard corners near top speed (turn rate × this). */
export const HEAVY_GRIP_LOSS = 0.88;

export interface CarDef {
  id: string;
  name: string;
  driver: string;
  cls: CarClass;
  /** The car's body shape in the drawing. */
  body: 'hatch' | 'buggy' | 'street' | 'coupe' | 'hotrod' | 'pursuit' | 'monster' | 'rig' | 'tow';
  /** Paint and trim colours. */
  paint: string;
  trim: string;
  /** Open from the start (one per class). */
  starter?: boolean;
}

/** James's 9 cars (section 5). */
export const CARS: readonly CarDef[] = [
  { id: 'mudlark', name: 'Mudlark', driver: 'Rosa "Gravel" Reyes', cls: 'sprint', body: 'hatch', paint: '#2f9e44', trim: '#8a5a2b', starter: true },
  { id: 'sandflea', name: 'Sandflea', driver: 'Kip Dusty', cls: 'sprint', body: 'buggy', paint: '#f2a900', trim: '#3b3b3b' },
  { id: 'barebones', name: 'Bare Bones', driver: 'Nova Quick', cls: 'sprint', body: 'street', paint: '#e8e8e8', trim: '#e03131' },
  { id: 'inferno', name: 'Inferno', driver: 'Blaze Marlowe', cls: 'muscle', body: 'coupe', paint: '#c92a2a', trim: '#ff922b', starter: true },
  { id: 'chromedome', name: 'Chromedome', driver: 'Dee "Shine" Okafor', cls: 'muscle', body: 'hotrod', paint: '#adb5bd', trim: '#1c7ed6' },
  { id: 'nighthawk', name: 'Night Hawk', driver: 'Agent Vex', cls: 'muscle', body: 'pursuit', paint: '#1a1b1e', trim: '#7048e8' },
  { id: 'bigstomp', name: 'Big Stomp', driver: 'Tank Tavita', cls: 'heavy', body: 'monster', paint: '#1971c2', trim: '#fcc419', starter: true },
  { id: 'roadtitan', name: 'Road Titan', driver: 'Ma Haulberg', cls: 'heavy', body: 'rig', paint: '#e67700', trim: '#495057' },
  { id: 'hookjaw', name: 'Hookjaw', driver: 'Rusty Ngata', cls: 'heavy', body: 'tow', paint: '#5c940d', trim: '#212529' },
];
export const carById = (id: string): CarDef => CARS.find((c) => c.id === id) ?? CARS[0];

// ---- Powerslide ----

/** Slower than this, a slide button press is ignored. */
export const SLIDE_MIN_SPEED = 10;
/** Slide this long for blue flames, this long for orange. */
export const SLIDE_LEVEL_1 = steps(1);
export const SLIDE_LEVEL_2 = steps(3);
/** Chief's guided first go: blue flames from a slide this short (so the first try works). */
export const GUIDE_SLIDE_STEPS = steps(0.4);
/** Rain (the Harbour Cup's twist): turning grip × this. */
export const WET_GRIP = 0.88;
/** While sliding, steering turns between these shares of the slide's own turn (steer out = wide, steer in = tight). */
export const SLIDE_TURN_MIN = 0.2;
export const SLIDE_TURN_MAX = 0.8;
/** The slide's own turn rate, × a full-lock turn at that speed. */
export const SLIDE_TURN_RATE = 1.45;
/** Blue and orange boosts: extra m/s, how long, then a fade. */
export const SLIDE_BOOSTS = [
  { add: 4.5, steps: steps(3) },
  { add: 6.5, steps: steps(4) },
] as const;
export const BOOST_FADE_STEPS = steps(1);

// ---- Launch start ----

/** Press the throttle this soon after GO: big or small boost (× the class's start factor). */
export const LAUNCH_BIG_STEPS = steps(0.3);
export const LAUNCH_SMALL_STEPS = steps(0.5);
export const LAUNCH_BIG = 8;
export const LAUNCH_SMALL = 4;
/** The boost lasts this long (then fades). */
export const LAUNCH_STEPS = steps(1);
/** Holding the throttle in the last part of the countdown stalls the engine this long after GO. */
export const FALSE_START_WINDOW = steps(1);
export const STALL_STEPS = steps(1);

// ---- Slipstream ----

/** The box behind a car that pulls you along (long × wide, m). */
export const SLIP_LENGTH = 8;
export const SLIP_WIDTH = 4;
/** Fully charged after this long in the box (and at least this fast). */
export const SLIP_CHARGE_STEPS = steps(2.5);
export const SLIP_MIN_SPEED = 10;
/** Up to this many m/s, fading over 2 s after you pull out. */
export const SLIP_ADD = 3;
export const SLIP_FADE_STEPS = steps(2);
/** A charge shorter than this gives nothing. */
export const SLIP_MIN_CHARGE = steps(0.5);

// ---- Nitro ----

export const NITRO_SMALL = 1;
export const NITRO_BIG = 3;
export const NITRO_MAX = 20;
/** Nitro used a second while held. */
export const NITRO_BURN = 4;
export const NITRO_ENGINE = 1.2;
export const NITRO_ADD = 5;
/** The extra lingers this long after letting go. */
export const NITRO_LINGER_STEPS = steps(1);
/** A collected can comes back after this long. */
export const PICKUP_RESPAWN_STEPS = steps(2);
export const PICKUP_RADIUS = 1.6;

// ---- Boost pads and scrapes ----

export const PAD_ADD = 7;
export const PAD_STEPS = steps(1.5);
/** Scraping a wall or obstacle: speed × this each step you push into it (plus the share of speed going into it). */
export const SCRAPE_SLOW = 0.985;

// ---- Tow crane, spins, bumps ----

/** Off the track or into a pit: the tow crane lifts you back this long. */
export const TOW_STEPS = steps(1.2);
/** Further out than the wall line by this much counts as off the track (only where there is no wall). */
export const OFF_TRACK_MARGIN = 1.5;
/** Fallen this far below the road: off the track. */
export const FALL_DEPTH = 3;
/** Spun out (weapons, Stage 3): this long × the class's knock factor, then safe this long. */
export const SPIN_STEPS = steps(1.5);
export const SAFE_STEPS = steps(7);
/** The strongest push one bump can give, m/s (so a monster truck can't fire a hatch into orbit). */
export const BUMP_MAX = 9;
/** Bumps weaker than this are just a nudge (no "bump" event). */
export const BUMP_EVENT = 2.5;

// ---- Suspension and roll (drawn, and the landing feel) ----

/** Body spring (per unit mass), damping. SuperTuxKart: stiffness 280, damping 35 / 15. */
export const SPRING = 280;
export const SPRING_DAMP = 18;
/** Body roll: radians per m/s² of sideways pull, and the most it leans. */
export const ROLL_PER_G = 0.012;
export const ROLL_MAX = 0.16;
/** Airborne this long before landing makes a "land" (bounce, dust, shake). */
export const AIR_STEPS = steps(0.2);

// ---- Crates and weapons (section 3; the odds tables are in items.ts) ----

/** A crate is smashed within this of its centre, and is back after 2 s (like a nitro can). */
export const CRATE_RADIUS = 1.8;
/** The weapon roulette spins this long after a crate before the weapon lands (the answer is marked meanwhile). */
export const ROULETTE_STEPS = steps(1);
/** No Homing Missiles or Hunter Drones from crates in the first 15 s of a race. */
export const NO_HOMING_STEPS = steps(15);
/** A dropped item can't hit the car that dropped it for this long. */
export const OWN_SAFE_STEPS = steps(1);
/** Oil Slick: the car that hits it slows to 30% for 1 s; worn as armour it lasts 10 s and stops one hit. */
export const OIL_SLOW = 0.3;
export const OIL_SLOW_STEPS = steps(1);
export const OIL_RADIUS = 1.7;
export const OIL_LIFE_STEPS = steps(40);
export const ARMOUR_STEPS = steps(10);
/** A skipped question (James, 3 Dec 2026): no weapon; the car spins out and its oiled tyres hold it to 60% of its top speed,
 * with no nitro, for 30 s. */
export const SKIP_SLOW = 0.6;
export const SKIP_STEPS = steps(30);
/** Homing Missile: chases the nearest car ahead within 90 m. */
export const MISSILE_RANGE = 90;
export const MISSILE_SPEED = 38;
export const MISSILE_TURN = 3.2;
export const MISSILE_LIFE_STEPS = steps(5);
/** Wrecking Ball: rolls straight, bouncing off walls. */
export const BALL_SPEED = 25;
export const BALL_LIFE_STEPS = steps(4);
/** A missile, ball or drone hits a car this close. */
export const HIT_RADIUS = 2;
/** Turbo Charge: up to +15 m/s over top speed for 3.5 s. */
export const TURBO_ADD = 15;
export const TURBO_STEPS = steps(3.5);
/** Tow Hook: drags you to the car ahead if it is within this far; a miss muds its windscreen for 3 to 4.5 s. */
export const HOOK_RANGE = 60;
export const HOOK_ADD = 14;
export const HOOK_STEPS = steps(1.5);
export const MUD_MIN_STEPS = steps(3);
export const MUD_MAX_STEPS = steps(4.5);
/** Scrambler: crates and oil slicks swap for 5 s. */
export const SCRAMBLE_STEPS = steps(5);
/** Crusher: 10 s of a press on your roof; cars within 3 m are flattened to half speed for 5 s. */
export const CRUSHER_STEPS = steps(10);
export const CRUSH_RADIUS = 3;
export const CRUSH_SLOW = 0.5;
export const CRUSH_SLOW_STEPS = steps(5);
/** Hunter Drone: hunts 1st place from anywhere and flattens it for 2 s. */
export const DRONE_SPEED = 48;
export const DRONE_SLOW = 0.5;
export const DRONE_SLOW_STEPS = steps(2);
export const DRONE_LIFE_STEPS = steps(25);
/** EMP Pulse: every car ahead slows to 60%, for 1 s plus up to 2 s more the further ahead and up to 1 s more the faster. */
export const EMP_SLOW = 0.6;
/** Falling Girder: its shadow warns the leader first, then it drops: 0.2× speed for 2 s. */
export const GIRDER_WARN_STEPS = steps(0.8);
export const GIRDER_SLOW = 0.2;
export const GIRDER_SLOW_STEPS = steps(2);

// ---- Computer cars (section 7; SuperTuxKart's AI levels, numbers only) ----

export type BotLevel = 'easy' | 'medium' | 'hard' | 'expert';
export const BOT_LEVEL_IDS: readonly BotLevel[] = ['easy', 'medium', 'hard', 'expert'];
export interface BotLevelStats {
  name: string;
  /** × top speed. */
  speed: number;
  nitro: boolean;
  /** Tucks in behind cars to charge a slipstream, then pulls out. */
  slip: boolean;
  /** Share of races it holds the throttle too early and stalls. */
  falseStart: number;
  /** Weapons: 0 fires blind after a while, 1 waits for a target, 2 fires the moment one is there (and wears oil as armour). */
  aim: 0 | 1 | 2;
  /** Powerslides bends sharper than this (dot of the road's direction now and 30 m on; 0 = never slides). */
  slideBend: number;
  /** Steps after GO before it presses the throttle: from this, plus up to `launchSpread`. */
  launch: number;
  launchSpread: number;
  /** Rubber-banding: at most this much slower when far ahead of the nearest person. */
  ease: number;
}
export const BOT_LEVELS: Record<BotLevel, BotLevelStats> = {
  easy: { name: 'Easy', speed: 0.6, nitro: false, slip: false, falseStart: 0.08, aim: 0, slideBend: 0, launch: 6, launchSpread: 20, ease: 0.25 },
  medium: { name: 'Medium', speed: 0.8, nitro: true, slip: false, falseStart: 0.04, aim: 1, slideBend: 0.7, launch: 2, launchSpread: 14, ease: 0.18 },
  hard: { name: 'Hard', speed: 0.92, nitro: true, slip: true, falseStart: 0.01, aim: 1, slideBend: 0.8, launch: 0, launchSpread: 8, ease: 0.1 },
  expert: { name: 'Expert', speed: 1, nitro: true, slip: true, falseStart: 0, aim: 2, slideBend: 0.82, launch: 0, launchSpread: 3, ease: 0.05 },
};
/** Rubber-banding by distance to the nearest person: ahead by more than this (m), the speed cap starts to ease off... */
export const RUBBER_AHEAD = 25;
/** ...reaching the level's full ease this much further ahead. */
export const RUBBER_AHEAD_SPAN = 250;
/** Behind by more than this (m): up to RUBBER_PUSH more of top speed (never past it) and more powerslides. */
export const RUBBER_BEHIND = 35;
export const RUBBER_PUSH = 0.1;

// ---- Eliminator (section 6) ----

/** Seconds after GO when the last car is knocked out: 30 s, then every 20 s, then every 10 s. */
export const ELIMINATIONS = [30, 50, 70, 80, 90, 100, 110] as const;

// ---- Laps ----

export const DEFAULT_LAPS = 3;

// ---- Deterministic sine and cosine ----

const TAU = Math.PI * 2;
/** sin(x) to about 1e-9 from + − × ÷ only (Math.sin may differ in the last bits between browsers). */
export function sin(x: number): number {
  // Into [−π, π].
  let a = x - TAU * Math.floor((x + Math.PI) / TAU);
  // Into [−π/2, π/2]: sin(π − a) = sin(a).
  if (a > Math.PI / 2) a = Math.PI - a;
  else if (a < -Math.PI / 2) a = -Math.PI - a;
  const a2 = a * a;
  // Taylor to x^15.
  return a * (1 + a2 * (-1 / 6 + a2 * (1 / 120 + a2 * (-1 / 5040 + a2 * (1 / 362880 + a2 * (-1 / 39916800 + a2 * (1 / 6227020800 + a2 * (-1 / 1307674368000))))))));
}
export const cos = (x: number) => sin(x + Math.PI / 2);
