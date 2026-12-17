/**
 * The 10 Toon Flap levels as data (docs/TOON-FLAP-PLAN.md, section 2), and the builder that turns each into its course.
 *
 * Each level is the same course every time: the builder uses a fixed number stream per level (never Math.random), so
 * practice pays off and best times are fair. Which gap of an answer wall is right comes from the run's seed instead
 * (maths.ts). A new level is a new entry in LEVELS.
 */
import { ANSWER_GAP_MIN, BIRD_SIZE, BREATHE_AMP, KEY_TINY_AWAY, KEY_TINY_GAP, LEAD_IN_SECONDS, NEST_AFTER, PORTAL_MIN_JUMP, RESPAWN_LOW, SKY, SMASH_TAILWIND_STEPS, SPIN_AMP, SPIN_GAP, START_X, STEPS_PER_SECOND, UPDRAFT_SHARE, WALL_WIDTH, WINGS, type Pace } from './config';
import { MEDALS } from './medals';

export type Feature = 'answer-gaps' | 'slide' | 'mixed-gaps' | 'ghosts' | 'gusts' | 'steam' | 'low-gravity' | 'underwater' | 'dark' | 'presents'
  // World 2, Toon Studios (docs/plans/toonflap-expansions/PLAN.md): one new flying thing a level.
  | 'springs' | 'portals' | 'breathe' | 'fog' | 'flip' | 'spin' | 'updraft' | 'keys' | 'smash' | 'chase'
  // Expansion 2: a boss flies ahead (its throws push like ghosts); right answer gaps hit it.
  | 'boss';

export interface LevelDef {
  /** 1 to 10. */
  n: number;
  id: string;
  name: string;
  /** The cartoon world, in words (the art plan has the style). */
  world: string;
  /** Rough length of a run, seconds of flying. */
  seconds: number;
  pace: Pace;
  /** Opening height, in bird heights. */
  gap: number;
  /** Seconds between walls. */
  spacing: number;
  checks: number;
  answerWalls: number;
  /** How many gaps an answer wall has: 2, 3, or a mix. */
  answerGaps: 2 | 3 | 'mix';
  /** How far gap centres wander up and down (units either side of the middle). */
  wander: number;
  /** What's new in this level (first-time tips). */
  features: readonly Feature[];
  /** The new thing, in a pupil's words. */
  newThing: string;
  /** A seasonal level only opens in these months of the NZ year (1 to 12). */
  months?: readonly number[];
  /** …and also from this NZ day (YYYY-MM-DD) until its months start (James, 26 Nov 2026: open Christmas Coast now). */
  opensEarly?: string;
  /** World 2 (Toon Studios): the number pupils see (11 to 20). `n` stays the world/art number (12 to 21; 11 is Christmas Coast). */
  label?: number;
  /** A boss flight (Expansion 2): opens once level `after` is finished; `name` is the boss. */
  boss?: { after: string; name: string; look: string };
  /** What a level's 'presents' are called and shown as (missing: presents). */
  pickup?: { one: string; many: string; emoji: string };
}

