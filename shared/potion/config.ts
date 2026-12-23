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

/** The 10 kinds of potion-makers, cheapest first. Our own numbers: each costs about 13 to 15 times the last (the last two about 20 times), makes about 7 times as much. */
export const MAKERS: readonly MakerKind[] = [
  { id: 'cauldron', name: 'Little cauldron', cost: 15, rate: 0.3, blurb: 'Bubbles away on the counter.' },
  { id: 'herbs', name: 'Herb garden', cost: 200, rate: 3, blurb: 'Mint, sage and glow-leaf for every brew.' },
  { id: 'mushrooms', name: 'Mushroom cellar', cost: 3000, rate: 24, blurb: 'Spotty mushrooms make fizzy potions.' },
  { id: 'crystals', name: 'Crystal well', cost: 40_000, rate: 160, blurb: 'Sparkling water from deep underground.' },
  { id: 'still', name: 'Bubbling still', cost: 600_000, rate: 1100, blurb: 'Brews a hundred bottles at once.' },
  { id: 'library', name: 'Spell library', cost: 9_000_000, rate: 8000, blurb: 'Old spell books full of recipes.' },
  { id: 'furnace', name: 'Dragon furnace', cost: 100_000_000, rate: 55_000, blurb: 'A sleepy dragon keeps the fire hot.' },
  { id: 'tower', name: 'Floating tower', cost: 1_200_000_000, rate: 400_000, blurb: 'A whole tower of potions in the clouds.' },
  // Late-game makers (docs/plans/potion-late-game/PLAN.md, James 5 Dec 2026 NZ): a bigger step up than the others, so they are a goal.
  { id: 'moon', name: 'Moon brewery', cost: 100_000_000_000, rate: 3_000_000, blurb: 'Brews moonlight potions up on the moon.' },
  { id: 'galaxy', name: 'Galaxy cauldron', cost: 2_000_000_000_000, rate: 20_000_000, blurb: 'A cauldron so big it stirs the stars.' },
];

/** Each one you own makes the next this many times dearer (15% more). */
export const COST_GROWTH = 1.15;
/** Owning this many of one kind doubles what that kind makes (each one passed doubles again). */
export const MILESTONES: readonly number[] = [25, 50, 75, 100, 125, 150, 175, 200]; // 75, 125, 175 added 5 Dec 2026 (late-game plan)
/**
 * Recipes (docs/plans/potion-upgrades/PLAN.md, James 2 Dec 2026): coin-only upgrades for one kind of maker. Recipe j
 * unlocks once you own RECIPE_AT[j] of that kind, and each one bought multiplies what that kind makes by RECIPE_X[kind].
 * Cheaper kinds get bigger Recipes, so they keep mattering next to the floating towers. They go with a new shop.
 */
export const RECIPE_AT: readonly number[] = [10, 25, 50, 100, 200];
/** Each Recipe multiplies its kind by this (same order as MAKERS). */
export const RECIPE_X: readonly number[] = [8, 6, 5, 4, 3, 2, 2, 2, 2, 2];
/** A Recipe costs this many times the price of that kind's next maker at the unlock count (rounded to 2 figures). */
export const RECIPE_COST = 10_000;
/**
 * Crystals (James, 6 Dec 2026 NZ): from shop 10 (shops opened ≥ CRYSTAL_SHOPS), owning CRYSTAL_AT[j] of a kind unlocks
 * its Crystal j+1, bought with coins, in order. Crystal j+1 makes that kind 2^(j+1) times as much in all (×2, ×4, ×8,
 * ×16, ×32). Crystals are KEPT through new shops.
 */
export const CRYSTAL_SHOPS = 10;
export const CRYSTAL_AT: readonly number[] = [100, 200, 300, 400, 500];
/** Each one's name (James, 6 Dec 2026 NZ: "Crystal for first, diamond for last, fill in the middle ones"). */
export const CRYSTAL_NAMES: readonly string[] = ['Crystal', 'Sapphire', 'Emerald', 'Ruby', 'Diamond'];
/** A Crystal costs this many times the price of that kind's next maker at the unlock count (like Recipes). */
export const CRYSTAL_COST = 10_000;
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
  // Late-game ranks (docs/plans/potion-late-game/PLAN.md, 5 Dec 2026).
  { cost: 5_000_000_000_000, seconds: 90 },
  { cost: 500_000_000_000_000, seconds: 120 },
  { cost: 50_000_000_000_000_000, seconds: 180 },
  // Even later ranks (James, 14 Dec 2026 NZ: his Quick brew was maxed), ×100 each.
  { cost: 5e18, seconds: 240 },
  { cost: 5e20, seconds: 300 },
  { cost: 5e22, seconds: 420 },
  { cost: 5e24, seconds: 600 },
  // Ranks for shops past 20 (James, 23 Dec 2026 NZ: "we need more ranks"), x10 each: about one more every two shops.
  { cost: 5e25, seconds: 900 },
  { cost: 5e26, seconds: 1200 },
  { cost: 5e27, seconds: 1500 },
  { cost: 5e28, seconds: 1800 },
  { cost: 5e29, seconds: 2400 },
  { cost: 5e30, seconds: 3000 },
  { cost: 5e31, seconds: 3600 },
  { cost: 5e32, seconds: 4500 },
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
/** Opening a new shop must add at least this many moonstones, and at least as many as you have ... */
export const NEW_SHOP_MIN = 10;
/** ... but from this shop number on ("Shop N" = shops opened + 1), only this share of what you have. Each doubling needs
 * 8 times the coins but only makes you twice as fast, so every shop took about 4 times as long as the one before and
 * Shop 19 dragged (James, 18 Dec 2026 NZ). Half as many needs 3.4 times the coins for 1.5 times the speed: about 2.25 times. */
