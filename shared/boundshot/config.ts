/**
 * Boundshot's numbers (docs/BOUNDSHOT-PLAN.md): tanks, shots, places, the Boom Road's 24 battles, unlocks. From Joshua Garrison's
 * Boundshot (MIT); lengths are its pixels (a 1400 by 720 field) and its speeds are pixels a frame, 60 frames a second.
 */
export const FIELD_W = 1400;
export const FIELD_H = 720;
/** The ground is a height every COL pixels, joined by straight lines. */
export const COL = 8;
export const COLS = FIELD_W / COL + 1;
/** The ground never goes lower than this: bedrock. */
export const FLOOR_Y = 690;

export const GRAVITY = 0.245;
export const WIND_SCALE = 0.014;
export const WIND_MAX = 10;
export const WIND_MAX_DRIFT = 7;
export const MAX_POWER = 22;
export const MAX_HORIZ = 15;
export const HORIZ_KEEP = 0.25;
export const TANK_FOOT = 12;
export const BODY = 22;
export const MUZZLE = 24;
export const BLAST_PAD = 28;
export const SELF_SHARE = 0.35;
/** The steepest step between two columns: steeper dirt crumbles, so no tank is ever stuck in a hole. */
export const STEEPEST = 30;
/** Seat 0 stays left of this and seat 1 right of its mirror. */
export const MIDDLE = 620;

/** Aiming time, and what is left for the other player once one is ready. */
export const AIM_MS = 25_000;
export const HURRY_MS = 8000;
/** After the last boom, before the next volley; and after a knock-out. */
export const SETTLE_MS = 1300;
export const KO_MS = 2600;
/** Volleys between question breaks. */
export const VOLLEYS_A_BREAK = 3;
/** Blasts grow from here on, so a battle never drags; and the last volley. */
export const BIGGER_FROM = 7;
export const LAST_VOLLEY = 14;

/** Power (⚡) comes only from right answers. */
export const MAX_CHARGE = 5;
export const COST = [0, 1, 3] as const;
export const PATCH_COST = 1;
export const PATCH_HP = 150;

export type ShotKind = 'ball' | 'burst' | 'fan' | 'skip' | 'mound';
export interface Shot {
  name: string;
  kind: ShotKind;
  damage: number;
  blast: number;
  /** burst and fan: how many; frames between them, or degrees either side. */
  many?: number;
  gap?: number;
  spread?: number;
  /** skip: how much of its speed the first bounce keeps. */
  keep?: number;
  /** mound: the heap it leaves. */
  heap?: number;
}
export interface Tank {
  id: string;
  name: string;
  about: string;
  colour: string;
  accent: string;
  hp: number;
  /** How far it can roll before each shot, px on the flat. */
  roll: number;
  /** Free, Trick (1 ⚡), Haymaker (3 ⚡). */
  shots: readonly [Shot, Shot, Shot];
  /** Battles to win on the Boom Road before it can be picked. */
  after: number;
}

