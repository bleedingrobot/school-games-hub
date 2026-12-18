/**
 * Harvest Hollow's tuning numbers (docs/HOLLOW-PLAN.md section 3). Every number the farm uses is here, read by the rules
 * (engine.ts), the server, the screens and How to play. Crop names and 3D models come from Harvest Hollow by Krasimir
 * Kralev (MIT); the numbers are our own, made for school-length sessions.
 */

export interface CropKind {
  id: string;
  name: string;
  /** Level that unlocks it. */
  level: number;
  /** Seconds from seed to ripe at full speed (rain). */
  grow: number;
  /** Seeds cost this many coins for one plot. */
  seed: number;
  /** One plot gives this many. */
  yield: number;
  /** Each one sells for this many coins at the market stand. */
  sell: number;
  /** XP for each one harvested. */
  xp: number;
  /** Colour for chips and stand-in pictures. */
  hue: string;
}

/** The crops, in unlock order. Model file names match the ids (src/games/hollow/models/crops/<id>.glb). */
export const CROPS: readonly CropKind[] = [
  { id: 'wheat', name: 'Wheat', level: 1, grow: 30, seed: 1, yield: 2, sell: 2, xp: 1, hue: '#e8b84a' },
  { id: 'carrot', name: 'Carrot', level: 1, grow: 60, seed: 2, yield: 2, sell: 4, xp: 1, hue: '#f08a2c' },
  { id: 'corn', name: 'Corn', level: 2, grow: 120, seed: 5, yield: 3, sell: 6, xp: 2, hue: '#f2d04b' },
  { id: 'tomato', name: 'Tomato', level: 3, grow: 180, seed: 8, yield: 3, sell: 9, xp: 3, hue: '#e8463a' },
  { id: 'strawberry', name: 'Strawberry', level: 4, grow: 300, seed: 14, yield: 3, sell: 15, xp: 4, hue: '#e83a55' },
  { id: 'potato', name: 'Potato', level: 6, grow: 360, seed: 18, yield: 3, sell: 18, xp: 5, hue: '#c9a06a' },
  { id: 'sunflower', name: 'Sunflower', level: 7, grow: 480, seed: 24, yield: 2, sell: 34, xp: 7, hue: '#ffd21f' },
  { id: 'pumpkin', name: 'Pumpkin', level: 8, grow: 600, seed: 30, yield: 2, sell: 44, xp: 9, hue: '#f2852a' },
  { id: 'blueberry', name: 'Blueberry', level: 10, grow: 720, seed: 36, yield: 3, sell: 35, xp: 8, hue: '#4d5bd6' },
  { id: 'cabbage', name: 'Cabbage', level: 12, grow: 900, seed: 45, yield: 2, sell: 64, xp: 12, hue: '#b7e36e' },
  { id: 'watermelon', name: 'Watermelon', level: 14, grow: 1200, seed: 60, yield: 2, sell: 86, xp: 16, hue: '#5fb35a' },
  { id: 'rose', name: 'Roses', level: 16, grow: 1500, seed: 75, yield: 2, sell: 110, xp: 20, hue: '#d6284b' },
];

export interface Product {
  id: string;
  name: string;
  emoji: string;
  sell: number;
  xp: number;
}

/** Things made from crops by animals and workshops. */
export const PRODUCTS: readonly Product[] = [
  { id: 'egg', name: 'Egg', emoji: '🥚', sell: 6, xp: 2 },
  { id: 'milk', name: 'Milk', emoji: '🥛', sell: 20, xp: 4 },
  { id: 'bread', name: 'Bread', emoji: '🍞', sell: 12, xp: 3 },
  { id: 'cake', name: 'Cake', emoji: '🎂', sell: 80, xp: 12 },
  { id: 'cheese', name: 'Cheese', emoji: '🧀', sell: 70, xp: 10 },
  { id: 'jam', name: 'Strawberry jam', emoji: '🍓', sell: 70, xp: 10 },
  { id: 'pie', name: 'Pumpkin pie', emoji: '🥧', sell: 160, xp: 20 },
  { id: 'soup', name: 'Veggie soup', emoji: '🍲', sell: 120, xp: 16 },
];

export interface Recipe {
  id: string;
  /** What comes out (one). */
  makes: string;
  /** What goes in. */
  needs: Readonly<Record<string, number>>;
  /** Seconds at full speed. */
  time: number;
  level: number;
}

export interface BuildingKind {
  id: string;
  name: string;
  emoji: string;
  level: number;
  cost: number;
  /** Jobs it can do at once (hens in the coop, ovens in the bakery). */
  slots: number;
  recipes: readonly Recipe[];
  /** One short line for the shop. */
  blurb: string;
}

