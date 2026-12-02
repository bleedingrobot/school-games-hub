/**
 * Potion Shop's tuning numbers (docs/POTION-PLAN.md section 3). Every number the economy uses is here, read by the rules
 * (engine.ts), the server, the screens, How to play and the simulator (scripts/potion-sim.mjs keeps a copy to try changes).
 */

export interface MakerKind {
  id: string;
  name: string;
  /** The first one costs this many coins. */
  cost: number;
  /** Coins a second each one makes at full speed. */
  rate: number;
  /** One short line for the shop list. */
  blurb: string;
}

/** The 8 kinds of potion-makers, cheapest first. Our own numbers: each costs about 13 to 15 times the last, makes about 7 times as much. */
export const MAKERS: readonly MakerKind[] = [
  { id: 'cauldron', name: 'Little cauldron', cost: 15, rate: 0.3, blurb: 'Bubbles away on the counter.' },
  { id: 'herbs', name: 'Herb garden', cost: 200, rate: 3, blurb: 'Mint, sage and glow-leaf for every brew.' },
  { id: 'mushrooms', name: 'Mushroom cellar', cost: 3000, rate: 24, blurb: 'Spotty mushrooms make fizzy potions.' },
  { id: 'crystals', name: 'Crystal well', cost: 40_000, rate: 160, blurb: 'Sparkling water from deep underground.' },
  { id: 'still', name: 'Bubbling still', cost: 600_000, rate: 1100, blurb: 'Brews a hundred bottles at once.' },
  { id: 'library', name: 'Spell library', cost: 9_000_000, rate: 8000, blurb: 'Old spell books full of recipes.' },
  { id: 'furnace', name: 'Dragon furnace', cost: 100_000_000, rate: 55_000, blurb: 'A sleepy dragon keeps the fire hot.' },
  { id: 'tower', name: 'Floating tower', cost: 1_200_000_000, rate: 400_000, blurb: 'A whole tower of potions in the clouds.' },
];

/** Each one you own makes the next this many times dearer (15% more). */
export const COST_GROWTH = 1.15;
/** Owning this many of one kind doubles what that kind makes (each one passed doubles again). */
export const MILESTONES: readonly number[] = [25, 50, 100, 150, 200];
/**
 * Recipes (docs/plans/potion-upgrades/PLAN.md, James 2 Dec 2026): coin-only upgrades for one kind of maker. Recipe j
 * unlocks once you own RECIPE_AT[j] of that kind, and each one bought multiplies what that kind makes by RECIPE_X[kind].
 * Cheaper kinds get bigger Recipes, so they keep mattering next to the floating towers. They go with a new shop.
 */
export const RECIPE_AT: readonly number[] = [10, 25, 50, 100, 200];
/** Each Recipe multiplies its kind by this (same order as MAKERS). */
export const RECIPE_X: readonly number[] = [8, 6, 5, 4, 3, 2, 2, 2];
/** A Recipe costs this many times the price of that kind's next maker at the unlock count (rounded to 2 figures). */
export const RECIPE_COST = 10_000;
/** The most of one kind a shop can hold (keeps numbers sensible). */
export const MAX_OWNED = 500;

/** A right answer gives this many seconds of the shop's coins at once ... */
export const BURST_SECONDS = 20; // doubled 29 Nov 2026 (James: half the questions for the same reward)
/** ... but never fewer than this many coins (so the first answers buy the first cauldron). */
export const BURST_MIN = 6;
/** Quick brew upgrades, bought with coins: each makes every right answer's burst longer. */
export const QUICK_BREWS: readonly { cost: number; seconds: number }[] = [
  { cost: 2000, seconds: 30 },
  { cost: 200_000, seconds: 40 },
  { cost: 20_000_000, seconds: 60 },
];

/** A right answer gives the shop this many seconds of magic (full speed) ... */
export const MAGIC_PER_RIGHT = 30;
/** ... and it holds at most this many seconds (10 minutes). */
export const MAGIC_CAP = 10 * 60;
/**
 * The wizard's challenge (stage H.5): the old wizard pops in every WIZARD_EVERY seconds of play time and waits WIZARD_STAY
 * seconds. Answering the question while he's there makes it his challenge: right = WIZARD_SECONDS of full-speed coins at
 * once (on top of the usual burst), the same as the shop working 7 times as fast for 30 seconds. Wrong costs nothing.
 */