export const NEW_SHOP_EASY_FROM = 15;
export const NEW_SHOP_EASY_SHARE = 0.5;

export interface Decoration {
  id: string;
  name: string;
  /** Moonstones it costs. Spending never slows the shop: speed comes from moonstones earned (James, 1 Dec 2026). */
  cost: number;
  /** Event decorations: only on sale in these NZ months (1-12); kept for good once bought. */
  months?: readonly number[];
}

/**
 * Moonstone prices (decorations, shop fronts, spells) rebalanced 6 Dec 2026 NZ (James: "should be able to afford
 * everything by shop level 20"): old price p → 15 × (p / 15)^1.481, to 2 figures (then ^0.9912 to make room for the Long brew spell's 10 levels). Cheap things stay cheap; the whole
 * lot (about 5 million) fits in what the fewest moonstones a 20th shop can have (10 × 2^19, each shop at least doubles them).
 * Check with scripts/potion-stones.mjs.
 */
/**
 * Decorations bought with moonstones (docs/POTION-DECOR-PLAN.md section 2). Looks only, kept for good, cheapest first.
 * Prices doubled from the first draft (James, 1 Dec 2026: dearer), then up by half again with 3 pricier ones added (5 Dec 2026).
 */
export const DECOR: readonly Decoration[] = [
  { id: 'cushion', name: "Pip's cushion", cost: 14 },
  { id: 'lanterns', name: 'Star lanterns', cost: 37 },
  { id: 'rug', name: 'Moon rug', cost: 68 },
  { id: 'jelly', name: 'Jellyfish jar', cost: 110 },
  { id: 'owl', name: 'Sleepy owl', cost: 180 },
  { id: 'chandelier', name: 'Crystal chandelier', cost: 280 },
  { id: 'clock', name: 'Moon clock', cost: 380 },
  { id: 'fountain', name: 'Potion fountain', cost: 680 },
  { id: 'fireflies', name: 'Fireflies', cost: 1000 },
  { id: 'starmap', name: 'Star map', cost: 1400 },
  { id: 'dragon', name: 'Baby dragon', cost: 1800 },
  { id: 'broom', name: 'Enchanted broom', cost: 2700 },
  { id: 'books', name: 'Floating spell books', cost: 3800 },
  { id: 'rainbowfire', name: 'Rainbow fire', cost: 6200 },
  { id: 'nightsky', name: 'Night-sky ceiling', cost: 10000 },
  { id: 'goldcauldron', name: 'Golden cauldron', cost: 18000 },
  // Pricier ones (James, 5 Dec 2026 NZ: "add pricier items and raise prices a bit"; every price above went up by half).
  { id: 'phoenix', name: 'Phoenix on a perch', cost: 27000 },
  { id: 'treasure', name: 'Moonstone treasure chest', cost: 50000 },
  { id: 'wishstar', name: 'Wishing star', cost: 76000 },
  // Event weeks (James, 14 Dec 2026 NZ: "do them all"): one decoration on sale each term, only in its months.
  { id: 'sandcastle', name: 'Summer sandcastle', cost: 900, months: [2, 3] },
  { id: 'matarikistars', name: 'Matariki stars', cost: 900, months: [6, 7] },
  { id: 'blossomtree', name: 'Blossom tree', cost: 900, months: [9, 10] },
];

/**
 * Shop fronts: the whole painting the shop is played in (docs/POTION-DECOR-PLAN.md section 3), bought with moonstones and
 * each grander than the last. The workshop is free and always owned. Every painting keeps the workshop's layout, so the
 * makers and decorations stand in the same places in all of them. Prices doubled from the first draft (James, 1 Dec 2026).
 */
export const FRONTS: readonly Decoration[] = [
  { id: 'workshop', name: "Wizard's workshop", cost: 0 },
  { id: 'cottage', name: 'Mushroom cottage', cost: 490 },
  { id: 'lighthouse', name: 'Lighthouse shop', cost: 1800 },
  { id: 'lodge', name: 'Snowy mountain lodge', cost: 4900 },
  { id: 'bazaar', name: 'Crystal bazaar', cost: 10000 },
  { id: 'reef', name: 'Bubble reef shop', cost: 54000 },
  { id: 'castle', name: 'Cloud castle', cost: 98000 },
  { id: 'observatory', name: 'Star observatory', cost: 200000 },
  { id: 'moonpalace', name: 'Moon palace', cost: 420000 },
  { id: 'galaxyship', name: 'Galaxy ship', cost: 1100000 },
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
  /** The first time a pupil ever finds each rare bubble. */
  newBubble: 2,
} as const;

/** Questions the server makes and keeps at a time (a new batch when they are used up). */
export const QUESTION_BATCH = 20;

export interface RareBubble {
  id: string;
  name: string;
  /** About 1 in this many bubbles is this one (or rarer). */
  odds: number;
  /** A right answer to its question brings this many seconds of the shop's full-speed coins, on top of the usual burst. */
  seconds: number;
}

/**
 * Rare bubbles and the Bubble Book (docs/plans/potion-bubbles/PLAN.md, James 3 Dec 2026): every RARE_EVERY seconds of the
 * server's clock there is a chance one floats up out of the cauldron (rolled from a secret the server keeps per pupil). It
 * stays RARE_STAY seconds and floats off if nobody pops it, like the wizard. Popped, it goes in the pupil's Bubble Book,
 * and a right answer to its question pays its prize. Odds spread evenly (log scale) from 1 in 10 to 1 in a million, plus 1 in 200 and 1 in 750 (James's picks, 3 Dec 2026).
 * Commonest first; the order is the book's order and is kept in saves, so only ever add to the end.
 */