export const TANKS: readonly Tank[] = [
  { id: 'bulwark', name: 'Bulwark', about: 'Big and tough. One solid ball.', colour: '#4da3ff', accent: '#1e5a9e', hp: 900, roll: 120, after: 0, shots: [
    { name: 'Iron Slug', kind: 'ball', damage: 290, blast: 52 }, { name: 'Spike Bolt', kind: 'ball', damage: 410, blast: 50 }, { name: 'Big Bash', kind: 'ball', damage: 600, blast: 82 }] },
  { id: 'zipper', name: 'Zipper', about: 'Rolls the furthest. Two little pops.', colour: '#46d982', accent: '#1a8a4a', hp: 700, roll: 230, after: 0, shots: [
    { name: 'Twin Pop', kind: 'burst', damage: 185, blast: 44, many: 2, gap: 8 }, { name: 'Triple Pop', kind: 'burst', damage: 180, blast: 44, many: 3, gap: 9 }, { name: 'Cascade', kind: 'burst', damage: 185, blast: 52, many: 5, gap: 9 }] },
  { id: 'ricochet', name: 'Ricochet', about: 'Its ball skips once, then booms.', colour: '#ffb020', accent: '#a86a00', hp: 780, roll: 165, after: 2, shots: [
    { name: 'Skip Shot', kind: 'skip', damage: 370, blast: 60, keep: 0.5 }, { name: 'Flat Skip', kind: 'skip', damage: 500, blast: 64, keep: 0.42 }, { name: 'Skip Storm', kind: 'skip', damage: 700, blast: 90, keep: 0.5 }] },
  { id: 'crater', name: 'Crater', about: 'Slow, with the biggest holes.', colour: '#ff6b6b', accent: '#a82828', hp: 820, roll: 95, after: 4, shots: [
    { name: 'Dirt Digger', kind: 'ball', damage: 290, blast: 72 }, { name: 'Pit Drill', kind: 'ball', damage: 400, blast: 76 }, { name: 'Mega Dig', kind: 'ball', damage: 560, blast: 110 }] },
  { id: 'strider', name: 'Strider', about: 'Walks on legs and builds walls of dirt.', colour: '#b48cff', accent: '#5b3aa8', hp: 790, roll: 175, after: 8, shots: [
    { name: 'Clod Lob', kind: 'mound', damage: 330, blast: 54, heap: 40 }, { name: 'Rampart', kind: 'mound', damage: 440, blast: 58, heap: 62 }, { name: 'Landslide', kind: 'mound', damage: 610, blast: 82, heap: 74 }] },
  { id: 'wisp', name: 'Wisp', about: 'Floats, and fires a fan of sparks.', colour: '#3fd6d0', accent: '#17807c', hp: 720, roll: 205, after: 12, shots: [
    { name: 'Fan Shot', kind: 'fan', damage: 130, blast: 34, many: 3, spread: 4 }, { name: 'Needle Fan', kind: 'fan', damage: 128, blast: 34, many: 5, spread: 6 }, { name: 'Scatter Bloom', kind: 'fan', damage: 162, blast: 42, many: 7, spread: 7 }] },
];

/** Paint for the tank, by stars won on the Boom Road (24 battles of 3). `null`: the tank's own colours. */
export const PAINTS: readonly { name: string; colour: string | null; accent: string; stars: number }[] = [
  { name: 'Own colours', colour: null, accent: '', stars: 0 },
  { name: 'Pāua', colour: '#2fa7b8', accent: '#5b3f9e', stars: 3 },
  { name: 'Bumblebee', colour: '#ffd23f', accent: '#2b2b33', stars: 8 },
  { name: 'Raspberry', colour: '#e8437f', accent: '#7d1746', stars: 15 },
  { name: 'Fern', colour: '#5f9e3a', accent: '#24511c', stars: 24 },
  { name: 'Midnight', colour: '#3b3f77', accent: '#f0c94a', stars: 35 },
  { name: 'Snow', colour: '#eef4fb', accent: '#7fa6c9', stars: 48 },
  { name: 'Gold', colour: '#f5b82e', accent: '#a35a00', stars: 62 },
];

export interface Place {
  id: string;
  name: string;
  sky: readonly [string, string, string];
  far: readonly [string, string];
  dirt: readonly [string, string, string];
  grass: string;
  tuft: string;
  /** Wind is nudged this way; gravity is this share of the usual. */
  windBias: number;
  gravity: number;
}
export const PLACES: readonly Place[] = [
  { id: 'meadows', name: 'Rolling Meadows', sky: ['#5bbcff', '#a8dffc', '#e6f7ff'], far: ['#a5d8a0', '#7cc37a'], dirt: ['#8f5c2e', '#6d4322', '#432a17'], grass: '#4caf50', tuft: '#2f8f3a', windBias: 0, gravity: 1 },
  { id: 'canyon', name: 'Mirage Canyon', sky: ['#ff9d5c', '#ffcf94', '#fff0d8'], far: ['#e8a878', '#d08a5c'], dirt: ['#c27a4a', '#99552f', '#5d3220'], grass: '#e0a050', tuft: '#a86a2e', windBias: 0, gravity: 1 },
  { id: 'flatlands', name: 'Dust Flatlands', sky: ['#66c4f0', '#b9e8f7', '#fdf6d8'], far: ['#dccf8a', '#c6b565'], dirt: ['#b09a50', '#85703a', '#544523'], grass: '#cddc39', tuft: '#93a01e', windBias: 0, gravity: 1 },
  { id: 'spires', name: 'Twin Spires', sky: ['#6b8cff', '#b5c8ff', '#f0ecff'], far: ['#a9b4e6', '#8794d4'], dirt: ['#7a6a86', '#574a66', '#332b40'], grass: '#8bc34a', tuft: '#5c8f28', windBias: 0, gravity: 1 },
  { id: 'windrift', name: 'Windrift Mesa', sky: ['#26a8c9', '#8bdde6', '#fff1cf'], far: ['#f0bd86', '#df9a63'], dirt: ['#d6793f', '#a5522b', '#602d1c'], grass: '#ffb74d', tuft: '#d0782a', windBias: 2, gravity: 1 },
  { id: 'moon', name: 'Moon Base', sky: ['#0b1033', '#1f2a63', '#4a4f96'], far: ['#4c5288', '#3a3f70'], dirt: ['#a9adc4', '#7c809c', '#494c66'], grass: '#dfe3f5', tuft: '#a9b0d6', windBias: 0, gravity: 0.6 },
];

