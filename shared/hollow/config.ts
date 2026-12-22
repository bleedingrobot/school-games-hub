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
  // Levels 21 to 40 (James, 22 Dec 2026 NZ: make the game longer).
  { id: 'lavender', name: 'Lavender', level: 21, grow: 1500, seed: 85, yield: 3, sell: 82, xp: 15, hue: '#9a78d8' },
  { id: 'pineapple', name: 'Pineapple', level: 23, grow: 1800, seed: 95, yield: 2, sell: 145, xp: 26, hue: '#f0b62c' },
  { id: 'grape', name: 'Grapes', level: 25, grow: 1800, seed: 105, yield: 3, sell: 104, xp: 19, hue: '#7a3fb0' },
  { id: 'kumara', name: 'Kūmara', level: 27, grow: 2100, seed: 120, yield: 3, sell: 120, xp: 22, hue: '#b0415f' },
  { id: 'kiwifruit', name: 'Kiwifruit', level: 29, grow: 2100, seed: 130, yield: 3, sell: 130, xp: 24, hue: '#8aa83a' },
  { id: 'cocoa', name: 'Cocoa beans', level: 32, grow: 2400, seed: 150, yield: 3, sell: 150, xp: 27, hue: '#8a4a26' },
  { id: 'vanilla', name: 'Vanilla', level: 35, grow: 2700, seed: 175, yield: 2, sell: 250, xp: 46, hue: '#f3e3a4' },
  { id: 'starfruit', name: 'Star fruit', level: 38, grow: 3000, seed: 200, yield: 3, sell: 190, xp: 35, hue: '#ffe14a' },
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
  { id: 'honey', name: 'Honey', emoji: '🍯', sell: 110, xp: 16 },
  { id: 'wool', name: 'Wool', emoji: '🐑', sell: 160, xp: 22 },
  { id: 'scarf', name: 'Woolly scarf', emoji: '🧣', sell: 420, xp: 48 },
  { id: 'cushion', name: 'Lavender cushion', emoji: '💜', sell: 520, xp: 58 },
  { id: 'truffle', name: 'Truffle', emoji: '🍄', sell: 300, xp: 36 },
  { id: 'toffee', name: 'Honey toffee', emoji: '🍬', sell: 330, xp: 40 },
  { id: 'pavlova', name: 'Pavlova', emoji: '🍰', sell: 620, xp: 70 },
  { id: 'chocolate', name: 'Chocolate', emoji: '🍫', sell: 560, xp: 64 },
  { id: 'icecream', name: 'Vanilla ice cream', emoji: '🍨', sell: 680, xp: 78 },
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
  {
    id: 'hives', name: 'Beehives', emoji: '🐝', level: 22, cost: 4000, slots: 3, blurb: 'Three hives. Bees turn flowers into honey.',
    recipes: [{ id: 'honey', makes: 'honey', needs: { sunflower: 1, lavender: 1 }, time: 300, level: 22 }],
  },
  {
    id: 'sheepfold', name: 'Sheep pen', emoji: '🐑', level: 24, cost: 5500, slots: 3, blurb: 'Three sheep. Feed them cabbage for wool.',
    recipes: [{ id: 'wool', makes: 'wool', needs: { cabbage: 2 }, time: 420, level: 24 }],
  },
  {
    id: 'loom', name: 'Weaving shed', emoji: '🧣', level: 26, cost: 7500, slots: 2, blurb: 'Weaves wool into scarves and cushions.',
    recipes: [
      { id: 'scarf', makes: 'scarf', needs: { wool: 2 }, time: 420, level: 26 },
      { id: 'cushion', makes: 'cushion', needs: { wool: 2, lavender: 2 }, time: 480, level: 28 },
    ],
  },
  {
    id: 'pigsty', name: 'Pig pen', emoji: '🐷', level: 28, cost: 9000, slots: 2, blurb: 'Two pigs. Feed them and they sniff out truffles.',
    recipes: [{ id: 'truffle', makes: 'truffle', needs: { potato: 2, corn: 2 }, time: 480, level: 28 }],
  },
  {
    id: 'sweetshop', name: 'Sweet shop', emoji: '🍬', level: 30, cost: 12000, slots: 3, blurb: 'Toffee, pavlova, chocolate and ice cream.',
    recipes: [
      { id: 'toffee', makes: 'toffee', needs: { honey: 2 }, time: 360, level: 30 },
      { id: 'pavlova', makes: 'pavlova', needs: { egg: 3, kiwifruit: 2, milk: 1 }, time: 480, level: 31 },
      { id: 'chocolate', makes: 'chocolate', needs: { cocoa: 3, milk: 1 }, time: 480, level: 33 },
      { id: 'icecream', makes: 'icecream', needs: { vanilla: 1, milk: 2, strawberry: 2 }, time: 540, level: 36 },
    ],
  },
];

/**
 * Fix the Valley: run-down places round the farm, rebuilt with coins and deliveries from the barn (docs/HOLLOW-PLAN.md
 * section 7). Things are handed over a bit at a time. Each finished place helps the farm for good (`perk`, read by
 * engine.ts `perks`).
 */
export interface PlaceKind {
  id: string;
  name: string;
  emoji: string;
  /** Farm level that opens it. */
  level: number;
  /** What it was like before, in one line. */
  before: string;
  needs: Readonly<Record<string, number>>;
  /** XP when it is finished. */
  xp: number;
  /** What it does for the farm once finished. */
  perk: string;
}