export const RARE_BUBBLES: readonly RareBubble[] = [
  { id: 'fizzy', name: 'Fizzy bubble', odds: 10, seconds: 20 },
  { id: 'minty', name: 'Minty bubble', odds: 25, seconds: 45 },
  { id: 'rosy', name: 'Rosy bubble', odds: 50, seconds: 60 },
  { id: 'golden', name: 'Golden bubble', odds: 100, seconds: 3 * 60 },
  { id: 'coral', name: 'Coral bubble', odds: 200, seconds: 4 * 60 },
  { id: 'frosty', name: 'Frosty bubble', odds: 250, seconds: 5 * 60 },
  { id: 'rainbow', name: 'Rainbow bubble', odds: 500, seconds: 10 * 60 },
  { id: 'sunset', name: 'Sunset bubble', odds: 750, seconds: 12 * 60 },
  { id: 'starry', name: 'Starry bubble', odds: 1000, seconds: 15 * 60 },
  { id: 'firefly', name: 'Firefly bubble', odds: 2500, seconds: 30 * 60 },
  { id: 'moonbeam', name: 'Moonbeam bubble', odds: 5000, seconds: 3600 },
  { id: 'crystal', name: 'Crystal heart bubble', odds: 10_000, seconds: 2 * 3600 },
  { id: 'dragonfire', name: 'Dragon-fire bubble', odds: 25_000, seconds: 4 * 3600 },
  { id: 'galaxy', name: 'Galaxy bubble', odds: 50_000, seconds: 8 * 3600 },
  { id: 'phoenix', name: 'Phoenix bubble', odds: 100_000, seconds: 12 * 3600 },
  { id: 'unicorn', name: 'Unicorn dream bubble', odds: 250_000, seconds: 24 * 3600 },
  { id: 'wish', name: 'Wish bubble', odds: 1_000_000, seconds: 3 * 24 * 3600 },
];

/** A chance of a rare bubble every this many seconds (server clock) ... */
export const RARE_EVERY = 10;
/** ... and one that comes floats in the cauldron this many seconds before it drifts off. */
export const RARE_STAY = 14;
/** The browser is told the rare bubbles coming in the next this many seconds (it gets a fresh list with every reply). */
export const RARE_AHEAD = 30 * 60;

/**
 * Crazy bubbles (James, 3 Dec 2026): popping one makes every bubble come CRAZY_TIMES as often (the cauldron's ordinary
 * bubbles and the chances of rare ones) for CRAZY_SECONDS. Popping another while it lasts doubles it again (x2, x4,
 * x8, x16) and starts its minute again. One may float up at each RARE_EVERY chance, about 1 in CRAZY_ODDS (about every
 * 2.5 minutes: doubled from 1 in 30 by James, 3 Dec 2026). Crazy bubbles themselves never speed up, so a stack stays a
 * treat: about 1 in 3 crazy bubbles gets a second one in its minute (x4), about 1 in 10 reaches x8.
 */
export const CRAZY_ODDS = 15;
export const CRAZY_SECONDS = 60;
export const CRAZY_TIMES = 2;
/** The most it can stack to (x16: a rare chance every 0.625 s). */
export const CRAZY_MAX = 16;

/**
 * More special bubbles (docs/plans/potion-bubbles/PLAN.md "More bubbles", James 4 Dec 2026 NZ). Lucky and rush bubbles
 * float up like crazy bubbles (rolled from the pupil's secret at each RARE_EVERY chance, gone after RARE_STAY seconds,
 * no question to pop them).
 */
/** Lucky bubble: about 1 in this many chances (about every 4 minutes) ... */
export const LUCKY_ODDS = 25;
/** ... and popping it makes the next this many right answers pay double (another one adds as many again) ... */
export const LUCKY_ANSWERS = 5;
/** ... up to this many waiting. */
export const LUCKY_MAX = 15;
/** Rush bubble: about 1 in this many chances (about every 4 minutes) ... */
export const RUSH_ODDS = 25;
/** ... and popping it makes every maker work RUSH_TIMES as fast (full speed, magic or not) for RUSH_SECONDS. Another adds RUSH_SECONDS. */
export const RUSH_TIMES = 3;
export const RUSH_SECONDS = 30;
/**
 * Fast fingers bubble (James, 6 Dec 2026 NZ): popping it starts FAST_SECONDS of popping as many bubbles as you can.
 * Ordinary bubbles pop with one tap (no question each); special and rare ones need FAST_TAPS taps and do what they
 * always do (rare ones go in the Bubble Book). When time is up, one question pays for them all: FAST_EACH seconds of
 * full-speed coins for each ordinary bubble (no real cap: see FAST_PER_SECOND), plus every rare bubble's prize.
 */
export const FAST_ODDS = 30;
export const FAST_SECONDS = 30;
export const FAST_TAPS = 5;
export const FAST_EACH = 1;
/** No cap on bubbles a pupil can pop (James, 20 Dec 2026 NZ: "take it off", was 120): only an anti-cheat ceiling of
 * FAST_PER_SECOND taps a second over the fast fingers time (faster than any hand), and FAST_MAX in all (70 s of it). */