export const LEVELS: readonly LevelDef[] = [
  { n: 1, id: 'garden', name: 'Toon Garden', world: 'a sunny cartoon backyard with smiling flowers and a picket fence', seconds: 30, pace: 'slow', gap: 5.0, spacing: 2.6, checks: 1, answerWalls: 0, answerGaps: 2, wander: 1.2, features: [], newThing: 'Tap to flap. Each tap lifts you up.' },
  { n: 2, id: 'mesa', name: 'Mesa Mayhem', world: 'a zany desert canyon with cactus and tall red rock towers', seconds: 40, pace: 'slow', gap: 4.6, spacing: 2.4, checks: 2, answerWalls: 0, answerGaps: 2, wander: 2.0, features: [], newThing: 'The gaps go higher and lower.' },
  { n: 3, id: 'reef', name: 'Bubble Reef', world: 'a goofy undersea cartoon town with coral houses, jellyfish and bubbles', seconds: 45, pace: 'slow', gap: 4.4, spacing: 2.3, checks: 2, answerWalls: 1, answerGaps: 2, wander: 2.0, features: ['answer-gaps', 'underwater'], newThing: 'Underwater flaps are floaty. Fly through the right answer for a tailwind.' },
  { n: 4, id: 'kitchen', name: 'Cheese Kitchen', world: 'a giant kitchen seen by a mouse: table legs, cheese and mouse holes', seconds: 50, pace: 'medium', gap: 4.2, spacing: 2.2, checks: 2, answerWalls: 2, answerGaps: 2, wander: 2.2, features: ['answer-gaps', 'slide'], newThing: 'Some walls slide up and down. Watch them and time it.' },
  { n: 5, id: 'donut', name: 'Donut Town', world: 'a yellow-sky cartoon town with lamp posts and big chimneys', seconds: 55, pace: 'medium', gap: 4.0, spacing: 2.1, checks: 3, answerWalls: 2, answerGaps: 'mix', wander: 2.4, features: ['answer-gaps', 'mixed-gaps'], newThing: 'Some gaps are narrow and some are wide.' },
  { n: 6, id: 'manor', name: 'Spooky Manor', world: 'a silly-not-scary haunted house with wobbly ghosts', seconds: 60, pace: 'medium', gap: 3.9, spacing: 2.0, checks: 3, answerWalls: 2, answerGaps: 3, wander: 2.4, features: ['answer-gaps', 'ghosts'], newThing: 'Ghosts push you. The arrows show which way.' },
  { n: 7, id: 'peaks', name: 'Paper Peaks', world: 'a snowy mountain town made of paper cut-outs', seconds: 60, pace: 'medium-fast', gap: 3.8, spacing: 1.9, checks: 3, answerWalls: 3, answerGaps: 3, wander: 2.5, features: ['answer-gaps', 'gusts'], newThing: 'Snowy gusts come and go. Watch the snow blow.' },
  { n: 8, id: 'volcano', name: 'Volcano Island', world: 'a cartoon volcano island with glowing lava pools', seconds: 65, pace: 'medium-fast', gap: 3.7, spacing: 1.9, checks: 3, answerWalls: 3, answerGaps: 3, wander: 2.5, features: ['answer-gaps', 'steam'], newThing: 'Steam puffs push you up. Wait for the puff to pass.' },
  { n: 9, id: 'robot', name: 'Robot City', world: 'a neon cartoon city at night', seconds: 70, pace: 'fast', gap: 3.6, spacing: 1.8, checks: 4, answerWalls: 3, answerGaps: 3, wander: 2.6, features: ['answer-gaps', 'slide', 'ghosts', 'dark'], newThing: 'It is dark, but the gaps light up. Sliding walls and wind too.' },
  { n: 10, id: 'cosmic', name: 'Cosmic Storm', world: 'cartoon outer space with wobbly planets and comets', seconds: 80, pace: 'fast', gap: 3.5, spacing: 1.7, checks: 4, answerWalls: 4, answerGaps: 3, wander: 2.6, features: ['answer-gaps', 'slide', 'mixed-gaps', 'gusts', 'low-gravity'], newThing: 'Low gravity bubbles make you float. Everything else is here too!' },
];

/**
 * World 2, Toon Studios (James, 17 Dec 2026; docs/plans/toonflap-expansions/PLAN.md): levels 11 to 20 after Cosmic Storm,
 * each in a new cartoon style with one new flying thing. Saved under `world2` in a pupil's progress, so the first 10
 * levels' measures (Storm Rider, All Gold, the Rainbow Toon) stay about the first 10. `n` 12 to 21 (11 is Christmas Coast).
 */
