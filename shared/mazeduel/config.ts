/**
 * Every tuning number, world and level of Maze Duel (docs/MAZEDUEL-PLAN.md). Pure data, shared by the match room, the page
 * and the tests.
 */

/** One tile of corridor, in ms, at normal speed. */
export const STEP_MS = 195;
/** Before each maze: time to look at it and plan. */
export const LOOK_MS = 3600;
/** After each maze: who won it. */
export const DONE_MS = 3800;
/** Mazes in a match at most, so two very even players still finish. */
export const MOST_MAZES = 5;
export const BAG = 3;

export const ZOOM = { ms: 3500, rate: 1.5 };
/** Both answers right: a flying start. */
export const FLYING = { ms: 4000 };
export const JAM = { ms: 2500, rate: 0.45, lasts: 30_000, most: 3 };
export const SHIELD_MS = 12_000;
export const OWL_MS = 5000;
export const DIZZY = { ms: 1300, safeMs: 4500 };
export const DOOR = { ms: 5000, restMs: 3000 };
export const GHOST_RATE = 0.5;
/** How far a pupil sees in a night maze, in tiles. */
export const SIGHT = 3.6;

/** How long a turn sent late (slow wifi) may be put back to the corner where it was pressed. */
export const LATE_MS = 900;

export type ItemKind = 'zoom' | 'shield' | 'jam' | 'dig' | 'owl';
export const ITEMS: Record<ItemKind, { name: string; emoji: string; does: string }> = {
  zoom: { name: 'Zoom', emoji: '⚡', does: 'Run very fast for a few seconds.' },
  shield: { name: 'Bubble', emoji: '🫧', does: 'Jam and ghosts can’t get you.' },
  jam: { name: 'Jam', emoji: '🍓', does: 'Leave sticky jam on the path to slow your rival.' },
  dig: { name: 'Digger', emoji: '⛏️', does: 'Dig through the wall in front of you.' },
  owl: { name: 'Owl eyes', emoji: '🦉', does: 'See the whole maze for a few seconds.' },
};

export interface World {
  id: string;
  name: string;
  emoji: string;
  /** What is new here, in a pupil's words. */
  about: string;
  size: number;
  secs: number;
  items: readonly ItemKind[];
  /** Pairs of things on the map: pick-ups, doors with levers, warp pads. */
  pickups: number;
  doors: number;
  warps: boolean;
  ghosts: boolean;
  dark: boolean;
}

export const WORLDS: readonly World[] = [
  { id: 'garden', name: 'Hedge Garden', emoji: '🌻', about: 'Find your three keys, then race to the gate!', size: 17, secs: 90, items: ['zoom', 'jam'], pickups: 2, doors: 0, warps: false, ghosts: false, dark: false },
  { id: 'beach', name: 'Sandcastle Bay', emoji: '🏖️', about: 'Pull a lever to shut a door on your rival.', size: 19, secs: 100, items: ['zoom', 'jam', 'shield'], pickups: 2, doors: 2, warps: false, ghosts: false, dark: false },
  { id: 'ice', name: 'Crystal Caves', emoji: '❄️', about: 'Step on a swirl to pop out at the other one.', size: 21, secs: 110, items: ['zoom', 'jam', 'dig'], pickups: 3, doors: 0, warps: true, ghosts: false, dark: false },
  { id: 'night', name: 'Firefly Forest', emoji: '🌙', about: 'It is dark! You only see what is near you.', size: 17, secs: 110, items: ['owl', 'zoom', 'jam'], pickups: 3, doors: 0, warps: false, ghosts: false, dark: true },
  { id: 'manor', name: 'Giggle Manor', emoji: '👻', about: 'Bump into a silly ghost and you get dizzy.', size: 21, secs: 110, items: ['shield', 'zoom', 'jam', 'dig'], pickups: 3, doors: 1, warps: false, ghosts: true, dark: false },
  { id: 'space', name: 'Star Station', emoji: '🚀', about: 'Doors, swirls and ghosts, all in one big maze!', size: 23, secs: 130, items: ['zoom', 'shield', 'jam', 'dig'], pickups: 4, doors: 1, warps: true, ghosts: true, dark: false },
];

/** How a computer player plays. */
export interface Skill {
  /** Its running speed (1 is a pupil's). */
  pace: number;
  /** How often it picks a wrong way at a corner, 0 to 1. */
  wrong: number;
  /** How long it stops to think at a corner, ms (now and then). */
  think: number;
  /** How often its answers are right, 0 to 1. */
  good: number;
}

export interface Level {
  world: number;
  rival: string;
  look: string;
  /** Mazes to win. */
  need: number;
  skill: Skill;
}