export const FAST_PER_SECOND = 15;
export const FAST_MAX = 1200;
/**
 * Game bubbles (docs/plans/potion-games/PLAN.md, James's Yes picks of 6 Dec 2026 NZ): each floats up like a lucky bubble
 * (about 1 in `odds` chances, every RARE_EVERY s) and opens a short maths game. The browser plays it and sends a score;
 * the server checks the bubble was real, pays `prize[score]` seconds of full-speed coins (score clamped), once per bubble.
 * The Dragon egg has no game: it lands in the nest, right answers warm it, EGG_WARMTH warms hatch a pet.
 */
export interface GameBubble {
  id: 'jar' | 'hilo' | 'pour' | 'map' | 'swell' | 'double' | 'rival' | 'egg' | 'mirror';
  name: string;
  emoji: string;
  odds: number;
  /** Seconds of full-speed coins for each score (index = score). Rival pays its own way (rivalPrize). */
  prize: readonly number[];
}
export const GAME_BUBBLES: readonly GameBubble[] = [
  { id: 'jar', name: 'Guess jar', emoji: '🫙', odds: 100, prize: [10, 40, 120] }, // score: 0 far, 1 within 25%, 2 within 10%
  // score: how many guesses it took (1-20); fewer pays more
  { id: 'hilo', name: 'Hidden number', emoji: '🔢', odds: 100, prize: [0, 150, 135, 120, 105, 90, 75, 60, 45, 30, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20] },
  { id: 'pour', name: 'Perfect pour', emoji: '🧪', odds: 100, prize: [10, 50, 120] }, // score: 0 off, 1 good, 2 perfect
  { id: 'map', name: 'Treasure map', emoji: '🗺️', odds: 100, prize: [0, 90] }, // score: 1 found the treasure first dig
  { id: 'swell', name: 'Swelling bubble', emoji: '🎈', odds: 100, prize: [0, 20, 40, 60, 80, 100, 120, 140, 160, 180, 200] }, // score: size popped at (0 = burst or wrong)
  { id: 'double', name: 'Double or nothing', emoji: '🎲', odds: 100, prize: [0, 30, 60, 120, 240] }, // score: 1 + doubles won (0 = lost)
  { id: 'rival', name: 'Rival witch', emoji: '🧹', odds: 120, prize: [0, 0] }, // score: 1 beat Madam Grizzle
  { id: 'egg', name: 'Dragon egg', emoji: '🥚', odds: 120, prize: [] },
  { id: 'mirror', name: 'Magic mirror', emoji: '🪞', odds: 100, prize: [0, 90] }, // score: 1 finished the reflection
];
/** Dragon egg: right answers (the same NZ day) to hatch it. */
export const EGG_WARMTH = 20;
/** The pets an egg can hatch, in order (the first not yet owned, then any). Each kind owned makes the whole shop PET_BONUS faster. */
export const PETS: readonly { id: string; name: string; emoji: string }[] = [
  { id: 'salamander', name: 'Fire salamander', emoji: '🦎' },
  { id: 'owl', name: 'Moon owl', emoji: '🦉' },
  { id: 'toad', name: 'Potion toad', emoji: '🐸' },
  { id: 'dragon', name: 'Pocket dragon', emoji: '🐉' },
  { id: 'bat', name: 'Velvet bat', emoji: '🦇' },
  { id: 'snail', name: 'Glow snail', emoji: '🐌' },
];
export const PET_BONUS = 0.05;
/** Rival witch: beat her and one maker (your best) works RIVAL_TIMES as fast for RIVAL_SECONDS, paid as coins at once. */
export const RIVAL_TIMES = 3;
export const RIVAL_SECONDS = 300;
/** A game opened must send its score within this long. */
export const GAME_LIMIT_SECONDS = 5 * 60;
/** Spells from 13 Dec 2026 NZ: extra rush seconds by Long rush level, Star charm boost by level (bubbles from STAR_FROM up), Quick hands seconds per level, egg warmth by Warm nest level, wizard's prize by Wizard's gift level. */
export const LONGRUSH_EXTRA = [0, 15, 30, 60, 90];
export const STAR_BOOST = [1, 1.25, 1.5, 2, 2.5, 3];
export const QUICKHANDS_SECONDS = 10;
export const NEST_WARMTH = [20, 15, 10, 7, 5];
export const GIFT_TIMES = [1, 1.5, 2, 3, 4];
/** Streak bubble: comes after every this many right answers in a row (a wrong answer starts the streak again) ... */
export const STREAK_EVERY = 5;
/** ... stays this many seconds ... */
export const STREAK_STAY = 20;
/** ... and pays this many seconds of full-speed coins for each right answer in the streak ... */
export const STREAK_SECONDS = 10;
/** ... counting at most this long a streak. */
export const STREAK_MAX = 50;
/** Shiny bubbles: about 1 in this many rare bubbles is a sparkly shiny one, kept in the Bubble Book too ... */
export const SHINY_ODDS = 20;
/** ... and its right answer pays this many times its usual prize. */
export const SHINY_TIMES = 3;

export interface SeasonalBubble extends RareBubble {
  /** The NZ months (1 to 12) it can float up in. */
  months: readonly number[];
}

/**
 * Seasonal bubbles: only in their months, on their own page of the Bubble Book (not counted in the 17, so the Complete
 * Bubble Book achievement doesn't need one). Their rare tier number is RARE_BUBBLES.length + their place here.
 * Only ever add to the end (saves keep counts by position).
 */