/** Animals and workshops, in unlock order. Model files: src/games/hollow/models/buildings/<id>.glb. */
export const BUILDINGS: readonly BuildingKind[] = [
  {
    id: 'coop', name: 'Chicken coop', emoji: '🐔', level: 3, cost: 60, slots: 3, blurb: 'Three hens. Feed them wheat for eggs.',
    recipes: [{ id: 'egg', makes: 'egg', needs: { wheat: 1 }, time: 90, level: 3 }],
  },
  {
    id: 'bakery', name: 'Bakery', emoji: '🍞', level: 5, cost: 250, slots: 2, blurb: 'Bakes bread, cakes and pies.',
    recipes: [
      { id: 'bread', makes: 'bread', needs: { wheat: 3 }, time: 60, level: 5 },
      { id: 'cake', makes: 'cake', needs: { wheat: 2, egg: 2, milk: 1 }, time: 300, level: 9 },
      { id: 'pie', makes: 'pie', needs: { pumpkin: 1, wheat: 2, egg: 1 }, time: 360, level: 11 },
    ],
  },
  {
    id: 'cowshed', name: 'Cow shed', emoji: '🐄', level: 6, cost: 400, slots: 2, blurb: 'Two cows. Feed them corn for milk.',
    recipes: [{ id: 'milk', makes: 'milk', needs: { corn: 2 }, time: 180, level: 6 }],
  },
  {
    id: 'kitchen', name: 'Farm kitchen', emoji: '🍲', level: 9, cost: 900, slots: 2, blurb: 'Jam, cheese and soup.',
    recipes: [
      { id: 'cheese', makes: 'cheese', needs: { milk: 2 }, time: 240, level: 9 },
      { id: 'jam', makes: 'jam', needs: { strawberry: 3 }, time: 240, level: 10 },
      { id: 'soup', makes: 'soup', needs: { carrot: 2, potato: 2, tomato: 2 }, time: 300, level: 13 },
    ],
  },
];

/** Plots to start with, the most a farm can have, and what each new plot costs (each one more than the last). */
export const START_PLOTS = 6;
export const MAX_PLOTS = 24;
export const plotCost = (owned: number): number => Math.round(20 * Math.pow(1.45, owned - START_PLOTS) / 5) * 5;

/** XP to go from level L to L+1. */
export const levelXp = (level: number): number => Math.round(12 * Math.pow(level, 1.55));
export const MAX_LEVEL = 20;

/** Rain: seconds of full-speed growing per right answer, and the most that can be stored. */
export const RAIN_PER_RIGHT = 60; // was 20; James, 18 Dec 2026 NZ: "reduce the amount of maths"
export const RAIN_MAX = 1200; // was 300; James, 18 Dec 2026 NZ: "queue 20 min of rain"
/** With no rain (and while the game is closed) everything grows at this part of full speed ... */
export const SLOW_SPEED = 0.25; // was 0.1 (18 Dec 2026)
/** ... for at most this many seconds after the rain stopped (a weekend counts as one night). */
export const SLOW_CAP = 8 * 3600;
/** A right answer's coin tip: this plus the level. */
export const TIP_BASE = 2;

/** Orders board: how many orders show at once, and how long a skipped order's slot waits. */
export const ORDER_SLOTS = 3;
export const SKIP_WAIT = 60;
/** Orders a pupil can fill each NZ day before the board says come back tomorrow (James, 18 Dec 2026 NZ). */
export const ORDERS_PER_DAY = 8;
/** An order pays this many times the market price of what it asks for, plus a little. */
export const ORDER_BONUS = 1.6;

/** The townsfolk who send orders (painted portraits: src/games/hollow/art/npc-<id>.webp from Harvest Hollow, MIT). */
export const TOWNSFOLK: readonly { id: string; name: string }[] = [
  { id: 'hazel', name: 'Grandma Hazel' },
  { id: 'mabel', name: 'Mabel' },
  { id: 'ollie', name: 'Ollie' },
  { id: 'juniper', name: 'Juniper' },
  { id: 'fern', name: 'Dr. Fern' },
  { id: 'rosie', name: 'Rosie Bell' },
  { id: 'tom', name: 'Old Tom' },
];

/** Right answers a day that count (after this the farm still grows, and answers aren't asked). */
export const RIGHT_PER_DAY = 100;
/** An answer faster than this (from when the server sent the question) is marked but brings no rain or coins. */
export const TOO_QUICK_MS = 800;
/** Questions the server makes at a time. */
export const QUESTION_BATCH = 20;

/** Hub points (inside the shared 40-a-day cap). */
export const POINTS = {
  rightPerPoint: 5,
  answerPointsPerDay: 10,
  levelUp: 2,
};

/** Actions a request may carry (more are refused). */
export const MAX_ACTIONS = 120;

export const itemName = (id: string): string => CROPS.find((c) => c.id === id)?.name ?? PRODUCTS.find((p) => p.id === id)?.name ?? id;
export const itemSell = (id: string): number => CROPS.find((c) => c.id === id)?.sell ?? PRODUCTS.find((p) => p.id === id)?.sell ?? 0;
export const itemXp = (id: string): number => CROPS.find((c) => c.id === id)?.xp ?? PRODUCTS.find((p) => p.id === id)?.xp ?? 0;
export const ITEM_IDS: readonly string[] = [...CROPS.map((c) => c.id), ...PRODUCTS.map((p) => p.id)];