export const PLACES: readonly PlaceKind[] = [
  { id: 'bridge', name: 'Old bridge', emoji: '🌉', level: 6, before: 'The bridge has fallen in, so traders can’t reach the farm.', needs: { coins: 400, wheat: 60, corn: 40, egg: 12 }, xp: 120, perk: 'The market pays a tenth more for everything.' },
  { id: 'pond', name: 'Duck pond', emoji: '🦆', level: 9, before: 'The pond is full of weeds and the ducks have gone.', needs: { coins: 1200, carrot: 80, sunflower: 24, bread: 24 }, xp: 260, perk: 'You can store 25 minutes of rain.' },
  { id: 'windmill', name: 'Windmill', emoji: '🌬️', level: 13, before: 'The sails are broken and the mill has stopped.', needs: { coins: 3000, wheat: 150, corn: 90, milk: 24, cheese: 10 }, xp: 500, perk: 'Animals and workshops go a quarter faster.' },
  { id: 'orchard', name: 'Old orchard', emoji: '🍎', level: 17, before: 'The fruit trees are lost under brambles.', needs: { coins: 6000, blueberry: 90, watermelon: 40, jam: 16, soup: 12 }, xp: 900, perk: 'Seeds cost half as much.' },
  { id: 'greenhouse', name: 'Glasshouse', emoji: '🪴', level: 21, before: 'Every pane of glass is smashed.', needs: { coins: 12000, rose: 80, lavender: 90, tomato: 120, pie: 16 }, xp: 2200, perk: 'With no rain, everything grows a little faster.' },
  { id: 'school', name: 'Village school', emoji: '🏫', level: 25, before: 'The school roof leaks and the bell is missing.', needs: { coins: 20000, pineapple: 80, honey: 30, wool: 24, cake: 24 }, xp: 4000, perk: 'Right answers give twice the coins.' },
  { id: 'hall', name: 'Market hall', emoji: '🏛️', level: 30, before: 'The market hall has been empty for years.', needs: { coins: 60000, grape: 150, kumara: 130, truffle: 24, scarf: 18 }, xp: 7000, perk: 'Orders pay a fifth more coins.' },
  { id: 'clock', name: 'Clock tower', emoji: '🕰️', level: 35, before: 'The clock stopped long ago.', needs: { coins: 150000, kiwifruit: 150, cocoa: 120, vanilla: 60, toffee: 24, cushion: 18 }, xp: 11000, perk: 'You can fill 10 orders a day.' },
];

/** Plots to start with, the most a farm can have, and what each new plot costs (each one more than the last). */
export const START_PLOTS = 6;
export const MAX_PLOTS = 24;
export const plotCost = (owned: number): number => Math.round(20 * Math.pow(1.45, owned - START_PLOTS) / 5) * 5;

/** XP to go from level L to L+1. */
export const levelXp = (level: number): number =>
  level < BIG_FARM ? Math.round(12 * Math.pow(level, 1.55)) : 1300 + (level - BIG_FARM) * 400;
export const MAX_LEVEL = 40;
/** From this level, going up needs filled orders too (`levelOrders`), so harvesting alone can't race to the end. */
export const BIG_FARM = 20;
export const levelOrders = (level: number): number => (level < BIG_FARM ? 0 : level < 30 ? 8 : 10);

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

/** Friends: a person's hearts come at this many of their orders filled (docs/HOLLOW-PLAN.md section 7). */
export const HEARTS_AT: readonly number[] = [2, 5, 9, 14, 20];
/** Each new heart brings a gift of this many coins, times the heart (1 to 5) and the farm level. */
export const HEART_GIFT = 40;
/** A best friend (every heart) pays this much more for orders. */
export const BEST_FRIEND_PAY = 1.25;

/** Golden crops: the chance that harvesting a plot finds one (slower crops find them more often). */
export const goldenChance = (c: CropKind): number => Math.min(1 / 25, 1 / 150 + c.grow / 45_000);
/** Finding one also pays this many times the crop's price. */
export const GOLDEN_PAY = 20;
/** Stars on a golden book page: found, then more of the same. */
export const GOLDEN_STARS: readonly number[] = [1, 3, 8];

/** The weekly Harvest Fair: opens at this level, with this many stalls a week (the last one asks for something made). */
export const FAIR_LEVEL = 8;
export const FAIR_STALLS = 3;
/** What a stall's yellow, red and blue ribbons ask for. */
export const fairGoals = (product: boolean, level: number): number[] => {
  const base = product ? 3 + Math.floor(level / 10) : 10 + Math.floor(level / 2);
  return [base, base * 2, base * 4];
};
/** Each ribbon pays this many times the market price of what it asked for, and this share of its XP. */
export const FAIR_PAY = 1.5;
export const FAIR_XP = 0.5;
export const RIBBONS = ['yellow', 'red', 'blue'] as const;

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
  place: 5,
  blueRibbon: 1,
};

/** Actions a request may carry (more are refused). */
export const MAX_ACTIONS = 120;

export const itemName = (id: string): string => id === 'coins' ? 'Coins' : CROPS.find((c) => c.id === id)?.name ?? PRODUCTS.find((p) => p.id === id)?.name ?? id;
export const itemSell = (id: string): number => CROPS.find((c) => c.id === id)?.sell ?? PRODUCTS.find((p) => p.id === id)?.sell ?? 0;
export const itemXp = (id: string): number => CROPS.find((c) => c.id === id)?.xp ?? PRODUCTS.find((p) => p.id === id)?.xp ?? 0;
export const ITEM_IDS: readonly string[] = [...CROPS.map((c) => c.id), ...PRODUCTS.map((p) => p.id)];