export const SEASONAL_BUBBLES: readonly SeasonalBubble[] = [
  { id: 'bauble', name: 'Christmas bauble bubble', odds: 30, seconds: 6 * 60, months: [12] },
  // Event weeks (14 Dec 2026 NZ): a bubble for each term. Only ever add to the end (the book counts by position).
  { id: 'summer', name: 'Summer sun bubble', odds: 30, seconds: 6 * 60, months: [2, 3] },
  { id: 'matariki', name: 'Matariki bubble', odds: 30, seconds: 6 * 60, months: [6, 7] },
  { id: 'blossom', name: 'Spring blossom bubble', odds: 30, seconds: 6 * 60, months: [9, 10] },
];

/** Every bubble the Bubble Book can hold, by rare tier number: the 17 rare ones, then the seasonal ones. */
export const ALL_BUBBLES: readonly RareBubble[] = [...RARE_BUBBLES, ...SEASONAL_BUBBLES];

/**
 * The pause (James, 4 Dec 2026 NZ: "the game should pause when answering a question"): while a question is open the
 * bubbles stop coming, crazy spells, rushes, streak bubbles and the wizard wait, and they carry on where they were once it
 * is answered or closed. At most this many seconds of one question count as paused.
 */
export const PAUSE_MAX = 120;

/** What a Bubble charm does (docs/plans/potion-bubbles/CHARMS.md). */
export type CharmKind = 'shop' | 'crazy' | 'lucky' | 'rush' | 'rare' | 'wizard' | 'newMakers' | 'magic';

export interface Charm {
  kind: CharmKind;
  /** Each find adds this: a share (0.01 = +1%) for shop, crazy, lucky, rare, wizard and newMakers; seconds for rush and magic. */
  each: number;
}

/**
 * Bubble charms (James's pick B, 5 Dec 2026 NZ): every rare bubble ever found (the Bubble Book's counts, kept for good)
 * gives a lasting bonus that stacks by ADDING with each find. A shiny find counts SHINY_FINDS times. Same order as
 * RARE_BUBBLES; seasonal bubbles have none.
 *   shop       every maker this much faster (all shop charms add up into one bonus)
 *   crazy / lucky / rare  those bubbles come this much more often (at most CHARM_CHANCE_MAX times as often)
 *   rush       rush bubbles last this many seconds longer
 *   wizard     the wizard's prize this much bigger
 *   newMakers  Moon breweries and Galaxy cauldrons this much faster
 *   magic      the magic bottle holds this many seconds more
 */
export const CHARMS: readonly Charm[] = [
  { kind: 'shop', each: 0.002 }, // fizzy
  { kind: 'shop', each: 0.005 }, // minty
  { kind: 'shop', each: 0.01 }, // rosy
  { kind: 'shop', each: 0.02 }, // golden
  { kind: 'shop', each: 0.03 }, // coral
  { kind: 'shop', each: 0.03 }, // frosty
  { kind: 'crazy', each: 0.05 }, // rainbow
  { kind: 'shop', each: 0.1 }, // sunset
  { kind: 'shop', each: 0.1 }, // starry
  { kind: 'lucky', each: 0.05 }, // firefly
  { kind: 'rush', each: 3 }, // moonbeam
  { kind: 'rare', each: 0.05 }, // crystal heart
  { kind: 'wizard', each: 0.25 }, // dragon-fire
  { kind: 'newMakers', each: 0.25 }, // galaxy
  { kind: 'magic', each: 60 }, // phoenix
  { kind: 'shop', each: 0.5 }, // unicorn dream
  { kind: 'shop', each: 1 }, // wish
];
/** A shiny bubble counts as this many finds for its charm. */
export const SHINY_FINDS = 3;
/** Chance charms stop at this many times the usual chance. */
export const CHARM_CHANCE_MAX = 2;
/** The maker kinds the newMakers charm boosts (Moon brewery, Galaxy cauldron). */
export const NEW_MAKER_KINDS: readonly number[] = [8, 9];

export interface ShopSpell {
  id: string;
  name: string;
  /** What it does, one line per level (level 1 first). */
  levels: readonly string[];
  /** Moonstones each level costs (level 1 first). */
  costs: readonly number[];
  /** Levels open from the start; the rest only from Shop SPELL_LATE_SHOP (James, 20 Dec 2026 NZ). Missing = all. */
  open?: number;
}
/** Extra spell ranks (past each spell's `open` levels) can be bought from this shop number ("Shop N" = shops + 1). */
export const SPELL_LATE_SHOP = 20;

/**
 * Spells (docs/plans/potion-spells/PLAN.md, James 5 Dec 2026 NZ: "do them all", "call them spells"): bought with
 * moonstones like decorations, kept for good (through new shops), some with levels. None of them gives coins without a
 * right answer. Prices doubled 5 Dec 2026 NZ (James), and the dearer half (2400 and up) doubled again 6 Dec. Only ever add to the end (saves keep levels by position).
 */