export const LEVELS2: readonly LevelDef[] = [
  { n: 12, label: 11, id: 'reel', name: 'Old Reel', world: 'a 1930s black-and-white cartoon town with film scratches and bendy rubber-hose shapes', seconds: 55, pace: 'medium', gap: 4.3, spacing: 2.1, checks: 3, answerWalls: 2, answerGaps: 2, wander: 2.3, features: ['answer-gaps', 'springs'], newThing: 'Springs on the ground bounce you up high. Bump a spring, not the floor!' },
  { n: 13, label: 12, id: 'pages', name: 'Funny Pages', world: 'a Sunday newspaper comic strip with halftone dots, panel borders and speech bubbles', seconds: 60, pace: 'medium', gap: 4.2, spacing: 2.1, checks: 3, answerWalls: 2, answerGaps: 2, wander: 2.5, features: ['answer-gaps', 'portals'], newThing: 'Fly into a portal panel and pop out of another one, higher or lower.' },
  { n: 14, label: 13, id: 'candy', name: 'Candy Kingdom', world: 'a pastel candy land with gumdrop houses and bendy noodle shapes', seconds: 60, pace: 'medium', gap: 4.8, spacing: 2.1, checks: 3, answerWalls: 2, answerGaps: 3, wander: 2.2, features: ['answer-gaps', 'breathe'], newThing: 'Jelly walls breathe: the gap gets bigger and smaller. Go when it is big!' },
  { n: 15, label: 14, id: 'woods', name: 'Mystery Woods', world: 'a moody autumn pine forest at dusk with a wonky cabin and blinking eyes in the bushes', seconds: 60, pace: 'medium-fast', gap: 4.0, spacing: 2.0, checks: 3, answerWalls: 3, answerGaps: 3, wander: 2.3, features: ['answer-gaps', 'fog'], newThing: 'Fog hides the walls until they are close. Follow the fireflies to the next gap.' },
  { n: 16, label: 15, id: 'popart', name: 'Pop Art City', world: 'a comic-book city of halftone dots, colour misprints and POW bursts', seconds: 65, pace: 'medium-fast', gap: 4.3, spacing: 2.1, checks: 3, answerWalls: 3, answerGaps: 3, wander: 2.0, features: ['answer-gaps', 'flip'], newThing: 'Flip zones turn gravity upside down. In a flip zone each tap pushes you down!' },
  { n: 17, label: 16, id: 'rhyme', name: 'Rhyme Hills', world: 'curly storybook hills with striped trees and tall wobbly towers', seconds: 65, pace: 'medium-fast', gap: 4.0, spacing: 2.0, checks: 3, answerWalls: 3, answerGaps: 3, wander: 2.0, features: ['answer-gaps', 'spin'], newThing: 'Windmill walls spin. Their two gaps slide past each other. Pick one and go!' },
  { n: 18, label: 17, id: 'meadow', name: 'Cloud Meadow', world: 'a soft watercolour countryside with huge summer clouds and floating grassy islands', seconds: 70, pace: 'fast', gap: 3.9, spacing: 1.9, checks: 4, answerWalls: 3, answerGaps: 3, wander: 2.5, features: ['answer-gaps', 'updraft'], newThing: 'Warm air lifts you gently. Glide through without tapping!' },
  { n: 19, label: 18, id: 'pixel', name: 'Pixel Peaks', world: 'an 8-bit retro video game world of chunky pixel mountains and blocky clouds', seconds: 70, pace: 'fast', gap: 3.8, spacing: 1.9, checks: 4, answerWalls: 3, answerGaps: 3, wander: 2.4, features: ['answer-gaps', 'keys'], newThing: 'Grab a key to open the gate wall. Miss it and squeeze through the tiny gap.' },
  { n: 20, label: 19, id: 'bricks', name: 'Brick Town', world: 'a town built of shiny plastic toy bricks', seconds: 75, pace: 'fast', gap: 3.7, spacing: 1.8, checks: 4, answerWalls: 4, answerGaps: 3, wander: 2.5, features: ['answer-gaps', 'smash', 'slide'], newThing: 'Fly through the right answer and the whole wall bursts into bricks: a big tailwind!' },
  { n: 21, label: 20, id: 'showdown', name: 'Saturday Showdown', world: 'a bold flat action-cartoon city with a sunset sky in bands', seconds: 80, pace: 'fast', gap: 3.6, spacing: 1.8, checks: 4, answerWalls: 4, answerGaps: 3, wander: 2.5, features: ['answer-gaps', 'chase', 'springs', 'portals', 'flip', 'mixed-gaps'], newThing: 'A giant storm cloud chases you! Right answers blow it back. Everything from World 2 is here too.' },
];