export const WIZARD_EVERY = 4 * 60;
export const WIZARD_STAY = 45;
export const WIZARD_FIRST = 2 * 60;
export const WIZARD_SECONDS = 7 * 30;
/** Without magic, or while the game is closed, the shop sells at this share of full speed (James, 28 Nov 2026) ... */
export const SLOW_SPEED = 0.01;
/** ... for at most this many seconds after its magic ran out (8 hours: a weekend counts as one night). */
export const SLOW_CAP = 8 * 3600;

/** Moonstones in all = floor(cube root(all-time coins / this)). */
export const STONE_DIVISOR = 100_000;
/** Each moonstone makes every shop this much faster (10%). */
export const STONE_BONUS = 0.1;
/** Opening a new shop must add at least this many moonstones, and at least as many as you have. */
export const NEW_SHOP_MIN = 10;

export interface Decoration {
  id: string;
  name: string;
  /** Moonstones it costs. Spending never slows the shop: speed comes from moonstones earned (James, 1 Dec 2026). */
  cost: number;
}

/**
 * Decorations bought with moonstones (docs/POTION-DECOR-PLAN.md section 2). Looks only, kept for good, cheapest first.
 * Prices doubled from the first draft (James, 1 Dec 2026: dearer).
 */
export const DECOR: readonly Decoration[] = [
  { id: 'cushion', name: "Pip's cushion", cost: 10 },
  { id: 'lanterns', name: 'Star lanterns', cost: 20 },
  { id: 'rug', name: 'Moon rug', cost: 30 },
  { id: 'jelly', name: 'Jellyfish jar', cost: 40 },
  { id: 'owl', name: 'Sleepy owl', cost: 60 },
  { id: 'chandelier', name: 'Crystal chandelier', cost: 80 },
  { id: 'clock', name: 'Moon clock', cost: 100 },
  { id: 'fountain', name: 'Potion fountain', cost: 150 },
  { id: 'fireflies', name: 'Fireflies', cost: 200 },
  { id: 'starmap', name: 'Star map', cost: 250 },
  { id: 'dragon', name: 'Baby dragon', cost: 300 },
  { id: 'broom', name: 'Enchanted broom', cost: 400 },
  { id: 'books', name: 'Floating spell books', cost: 500 },
  { id: 'rainbowfire', name: 'Rainbow fire', cost: 700 },
  { id: 'nightsky', name: 'Night-sky ceiling', cost: 1000 },
  { id: 'goldcauldron', name: 'Golden cauldron', cost: 1500 },
];

/**
 * Shop fronts: the whole painting the shop is played in (docs/POTION-DECOR-PLAN.md section 3), bought with moonstones and
 * each grander than the last. The workshop is free and always owned. Every painting keeps the workshop's layout, so the
 * makers and decorations stand in the same places in all of them. Prices doubled from the first draft (James, 1 Dec 2026).
 */
export const FRONTS: readonly Decoration[] = [
  { id: 'workshop', name: "Wizard's workshop", cost: 0 },
  { id: 'cottage', name: 'Mushroom cottage', cost: 120 },
  { id: 'lighthouse', name: 'Lighthouse shop', cost: 300 },
  { id: 'lodge', name: 'Snowy mountain lodge', cost: 600 },
  { id: 'bazaar', name: 'Crystal bazaar', cost: 1000 },
  { id: 'reef', name: 'Bubble reef shop', cost: 1600 },
  { id: 'castle', name: 'Cloud castle', cost: 2400 },
  { id: 'observatory', name: 'Star observatory', cost: 4000 },
];

/** Right answers a pupil can make in a day (James, 29 Nov 2026); the shop keeps selling after that. */
export const RIGHT_PER_DAY = 100;

/** An answer faster than this (from when the server sent the question) is marked but brings no coins. */
export const TOO_QUICK_MS = 800;

/** Hub points (inside the shared 40-a-day cap). */
export const POINTS = {
  /** One point for every this many right answers in a day ... */
  rightPerPoint: 3,
  /** ... up to this many points a day from answers. */
  answerPointsPerDay: 10,
  /** The first time a pupil ever grows a kind (after the first). */
  newKind: 3,
  /** Each new shop opened. */
  newShop: 5,
} as const;

/** Questions the server makes and keeps at a time (a new batch when they are used up). */
export const QUESTION_BATCH = 20;