export const SHOP_SPELLS: readonly ShopSpell[] = [
  { id: 'slowmo', name: 'Slow-mo spell', levels: ['Bubbles stay 21 seconds, not 14', 'Bubbles stay 28 seconds', 'Bubbles stay 35 seconds', 'Bubbles stay 42 seconds'], costs: [2700, 13000, 400000, 1200000], open: 2 },
  { id: 'frost', name: 'Frost spell', levels: ['A rare bubble not yet in your Bubble Book freezes and waits up to 2 minutes', 'Frozen bubbles wait up to 3 minutes', 'Frozen bubbles wait up to 4 minutes'], costs: [76000, 500000, 1500000], open: 1 },
  { id: 'burst', name: 'Bubble burst spell', levels: ['Pop every bubble at once, every 10 minutes', 'Every 7 minutes', 'Every 5 minutes', 'Every 4 minutes', 'Every 3 minutes'], costs: [11000, 110000, 420000, 900000, 2000000], open: 3 },
  // Bubble sense (was Far-sight, which named the next bubble and its time: James, 5 Dec 2026, "it takes the fun out of
  // waiting"). Same id, so pupils keep the level they bought.
  { id: 'farsight', name: 'Bubble sense spell', levels: ['The cauldron shimmers just before a rare bubble floats up', 'Its colour hints how rare it is', 'The cauldron shimmers 10 seconds early, not 5'], costs: [4100, 76000, 600000], open: 2 },
  { id: 'crazytime', name: 'Crazy time spell', levels: ['Crazy bubbles last 90 seconds, not 60', 'Crazy bubbles last 2 minutes and start at ×4, not ×2', 'Crazy bubbles last 2½ minutes, start at ×4', 'Crazy bubbles last 3 minutes and start at ×8'], costs: [7500, 98000, 400000, 1200000], open: 2 },
  { id: 'clover', name: 'Clover spell', levels: ['Lucky bubbles pay double for 7 answers, not 5', 'For 10 answers', 'For 13 answers', 'For 16 answers'], costs: [5700, 76000, 400000, 1200000], open: 2 },
  { id: 'call', name: "Wizard's call", levels: ['Call the wizard once a day', 'Call the wizard twice a day'], costs: [8800, 800000], open: 1 },
  { id: 'shine', name: 'Shine spell', levels: ['Shiny bubbles 1 in 15, not 1 in 20', 'Shiny bubbles 1 in 10', 'Shiny bubbles 1 in 7', 'Shiny bubbles 1 in 5'], costs: [16000, 200000, 600000, 1800000], open: 2 },
  { id: 'shield', name: 'Streak shield', levels: ['A wrong answer halves your streak instead of ending it', 'A wrong answer only takes a quarter off your streak', 'A wrong answer only takes a tenth off your streak'], costs: [54000, 150000, 450000] },
  { id: 'net', name: 'Bubble net spell', levels: ['Once an hour, a rare bubble you missed waits 30 seconds more in a net', 'The net is ready every 30 minutes', 'The net is ready every 15 minutes'], costs: [13000, 300000, 900000], open: 1 },
  // Long brew (James, 6 Dec 2026 NZ: "10 increasing levels that increases the duration your shop is speed after answering").
  { id: 'longbrew', name: 'Long brew spell', levels: ['Each right answer gives 33 seconds of full speed, not 30', 'Each right answer gives 36 seconds of full speed', 'Each right answer gives 39 seconds of full speed', 'Each right answer gives 42 seconds of full speed', 'Each right answer gives 45 seconds of full speed', 'Each right answer gives 48 seconds of full speed', 'Each right answer gives 51 seconds of full speed', 'Each right answer gives 54 seconds of full speed', 'Each right answer gives 57 seconds of full speed', 'Each right answer gives 60 seconds of full speed', 'Each right answer gives 63 seconds of full speed', 'Each right answer gives 66 seconds of full speed', 'Each right answer gives 69 seconds of full speed', 'Each right answer gives 72 seconds of full speed', 'Each right answer gives 75 seconds of full speed'], costs: [260, 560, 1200, 2500, 5300, 11000, 23000, 50000, 110000, 220000, 300000, 500000, 800000, 1200000, 1800000], open: 10 },
  // James, 13 Dec 2026 NZ: a longer Bubble rush, more of the very rare bubbles, and 5 more he picked ("All 7").
  { id: 'longrush', name: 'Long rush spell', levels: ['Bubble rush lasts 45 seconds, not 30', 'Bubble rush lasts 60 seconds', 'Bubble rush lasts 90 seconds', 'Bubble rush lasts 2 minutes'], costs: [6400, 46000, 220000, 900000], open: 3 },
  { id: 'star', name: 'Star charm spell', levels: ['Bubbles rarer than 1 in 1,000 come 1.25 times as often', '1.5 times as often', 'Twice as often', '2.5 times as often', '3 times as often'], costs: [31000, 150000, 500000, 1000000, 2500000], open: 3 },
  { id: 'quickhands', name: 'Quick hands spell', levels: ['Fast fingers lasts 40 seconds, not 30', 'Fast fingers lasts 50 seconds', 'Fast fingers lasts 60 seconds', 'Fast fingers lasts 70 seconds'], costs: [8000, 68000, 400000, 1200000], open: 2 },
  { id: 'gamemaster', name: 'Game master spell', levels: ['Game bubbles come twice as often', 'Game bubbles come 3 times as often'], costs: [46000, 800000], open: 1 },
  { id: 'nest', name: 'Warm nest spell', levels: ['A Dragon egg hatches after 15 right answers, not 20', 'After 10 right answers', 'After 7 right answers', 'After 5 right answers'], costs: [16000, 110000, 400000, 1200000], open: 2 },
  { id: 'gift', name: "Wizard's gift", levels: ["The wizard's prize is 50% bigger", "The wizard's prize is doubled", "The wizard's prize is tripled", "The wizard's prize is 4 times as big"], costs: [12000, 90000, 500000, 1500000], open: 2 },
  { id: 'hotstreak', name: 'Hot streak spell', levels: ['A streak bubble every 4 right in a row, not 5', 'A streak bubble every 3 right in a row'], costs: [38000, 900000], open: 1 },
];
/** Long brew: each level adds this many seconds of full speed to every right answer (30 → 60 s at level 10). */
export const LONGBREW_SECONDS = 3;
/** Slow-mo: each level adds this many seconds to how long bubbles stay (crazy, lucky, rush and rare ones). */
export const SLOWMO_SECONDS = 7;
/** Frost: a rare bubble not yet in the book stays this long, by level. */
export const FROST_STAY: readonly number[] = [120, 180, 240];
/** Bubble burst: seconds between bursts, by level. */
export const BURST_EVERY: readonly number[] = [600, 420, 300, 240, 180];
/** Crazy time: how long crazy spells last, by level. */
export const CRAZY_TIME: readonly number[] = [90, 120, 150, 180];
/** Crazy time also makes a crazy bubble start higher, by level (James, 20 Dec 2026 NZ: "make the x2 stack as well"):
 * x2 with none or level 1, x4 from level 2, x8 at level 4. Popping another while it lasts still doubles it, up to CRAZY_MAX. */