/** The whole trail, in order: World 1's 10, then World 2's 10. A level's place in it is what pupils call its number. */
export const TRAIL: readonly LevelDef[] = [...LEVELS, ...LEVELS2];
/** The number pupils see for a level (World 2: 11 to 20). */
export const levelLabel = (def: LevelDef): number => def.label ?? def.n;
/** A trail level's place, 1 to 20 (0 if it isn't on the trail). */
export const trailPlace = (n: number): number => TRAIL.findIndex((l) => l.n === n) + 1;
export const isWorld2 = (def: LevelDef): boolean => def.label !== undefined;

/**
 * Seasonal levels (James, 25 Nov 2026): extra levels that open only at a time of year, outside the 10-level trail. They
 * don't open the next level, don't count towards "every level" (golds, the rainbow flyer, achievements) and are saved
 * under `seasonal` in a pupil's progress. Christmas Coast is a Kiwi summer Christmas, open in December and January.
 */
export const SEASONAL_LEVELS: readonly LevelDef[] = [
  { n: 11, id: 'xmas', name: 'Christmas Coast', world: 'a sunny Kiwi summer Christmas beach with red-flowering trees, candy canes and presents', seconds: 45, pace: 'slow', gap: 4.6, spacing: 2.4, checks: 2, answerWalls: 1, answerGaps: 2, wander: 1.8, features: ['answer-gaps', 'presents', 'ghosts'], newThing: 'Grab the presents: 3 presents make a revive potion! Grumpy Santa pushes you like the Spooky Manor ghosts. The arrows show which way.', months: [12, 1], opensEarly: '2026-11-26' },
  // Expansion 2 (James, 17 Dec 2026): Easter in April, Matariki in June and July.
  { n: 22, id: 'matariki', name: 'Matariki Sky', world: 'a clear winter night sky over the hills of Aotearoa, with the Matariki star cluster rising before dawn', seconds: 50, pace: 'slow', gap: 4.5, spacing: 2.3, checks: 2, answerWalls: 2, answerGaps: 2, wander: 1.8, features: ['answer-gaps', 'presents', 'dark'], newThing: 'Collect the glowing stars of Matariki: 3 stars make a revive potion! It is dark, but the gaps light up.', months: [6, 7], pickup: { one: 'star', many: 'stars', emoji: '⭐' } },
  { n: 23, id: 'easter', name: 'Easter Egg Sky', world: 'a bright spring sky with chocolate egg towers, pastel bunting and bouncy flower meadows', seconds: 50, pace: 'slow', gap: 4.5, spacing: 2.3, checks: 2, answerWalls: 2, answerGaps: 2, wander: 1.9, features: ['answer-gaps', 'presents', 'springs'], newThing: 'Find the hidden eggs: 3 eggs make a revive potion! Springs bounce you up high.', months: [4], pickup: { one: 'egg', many: 'eggs', emoji: '🥚' } },
];

/** Boss flights (Expansion 2): 3 right answer gaps beat the boss. Off the trail: they never open the next level. */
export const BOSS_LEVELS: readonly LevelDef[] = [
  { n: 24, id: 'boss-grumble', name: 'Grumble Cloud', world: 'a stormy cartoon sky over Donut Town', seconds: 55, pace: 'medium', gap: 4.3, spacing: 2.2, checks: 1, answerWalls: 5, answerGaps: 2, wander: 2.0, features: ['answer-gaps', 'ghosts', 'boss'], newThing: 'Grumble Cloud throws puffs that push you. Fly through 3 right answers to beat it!', boss: { after: 'donut', name: 'Grumble Cloud', look: 'a big grumpy grey rain cloud with bushy eyebrows' } },
  { n: 25, id: 'boss-crow', name: 'Robo Crow', world: 'a neon night sky high above Robot City', seconds: 60, pace: 'medium-fast', gap: 4.0, spacing: 2.0, checks: 1, answerWalls: 5, answerGaps: 3, wander: 2.2, features: ['answer-gaps', 'ghosts', 'slide', 'boss'], newThing: 'Robo Crow throws bolts that push you, and its walls slide. 3 right answers beat it!', boss: { after: 'cosmic', name: 'Robo Crow', look: 'a clanky robot crow with a jet pack and one big glowing eye' } },
  { n: 26, id: 'boss-ink', name: 'Ink Blob', world: 'a comic-book sky dripping with ink over Pop Art City', seconds: 60, pace: 'medium-fast', gap: 4.1, spacing: 2.0, checks: 1, answerWalls: 5, answerGaps: 3, wander: 2.2, features: ['answer-gaps', 'ghosts', 'fog', 'boss'], newThing: 'Ink Blob splats ink that pushes you, and hides walls in its fog. 3 right answers beat it!', boss: { after: 'popart', name: 'Ink Blob', look: 'a wobbly black ink blob with big googly eyes and a cheeky grin' } },
  { n: 27, id: 'boss-baron', name: 'Big Balloon Baron', world: 'a sunset sky full of hot-air balloons over Saturday Showdown city', seconds: 65, pace: 'fast', gap: 3.9, spacing: 1.9, checks: 1, answerWalls: 5, answerGaps: 3, wander: 2.3, features: ['answer-gaps', 'ghosts', 'springs', 'boss'], newThing: 'The Baron drops balloons that push you. Bounce on springs and fly through 3 right answers to win!', boss: { after: 'showdown', name: 'Big Balloon Baron', look: 'a round moustached baron in a giant patchwork hot-air balloon' } },
];