const RIVALS: readonly (readonly [string, string])[] = [
  ['Pudding', 'bunny'], ['Pickle', 'frog'], ['Biscuit', 'cat'], ['Waffles', 'panda'], ['Sir Hops', 'bunny'],
  ['Shelly', 'penguin'], ['Noodle', 'cat'], ['Captain Croak', 'frog'], ['Mango', 'fox'], ['Queen Sandy', 'unicorn'],
  ['Frosty', 'penguin'], ['Slush', 'panda'], ['Icicle Ike', 'robot'], ['Mittens', 'cat'], ['King Glacier', 'dragon'],
  ['Moth', 'bunny'], ['Hoot', 'fox'], ['Glow', 'frog'], ['Bramble', 'dino'], ['The Night Fox', 'fox'],
  ['Boo', 'ghost'], ['Cobweb', 'cat'], ['Rattles', 'robot'], ['Creaky', 'dino'], ['Count Giggles', 'ghost'],
  ['Beep', 'robot'], ['Comet', 'astro'], ['Zog', 'dragon'], ['Major Tim', 'astro'], ['Emperor Orbit', 'dragon'],
];
export const PER_WORLD = 5;

/** Maze Road: 30 rivals, five in each world. Each world starts gentler than the last one ended; the fifth is its champion. */
export const LEVELS: readonly Level[] = RIVALS.map(([rival, look], i) => {
  const world = Math.floor(i / PER_WORLD);
  const step = i % PER_WORLD;
  const hard = Math.min(1, (world * 0.13 + step * 0.07) / 0.93);
  return {
    world, rival, look,
    need: i < 2 ? 1 : 2,
    skill: {
      pace: Math.round((0.42 + 0.5 * hard) * 100) / 100,
      wrong: Math.round((0.36 - 0.29 * hard) * 100) / 100,
      think: Math.round(1400 - 1080 * hard),
      good: Math.round((0.45 + 0.35 * hard) * 100) / 100,
    },
  };
});

/** Quick Duel, the Maze of the Day, and standing in for a friend whose wifi drops. */
export const MIDDLING: Skill = { pace: 0.7, wrong: 0.18, think: 700, good: 0.65 };

export const FREE_LEVELS = 3;
/** New Maze Road rivals a day after the first three (replays are free). */
export const NEW_LEVELS_A_DAY = 2;
export const STARS_EACH = 3;

/** Explorers and the Maze Road stars that open them. */
export const LOOKS: readonly { id: string; name: string; stars: number }[] = [
  { id: 'fox', name: 'Fox', stars: 0 }, { id: 'panda', name: 'Panda', stars: 0 }, { id: 'frog', name: 'Frog', stars: 0 }, { id: 'cat', name: 'Cat', stars: 0 },
  { id: 'bunny', name: 'Bunny', stars: 5 }, { id: 'penguin', name: 'Penguin', stars: 11 }, { id: 'robot', name: 'Robot', stars: 18 }, { id: 'dino', name: 'Dino', stars: 27 },
  { id: 'ghost', name: 'Ghost', stars: 37 }, { id: 'unicorn', name: 'Unicorn', stars: 48 }, { id: 'astro', name: 'Astronaut', stars: 62 }, { id: 'dragon', name: 'Dragon', stars: 78 },
];

/** What a match is about. It comes from a device, so `readSetup` makes it safe. */
export interface Setup {
  mode: 'road' | 'duel' | 'day';
  world: number;
  /** Maze Road's level (road only). */
  level: number;
  /** The NZ day as a number, 20261222 (day only). */
  day: number;
  /** Losses in a row to this rival, up to 6: each makes it a little easier (road only). */
  ease: number;
}

/** A Maze Road rival's skill, a little less for each loss in a row. */
export function rivalSkill({ level, ease }: Setup): Skill {
  const { pace, wrong, think, good } = LEVELS[level].skill;
  return { pace: Math.max(0.4, pace - 0.05 * ease), wrong: wrong + 0.03 * ease, think: think + 110 * ease, good };
}

export function readSetup(raw: unknown): Setup {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const int = (v: unknown, below: number) => (typeof v === 'number' && Number.isInteger(v) && v >= 0 && v < below ? v : null);
  const level = int(r.level, LEVELS.length);
  if (level !== null) return { mode: 'road', world: LEVELS[level].world, level, day: 0, ease: int(r.ease, 7) ?? 0 };
  const day = int(r.day, 30_000_000);
  if (day) return { mode: 'day', world: (day * 7 + Math.floor(day / 100)) % WORLDS.length, level: 0, day, ease: 0 };
  return { mode: 'duel', world: int(r.world, WORLDS.length) ?? 0, level: 0, day: 0, ease: 0 };
}

export const starsIn = (stars: Record<string, number>): number =>
  Object.values(stars).reduce((n, b) => n + (b & 1) + ((b >> 1) & 1) + ((b >> 2) & 1), 0);