export const CRAZY_START: readonly number[] = [2, 2, 4, 4, 8];
/** Clover: right answers each lucky bubble makes pay double, by level. */
export const CLOVER_ANSWERS: readonly number[] = [7, 10, 13, 16];
/** Shine: about 1 in this many rare bubbles is shiny, by level. */
export const SHINE_ODDS: readonly number[] = [15, 10, 7, 5];
/** Streak shield: share of the streak a wrong answer leaves, by level (0 = none). */
export const SHIELD_KEEP: readonly number[] = [0, 0.5, 0.75, 0.9];
/** Bubble net: a missed rare bubble waits this many seconds more, at most once every NET_EVERY seconds (by level). */
export const NET_SECONDS = 30;
/** Bubble sense: the cauldron shimmers this many seconds before a rare bubble floats up. */
export const SENSE_SECONDS = 5;
/** ... or this many with Bubble sense level 3. */
export const SENSE_LONG_SECONDS = 10;
export const NET_EVERY: readonly number[] = [3600, 1800, 900];
/** The longest any bubble can still be popped after it floated up (frost + net), for the server's look-back. */
export const LONGEST_STAY = Math.max(...FROST_STAY) + NET_SECONDS;

// ---------------------------------------------------------------------------------------------------------------------
// More to do (James, 14 Dec 2026 NZ: "do them all"; docs/plans/potion-more/PLAN.md)
// ---------------------------------------------------------------------------------------------------------------------

/** 1. Customer orders: ORDERS_PER_DAY customers a day; each needs some right answers and tips seconds of full speed. */
export const CUSTOMERS: readonly { id: string; name: string; emoji: string; special?: true }[] = [
  { id: 'grandma', name: 'Granny Wick', emoji: '👵' },
  { id: 'knight', name: 'Sir Dent', emoji: '🛡️' },
  { id: 'farmer', name: 'Farmer Fern', emoji: '🧑‍🌾' },
  { id: 'apprentice', name: 'Apprentice Tam', emoji: '🧙' },
  { id: 'troll', name: 'Bridget the troll', emoji: '🧌' },
  { id: 'pirate', name: 'Captain Kelp', emoji: '🏴‍☠️' },
  { id: 'mermaid', name: 'Marina the mermaid', emoji: '🧜', special: true },
  { id: 'giant', name: 'Gus the giant', emoji: '🦶', special: true },
  { id: 'dragonrider', name: 'Ivy the dragon rider', emoji: '🐉', special: true },
];
export const ORDERS_PER_DAY = 3;
/** With Busy day (a sunstone spell) one more. */
export const ORDERS_MAX = 4;
/** Right answers an order needs (from, to). */
export const ORDER_NEED = [4, 10] as const;
/** Seconds of full speed tipped for each right answer an order needed; special customers tip SPECIAL_TIP_TIMES as much. */
export const ORDER_TIP_SECONDS = 45;
export const SPECIAL_TIP_TIMES = 3;
/** About 1 order in this many is from a special customer. */
export const SPECIAL_ORDER_ODDS = 6;

/** 2. Pets grow up: right answers each owned pet needs to reach level 1..5 (5 = grown); each level PET_LEVEL_BONUS faster. */
export const PET_LEVELS = [25, 75, 150, 300, 500];
export const PET_LEVEL_BONUS = 0.01;

/** 3. Class cauldron: each pupil's share of the week's goal (right answers), and the prize (seconds of full speed). */
export const CAULDRON_EACH = 30;
export const CAULDRON_SECONDS = 15 * 60;

/** 4. Potion lab: mix two ingredients to discover a potion (each pair is one potion). */
export const LAB_INGREDIENTS: readonly { id: string; name: string; emoji: string }[] = [
  { id: 'leaf', name: 'Moonleaf', emoji: '🌿' },
  { id: 'sugar', name: 'Star sugar', emoji: '✨' },
  { id: 'pepper', name: 'Dragon pepper', emoji: '🌶️' },
  { id: 'berry', name: 'Frostberry', emoji: '🫐' },
  { id: 'shroom', name: 'Glowshroom', emoji: '🍄' },
  { id: 'salt', name: 'Mermaid salt', emoji: '🧂' },
];
/** The 15 potions, one for each pair of ingredients (a < b). Only ever add to the end (shop.lab counts by position). */
export const LAB_POTIONS: readonly { id: string; name: string; a: number; b: number }[] = [
  { id: 'dream', name: 'Sweet dream potion', a: 0, b: 1 },
  { id: 'giggle', name: 'Giggle tonic', a: 0, b: 2 },
  { id: 'breeze', name: 'Cool breeze potion', a: 0, b: 3 },
  { id: 'whisper', name: 'Forest whisper', a: 0, b: 4 },
  { id: 'seagreen', name: 'Sea green elixir', a: 0, b: 5 },
  { id: 'sparkle', name: 'Sparkle fizz', a: 1, b: 2 },
  { id: 'starjam', name: 'Starlight jam', a: 1, b: 3 },
  { id: 'glowsyrup', name: 'Glow syrup', a: 1, b: 4 },
  { id: 'tide', name: 'Wishing tide', a: 1, b: 5 },
  { id: 'fireice', name: 'Fire and ice potion', a: 2, b: 3 },
  { id: 'bounce', name: 'Bounce brew', a: 2, b: 4 },
  { id: 'storm', name: 'Bubble storm', a: 2, b: 5 },
  { id: 'moondew', name: 'Moon dew', a: 3, b: 4 },
  { id: 'pearl', name: 'Snow pearl potion', a: 3, b: 5 },
  { id: 'deepglow', name: 'Deep sea glow', a: 4, b: 5 },
];
/** A mix costs this many seconds of full-speed coins; each potion found makes the whole shop LAB_BONUS faster, for good. */
export const LAB_SECONDS = 10 * 60;
export const LAB_BONUS = 0.02;