/** Every level: the trail's 20, then the seasonal ones, then the bosses. */
export const ALL_LEVELS: readonly LevelDef[] = [...LEVELS, ...LEVELS2, ...SEASONAL_LEVELS, ...BOSS_LEVELS];

export const isBoss = (def: LevelDef): boolean => !!def.boss;
/** What a level's pickups are called (presents unless it says). */
export const pickupOf = (def: LevelDef): { one: string; many: string; emoji: string } => def.pickup ?? { one: 'present', many: 'presents', emoji: '🎁' };
/** The months a seasonal level is open, in words ("December and January"). */
export const seasonWords = (def: LevelDef): string => {
  const names = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const m = (def.months ?? []).map((x) => names[x - 1]);
  return m.length > 1 ? `${m.slice(0, -1).join(', ')} and ${m[m.length - 1]}` : (m[0] ?? '');
};

export const isSeasonal = (def: LevelDef): boolean => !!def.months;

/** Is a level open at this time of year? `today` is the NZ day, YYYY-MM-DD. The trail's levels always are. */
export const inSeason = (def: LevelDef, today: string): boolean =>
  !def.months || def.months.includes(Number(today.slice(5, 7))) || (!!def.opensEarly && today >= def.opensEarly && today < `${def.opensEarly.slice(0, 4)}-12-01`);

/** Seasonal levels open on NZ day `today`. */
export const seasonalNow = (today: string): LevelDef[] => SEASONAL_LEVELS.filter((l) => inSeason(l, today));

export interface Gap {
  /** Middle of the opening (units from the ground) when the wall is still. */
  y: number;
  /** Opening height. */
  h: number;
}

export interface Wall {
  /** Index in the course. */
  i: number;
  /** Left edge. */
  x: number;
  gaps: Gap[];
  /** A sliding wall moves all its gaps together: `amp` units either way, once every `period` steps. */
  slide?: { amp: number; period: number; offset: number };
  /** Set on answer walls: which answer sign (0, 1, …) it belongs to. */
  answer?: number;
  /** Candy Kingdom's jelly walls: the opening shrinks by up to `amp` (a share of its height) and grows back, once every `period` steps. */
  breathe?: { amp: number; period: number; offset: number };
  /** Rhyme Hills' windmill walls: two openings slide past each other, `amp` units either way of the middle (they merge as they cross). */
  spin?: { amp: number; period: number; offset: number };
  /** Pixel Peaks' gate walls: only a tiny gap (`gaps`) until key `key` is grabbed, then this big one. */
  gate?: { key: number; open: Gap };
}

export type ZoneKind = 'ghost' | 'gust' | 'steam' | 'low-gravity' | 'flip' | 'updraft';
export interface Zone {
  kind: ZoneKind;
  x0: number;
  x1: number;
  /** Extra push up (+) or down (−), units/s². */
  push: number;
  /** Gravity is multiplied by this inside (1 = normal). */
  gravity: number;
  /** A timed zone is only on for `on` steps of every `period` (from `offset`). */
  timed?: { period: number; on: number; offset: number };
}