export interface Battle {
  rival: string;
  tank: number;
  place: number;
  /** 0 (misses a lot) to 1 (nearly always hits). */
  skill: number;
  /** The rival's health, as a share of its tank's. */
  hp: number;
  boss?: true;
  /** The third star: win by this volley. */
  by: number;
}
const road = (place: number, rows: readonly (readonly [string, number, number, number, number])[]): Battle[] =>
  rows.map(([rival, tank, skill, hp, by], i) => ({ rival, tank, place, skill, hp, by, ...(i === 3 ? { boss: true as const } : {}) }));
/** The Boom Road: six places, four battles each, the fourth a big boss. */
export const BATTLES: readonly Battle[] = [
  ...road(0, [['Pip', 0, 0.02, 0.75, 5], ['Dot', 1, 0.05, 0.75, 5], ['Mossy', 0, 0.09, 0.75, 5], ['Big Bertie', 0, 0.13, 0.9, 6]]),
  ...road(1, [['Sandy', 2, 0.15, 0.75, 5], ['Rocky', 3, 0.18, 0.75, 5], ['Skip', 2, 0.2, 0.8, 5], ['Old Rumble', 3, 0.22, 1, 6]]),
  ...road(2, [['Dusty', 1, 0.24, 0.85, 5], ['Buzz', 0, 0.26, 0.8, 5], ['Zoomer', 1, 0.28, 0.9, 5], ['Queen Zip', 1, 0.3, 1.1, 6]]),
  ...road(3, [['Boots', 4, 0.31, 0.85, 5], ['Twiggy', 4, 0.33, 0.85, 5], ['Bouncer', 2, 0.34, 0.85, 5], ['Long Legs', 4, 0.36, 1.05, 6]]),
  ...road(4, [['Gus', 5, 0.36, 0.85, 5], ['Breezy', 5, 0.38, 0.85, 5], ['Digby', 3, 0.4, 0.85, 5], ['The Gale', 5, 0.41, 1.05, 6]]),
  ...road(5, [['Luna', 5, 0.41, 0.9, 5], ['Orbit', 2, 0.42, 0.9, 5], ['Comet', 1, 0.44, 0.95, 5], ['Captain Boom', 3, 0.46, 1.1, 7]]),
];
export const OPEN_FIRST = 3;
export const NEW_A_DAY = 1;

/** Each loss in a row to one rival makes it easier: this much less aim and health, up to EASE_MOST times. */
export const EASE = 0.1;
export const EASE_MOST = 5;

/** Hill King: rivals one after another; each knock-out gives back this share of your health. */
export const HILL_HEAL = 0.3;
export const HILL_NAMES = ['Pip', 'Dot', 'Mossy', 'Sandy', 'Rocky', 'Skip', 'Dusty', 'Buzz', 'Zoomer', 'Boots', 'Twiggy', 'Bouncer', 'Gus', 'Breezy', 'Digby', 'Luna', 'Orbit', 'Comet'] as const;
/** Battles to win before Hill King opens. */
export const HILL_AFTER = 3;
/** How well the computer plays for a friend who has dropped out. */
export const STAND_IN = 0.5;