/** 5. Sunstones: from shop SUN_FROM, each new shop also gives sunstones (shop number − SUN_FROM + 1). */
export const SUN_FROM = 20;
export const SUN_UPGRADES: readonly { id: string; name: string; emoji: string; each: string; costs: readonly number[] }[] = [
  { id: 'sunfire', name: 'Sun fire', emoji: '🔥', each: 'Every maker 10% faster', costs: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] },
  { id: 'suncoin', name: 'Sun gold', emoji: '🪙', each: 'Every prize 10% bigger', costs: [2, 3, 4, 5, 6] },
  { id: 'sunmagic', name: 'Sun glass', emoji: '⏳', each: 'Hold 1 more minute of magic', costs: [1, 2, 3, 4, 5] },
  // Sunstone spells (James, 14 Dec 2026 NZ: "i like them all", then "i love them" for 10 more). Only ever add to the end.
  { id: 'headstart', name: 'Head start', emoji: '🚀', each: 'Each new shop opens with 10, then 25, then 50 of the first five makers', costs: [3, 6, 10] },
  { id: 'golden', name: 'Golden hour', emoji: '🌅', each: 'Once a day, tap for 10 minutes of everything ×3', costs: [8] },
  { id: 'twins', name: 'Twin bubbles', emoji: '👯', each: 'About 1 rare bubble in 4 comes as a pair: two finds, two prizes', costs: [12] },
  { id: 'sunmemory', name: 'Sun memory', emoji: '📜', each: 'Your Recipes stay when you open a new shop', costs: [15] },
  { id: 'nightshift', name: 'Night shift', emoji: '🌙', each: 'While you’re away your shop sells at 5% (not 1%) for up to 12 hours', costs: [6] },
  { id: 'busyday', name: 'Busy day', emoji: '🛎️', each: 'A 4th customer every day, and every tip 50% bigger', costs: [5] },
  { id: 'sunshower', name: 'Sun shower', emoji: '🌦️', each: 'Every 10th right answer rains 10 bursts of coins', costs: [6] },
  { id: 'dawn', name: 'Dawn bubble', emoji: '🌄', each: 'The first bubble you pop each day is a rare one (1 in 100 or rarer)', costs: [8] },
  { id: 'phoenixpurse', name: 'Phoenix purse', emoji: '👛', each: 'Opening a new shop keeps 10% of your coins', costs: [10] },
  { id: 'crystalglow', name: 'Crystal glow', emoji: '🔆', each: 'Crystals unlock at half as many makers (50, 100, 150, 200, 250)', costs: [12] },
  { id: 'classhero', name: 'Class hero', emoji: '🦸', each: 'Your class cauldron prize is doubled', costs: [4] },
  { id: 'labgenius', name: 'Lab genius', emoji: '🧑‍🔬', each: 'Lab mixes cost half, and each potion found makes your shop 3% faster (not 2%)', costs: [6] },
  { id: 'petwhisperer', name: 'Pet whisperer', emoji: '🐾', each: 'Your pets grow twice as fast', costs: [5] },
  { id: 'wizardfriend', name: 'Wizard friend', emoji: '🧙', each: 'The wizard visits twice as often', costs: [8] },
  { id: 'moonmagnet', name: 'Moon magnet', emoji: '🧲', each: 'Each new shop gives 25% more moonstones to spend', costs: [10] },
  { id: 'rushmagnet', name: 'Rush magnet', emoji: '⚡', each: 'Rush bubbles come twice as often', costs: [8] },
];
/** Sunstone spells' numbers. */
export const HEADSTART = [0, 10, 25, 50];
export const HEADSTART_KINDS = 5;
export const GOLDEN_SECONDS = 10 * 60;
export const TWIN_ODDS = 4;
export const NIGHT_SPEED = 0.05;
export const NIGHT_CAP = 12 * 3600;
export const BUSY_TIP = 1.5;
export const SHOWER_EVERY = 10;
export const SHOWER_BURSTS = 10;
export const DAWN_FROM_ODDS = 100;
export const PHOENIX_KEEP = 0.1;
export const LAB_GENIUS_BONUS = 0.03;
export const MOON_MAGNET = 0.25;
export const SUNFIRE_EACH = 0.1;
export const SUNCOIN_EACH = 0.1;
export const SUNMAGIC_SECONDS = 60;

/** 6. Daily gift: the first right answer each day; GIFT_SECONDS of full speed for each school day in a row (at most GIFT_MAX). */
export const GIFT_SECONDS = 60;
export const GIFT_MAX = 10;