export interface Perch {
  /** Which check (0, 1, …). */
  i: number;
  x: number;
  y: number;
}

/** A present to grab (levels with 'presents'): looks and a count only, never time. */
export interface Present {
  i: number;
  x: number;
  y: number;
}

/** A spring on the ground (Old Reel): touching the ground here bounces the bird up instead of bumping. */
export interface Spring {
  x0: number;
  x1: number;
}

/** A portal panel (Funny Pages): flying into it at (x, y) pops the bird out at (x, toY), once. */
export interface Portal {
  i: number;
  x: number;
  y: number;
  toY: number;
}

/** A key (Pixel Peaks): grabbing it opens gate wall `wall`. */
export interface KeyPickup {
  i: number;
  x: number;
  y: number;
  wall: number;
}

export interface Sign {
  /** Which answer sign (0, 1, …), the same as its wall's `answer`. */
  i: number;
  /** Where it shows (`SIGN_SECONDS` before its wall). */
  x: number;
  wall: number;
}

export interface Course {
  def: LevelDef;
  speed: number;
  walls: Wall[];
  perches: Perch[];
  signs: Sign[];
  zones: Zone[];
  /** Presents to grab (empty on most levels). */
  presents: Present[];
  /** World 2 things (missing on most levels). */
  springs?: Spring[];
  portals?: Portal[];
  keys?: KeyPickup[];
  /** A right answer gap takes this many steps off (missing: TAILWIND_STEPS; Brick Town's smash walls give more). */
  tailwind?: number;
  /** The nest: crossing this x finishes the run. */
  nestX: number;
  /** Medal times for this level, seconds (medals.ts, written by the sim). */
  medals: LevelMedals;
  /** The run stops after this many steps (missing: MAX_RUN_STEPS). Sky Dash runs longer than a level. */
  maxSteps?: number;
}

export interface LevelMedals {
  /** With maths: no bumps and every bonus. */
  gold: number;
  silver: number;
  /** Maths off: no bonuses to win, so its own times. */
  goldPlain: number;
  silverPlain: number;
}

/** A small number stream with whole-number steps, so each course is the same everywhere. */
function stream(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 48271) % 2147483647;
    return s / 2147483647;
  };
}

/** Builds a level's course. `gentle` (Gentle wings) slows the world and widens the gaps a little. */
export function buildCourse(def: LevelDef, gentle = false): Course {
  const wings = WINGS[def.pace];
  const speed = wings.speed * (gentle ? 0.8 : 1);
  const step = wings.speed * def.spacing; // walls are the same distance apart with Gentle wings; there's just more time
  const gapH = def.gap * BIRD_SIZE * (gentle ? 1.15 : 1);
  const random = stream(1000 + def.n * 7919);
  const firstX = START_X + wings.speed * LEAD_IN_SECONDS;
  const count = Math.max(4, Math.floor((def.seconds * wings.speed - (firstX - START_X) - NEST_AFTER) / step) + 1);

  // Checks sit evenly through the course; each one is followed by the level's hardest stretch (wider swings).
  const checkAfter: number[] = [];
  for (let c = 0; c < def.checks; c++) checkAfter.push(Math.round(((c + 1) * count) / (def.checks + 1)) - 1);
  // Answer walls: spread out, never the first two walls, never right after a check (its sign must show in open sky).
  const answerAt: number[] = [];
  for (let a = 0; a < def.answerWalls; a++) {
    let w = Math.round(((a + 0.65) * count) / (def.answerWalls + 0.3));
    const clash = (k: number) => k < 2 || k >= count - 1 || checkAfter.some((c) => k - c >= 0 && k - c <= 2) || answerAt.some((o) => Math.abs(o - k) < 3);
    for (let tries = 0; clash(w) && tries < count; tries++) w = (w + 1) % count;
    if (!clash(w)) answerAt.push(w);
  }

  const mid = SKY / 2;
  const walls: Wall[] = [];
  let lastY = mid;
  let gates = 0;
  for (let i = 0; i < count; i++) {
    const x = firstX + i * step;
    const answer = answerAt.indexOf(i);
    if (answer >= 0) {
      const n = def.answerGaps === 'mix' ? (answer % 2 === 0 ? 2 : 3) : def.answerGaps;
      const h = Math.max(ANSWER_GAP_MIN[n], Math.min(gapH, n === 2 ? 3 : 2.4));
      const gaps: Gap[] = n === 2 ? [{ y: 3.3, h }, { y: 6.7, h }] : [{ y: 2.2, h }, { y: 5, h }, { y: 7.8, h }];
      walls.push({ i, x, gaps, answer });
      lastY = mid;
      continue;
    }
    // After a check, the next three walls swing wider (the hard stretch); the first wall is gentle.
    const hard = checkAfter.some((c) => i - c >= 1 && i - c <= 3);
    const reach = i === 0 ? 0.6 : def.wander * (hard ? 1 : 0.75);
    // Never jump further than a pupil can climb or drop between two walls.
    const maxJump = 2.2 + def.spacing * 0.6;
    let y = mid + (random() * 2 - 1) * reach;
    y = Math.max(lastY - maxJump, Math.min(lastY + maxJump, y));
    let h = gapH;
    if (def.features.includes('mixed-gaps')) h = gapH * (random() < 0.5 ? 0.92 : 1.15);
    const room = h / 2 + 0.8;
    y = Math.max(room, Math.min(SKY - room, y));
    const wall: Wall = { i, x, gaps: [{ y, h }] };
    if (def.features.includes('slide') && i > 1 && i % 3 === 1) {
      const amp = Math.min(1.1, SKY - room - y, y - room);
      if (amp > 0.3) wall.slide = { amp, period: Math.round((3 + random() * 1.5) * STEPS_PER_SECOND), offset: Math.floor(random() * 200) };
    }
    // World 2 (each only on its own levels, so the first 10 courses never change).
    if (def.features.includes('breathe') && i > 0 && i % 2 === 1) {
      wall.breathe = { amp: BREATHE_AMP, period: Math.round((2.4 + random()) * STEPS_PER_SECOND), offset: Math.floor(random() * 200) };
    }
    if (def.features.includes('spin') && i > 1 && i % 3 === 2) {
      const sh = h * SPIN_GAP / 2;
      const amp = Math.min(SPIN_AMP, y - sh - 0.5, SKY - y - sh - 0.5);
      if (amp > 0.6) {
        wall.gaps = [{ y, h: h * SPIN_GAP }];
        wall.spin = { amp, period: Math.round((3.2 + random()) * STEPS_PER_SECOND), offset: Math.floor(random() * 200) };
      }
    }
    if (def.features.includes('keys') && i > 1 && i % 4 === 2 && !checkAfter.includes(i - 1) && answerAt.indexOf(i - 1) < 0) {
      const tiny = BIRD_SIZE * KEY_TINY_GAP;
      const away = y > mid ? -KEY_TINY_AWAY : KEY_TINY_AWAY;
      const ty = Math.max(tiny / 2 + 0.8, Math.min(SKY - tiny / 2 - 0.8, y + away));
      wall.gaps = [{ y: ty, h: tiny }];
      wall.gate = { key: gates++, open: { y, h: h * 1.1 } };
    }
    walls.push(wall);
    lastY = y;
  }

  // The perches sit halfway between a wall and the next.
  // …at the height of the next opening (a little below, since the flap that sets off lifts the bird).
  const perches: Perch[] = checkAfter.map((after, i) => ({ i, x: walls[after].x + WALL_WIDTH + (step - WALL_WIDTH) / 2, y: walls[after + 1].gaps[0].y - RESPAWN_LOW }));
  const signs: Sign[] = answerAt
    .map((w, i) => ({ i, wall: w, x: walls[w].x - speed * 4 }))
    .sort((a, b) => a.i - b.i);

  const zones: Zone[] = [];
  const between = (i: number) => ({ x0: walls[i].x + WALL_WIDTH + 0.3, x1: walls[i + 1].x - 0.3 });
  const plainGaps = (i: number) => walls[i].answer === undefined && walls[i + 1].answer === undefined && !checkAfter.includes(i);
  for (let i = 1; i < count - 1; i++) {
    if (!plainGaps(i)) continue;
    const { x0, x1 } = between(i);
    if (def.features.includes('ghosts') && i % 3 === 0) zones.push({ kind: 'ghost', x0, x1, push: random() < 0.5 ? 5 : -5, gravity: 1 });
    if (def.features.includes('gusts') && i % 4 === 2) {
      zones.push({ kind: 'gust', x0, x1, push: random() < 0.5 ? 7 : -6, gravity: 1, timed: { period: 150, on: 70, offset: Math.floor(random() * 150) } });
    }
    if (def.features.includes('steam') && i % 3 === 1) zones.push({ kind: 'steam', x0, x1: Math.min(x1, x0 + 2), push: 14, gravity: 1, timed: { period: 130, on: 40, offset: Math.floor(random() * 130) } });
    if (def.features.includes('low-gravity') && i % 4 === 0) zones.push({ kind: 'low-gravity', x0: x0 + 0.5, x1: x1 - 2, push: 0, gravity: 0.55 }); // ends well before the next wall
  }

  // Presents float halfway between two plain walls, at the height between their openings, so a good line grabs them.
  const presents: Present[] = [];
  if (def.features.includes('presents')) {
    for (let i = 0; i < count - 1; i++) {
      if (!plainGaps(i)) continue;
      const { x0, x1 } = between(i);
      presents.push({ i: presents.length, x: (x0 + x1) / 2, y: (walls[i].gaps[0].y + walls[i + 1].gaps[0].y) / 2 });
    }
  }

  // World 2: springs, portals, flip zones, updrafts and keys, each only on its own levels.
  const springs: Spring[] = [];
  const portals: Portal[] = [];
  const keys: KeyPickup[] = [];
  const free = (i: number) => plainGaps(i) && !zones.some((z) => z.x1 > walls[i].x && z.x0 < walls[i + 1].x);
  for (let i = 0; i < count - 1; i++) {
    const { x0, x1 } = between(i);
    if (def.features.includes('springs') && i % 2 === 0 && plainGaps(i)) springs.push({ x0: x0 - 0.3, x1: x1 + 0.3 });
    const jump = walls[i + 1].gaps[0].y - walls[i].gaps[0].y;
    if (def.features.includes('portals') && i % 2 === 1 && plainGaps(i) && Math.abs(jump) >= PORTAL_MIN_JUMP && !walls[i].gate && !walls[i + 1].gate) {
      portals.push({ i: portals.length, x: (x0 + x1) / 2, y: walls[i].gaps[0].y, toY: walls[i + 1].gaps[0].y });
    }
    if (def.features.includes('updraft') && i % 3 === 0 && free(i)) zones.push({ kind: 'updraft', x0, x1, push: wings.gravity * UPDRAFT_SHARE, gravity: 1 });
    if (def.features.includes('flip') && i % 5 === 2 && i + 2 < count - 1 && free(i) && free(i + 1) && plainGaps(i + 2)) {
      zones.push({ kind: 'flip', x0, x1: between(i + 1).x1, gravity: -1, push: 0 });
    }
    const gate = walls[i + 1].gate;
    if (gate) keys.push({ i: gate.key, x: (x0 + x1) / 2, y: (walls[i].gaps[0].y + gate.open.y) / 2, wall: i + 1 });
  }

  return {
    def,
    speed,
    walls,
    perches,
    signs,
    zones,
    presents,
    ...(springs.length ? { springs } : {}),
    ...(portals.length ? { portals } : {}),
    ...(keys.length ? { keys } : {}),
    ...(def.features.includes('smash') ? { tailwind: SMASH_TAILWIND_STEPS } : {}),
    nestX: walls[count - 1].x + WALL_WIDTH + NEST_AFTER,
    medals: MEDALS[def.id] ?? { gold: def.seconds, silver: def.seconds + 10, goldPlain: def.seconds, silverPlain: def.seconds + 10 },
  };
}

export const levelById = (id: string): LevelDef | undefined => ALL_LEVELS.find((l) => l.id === id);
export const levelByN = (n: number): LevelDef | undefined => ALL_LEVELS.find((l) => l.n === n);
