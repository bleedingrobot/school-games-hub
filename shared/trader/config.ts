/**
 * Every tuning number for Star Trader's rules, in one place (docs/TRADER-PLAN.md, sections 14 and 15).
 *
 * Rules and numbers adapted from "Space Trader" by Pieter Spronck (2002, GPL-2). No code or text is copied.
 * The rules only use whole numbers (add, subtract, multiply, divide, floor), so every browser and the server get
 * the same answers. Nothing here uses Math.sin or other functions that can differ a little between browsers.
 * Everything is provisional until `npm run trader:sim` has tuned it.
 */

// ---------------------------------------------------------------------------------------------
// The galaxy
// ---------------------------------------------------------------------------------------------
/** Planets sit on the crossing points of a grid from -10 to +10 each way (21 lines), with 0, 0 in the middle. */
export const GRID_SIZE = 21;
export const GRID_HALF = 10;
export const PLANET_COUNT = 24;
/** Planets are at least this far apart (across + up). */
export const MIN_PLANET_GAP = 3;
/** After that, crowded planets are nudged apart to at least this far, where there's room (so names don't overlap on the chart). */
export const SPREAD_GAP = 5;
/** ... moving no more than this far (across + up) from where they were made. */
export const SPREAD_REACH = 3;
/** The chance a planet has a special resource (rich soil, lots of water ...), in percent. */
export const RESOURCE_CHANCE_PCT = 40;
/** Shipyards are on planets at this tech level or higher. */
export const SHIPYARD_TECH = 4;

export const GOODS = ['Water', 'Furs', 'Food', 'Ore', 'Games', 'Fireworks', 'Medicine', 'Machines', 'Lollies', 'Robots'] as const;
export type Good = (typeof GOODS)[number];
export const WATER = 0;
export const FURS = 1;
export const FOOD = 2;
export const ORE = 3;
export const GAMES = 4;
export const FIREWORKS = 5;
export const MEDICINE = 6;
export const MACHINES = 7;
export const LOLLIES = 8;
export const ROBOTS = 9;

/** The reasons a price jumps (the original's seven). */
export const EVENTS = ['none', 'war', 'plague', 'drought', 'boredom', 'cold', 'crop failure', 'lack of workers'] as const;
export type EventId = (typeof EVENTS)[number];

export const RESOURCES = ['none', 'rich in minerals', 'poor in minerals', 'desert', 'lots of water', 'rich animals', 'lifeless', 'poor soil', 'rich soil', 'artistic', 'warlike', 'weird mushrooms', 'lots of herbs'] as const;
export type ResourceId = (typeof RESOURCES)[number];

export interface GoodRule {
  /** Price (in the original's money, 10 times ours) at tech level 0. */
  lowTech: number;
  /** How much the price goes up per tech level. */
  step: number;
  /** The most a price is moved up or down at random (original money). */
  variance: number;
  /** The event that makes it dear (index into EVENTS), 0 for none. */
  event: number;
  /** The resource that makes it cheap and the one that makes it dear (index into RESOURCES), 0 for none. */
  cheapWith: number;
  dearWith: number;
  /** Tech level needed to make it (below this a planet can't sell it) and to use it (below this nobody buys it). */
  makeTech: number;
  useTech: number;
  /** How many a planet has to sell on a medium planet on an ordinary day. */
  stock: number;
}

export const GOOD_RULES: readonly GoodRule[] = [
  /* Water     */ { lowTech: 30, step: 3, variance: 4, event: 3, cheapWith: 4, dearWith: 3, makeTech: 0, useTech: 0, stock: 60 },
  /* Furs      */ { lowTech: 250, step: 10, variance: 10, event: 5, cheapWith: 5, dearWith: 6, makeTech: 0, useTech: 0, stock: 30 },
  /* Food      */ { lowTech: 100, step: 5, variance: 5, event: 6, cheapWith: 8, dearWith: 7, makeTech: 1, useTech: 0, stock: 40 },
  /* Ore       */ { lowTech: 350, step: 20, variance: 10, event: 1, cheapWith: 1, dearWith: 2, makeTech: 2, useTech: 2, stock: 25 },
  /* Games     */ { lowTech: 250, step: -10, variance: 5, event: 4, cheapWith: 9, dearWith: 0, makeTech: 3, useTech: 1, stock: 20 },
  /* Fireworks */ { lowTech: 1250, step: -75, variance: 100, event: 1, cheapWith: 10, dearWith: 0, makeTech: 3, useTech: 1, stock: 6 },
  /* Medicine  */ { lowTech: 650, step: -20, variance: 10, event: 2, cheapWith: 12, dearWith: 0, makeTech: 4, useTech: 1, stock: 8 },
  /* Machines  */ { lowTech: 900, step: -30, variance: 5, event: 7, cheapWith: 0, dearWith: 0, makeTech: 4, useTech: 3, stock: 6 },
  /* Lollies   */ { lowTech: 3500, step: -125, variance: 150, event: 4, cheapWith: 11, dearWith: 0, makeTech: 5, useTech: 0, stock: 3 },
  /* Robots    */ { lowTech: 5000, step: -150, variance: 100, event: 7, cheapWith: 0, dearWith: 0, makeTech: 6, useTech: 4, stock: 2 },
];

/** Prices in the original's money are divided by this to get our credits (never below 1 credit). */
export const PRICE_DIVISOR = 10;
/** A price rise from an event, in percent of the price (the original makes it half as much again; ours is gentler). */
export const EVENT_PRICE_PCT = 130;
/** A special resource makes a good this percent of its price (cheap) or this percent (dear); a wanted good costs this percent. (The original: 75, 133, 133.) */
export const RESOURCE_CHEAP_PCT = 85;
export const RESOURCE_DEAR_PCT = 118;
export const WANTED_PCT = 120;
/** An event cuts a planet's stock of that good to a fifth (the original's rule). */
export const EVENT_STOCK_DIVISOR = 5;
/** Percent of the price taken off per planet size (Tiny 0 ... Huge 4): big planets make more, so it's cheaper. */
export const SIZE_NAMES = ['Tiny', 'Small', 'Medium', 'Large', 'Huge'] as const;
/** Each size's stock, in percent of the good's `stock`. */
export const SIZE_STOCK_PCT = [60, 80, 100, 130, 160] as const;
/** The buying price is the selling price plus this much, in percent (at least 1 credit). */
export const SPREAD_PCT = 9;
/** Events: how many days one lasts, the chance a planet has one in a block of days, and the day-block length. */
export const EVENT_BLOCK_DAYS = 3;
export const EVENT_CHANCE_PCT = 20;

// ---------------------------------------------------------------------------------------------
// Governments (9 of the original 17, kid-worded)
// ---------------------------------------------------------------------------------------------
export interface Government {
  name: string;
  /** How often customs, pirates and traders turn up (0 to 7). */
  customs: number;
  pirates: number;
  traders: number;
  /** The tech levels this kind of planet is found at. */
  minTech: number;
  maxTech: number;
  fireworksOk: boolean;
  lolliesOk: boolean;
  /** The good this planet wants (price up by a third), -1 for none. */
  wants: number;
}

export const GOVERNMENTS: readonly Government[] = [
  { name: 'Pirate haven', customs: 0, pirates: 7, traders: 1, minTech: 0, maxTech: 5, fireworksOk: true, lolliesOk: true, wants: FOOD },
  { name: 'Merchant guild', customs: 3, pirates: 2, traders: 7, minTech: 4, maxTech: 7, fireworksOk: true, lolliesOk: true, wants: ORE },
  { name: 'Class vote', customs: 3, pirates: 2, traders: 5, minTech: 3, maxTech: 7, fireworksOk: true, lolliesOk: true, wants: GAMES },
  { name: "Scientists' council", customs: 6, pirates: 3, traders: 6, minTech: 4, maxTech: 7, fireworksOk: true, lolliesOk: true, wants: WATER },
  { name: 'Temple', customs: 6, pirates: 1, traders: 4, minTech: 0, maxTech: 4, fireworksOk: true, lolliesOk: true, wants: LOLLIES },
  { name: 'Peace garden', customs: 2, pirates: 1, traders: 5, minTech: 0, maxTech: 3, fireworksOk: false, lolliesOk: true, wants: -1 },
  { name: 'Star navy', customs: 7, pirates: 0, traders: 6, minTech: 2, maxTech: 7, fireworksOk: true, lolliesOk: false, wants: ROBOTS },
  { name: 'Robot council', customs: 7, pirates: 7, traders: 5, minTech: 6, maxTech: 7, fireworksOk: false, lolliesOk: false, wants: ORE },
  { name: 'Farming co-op', customs: 1, pirates: 6, traders: 2, minTech: 0, maxTech: 3, fireworksOk: true, lolliesOk: true, wants: FIREWORKS },
];

/** Real names (James, 22 Oct 2026). Where they sit on our grid is made up. */
export const PLANET_NAMES = [
  'Mercury', 'Venus', 'Earth', 'Mars', 'Ceres', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto', 'Eris', 'Haumea',
  'Makemake', 'Vesta', 'Europa', 'Io', 'Ganymede', 'Callisto', 'Titan', 'Enceladus', 'Triton', 'Charon', 'Titania', 'Phobos',
] as const;

// ---------------------------------------------------------------------------------------------
// Ships and gear (6 of the original 10; prices are the original's divided by 25)
// ---------------------------------------------------------------------------------------------
export interface ShipRule {
  name: string;
  holds: number;
  weaponSlots: number;
  shieldSlots: number;
  /** The most fuel the tank holds, which is also how many squares it can jump in one go. */
  fuelTank: number;
  hull: number;
  price: number;
  /** Fuel costs this many tenths of a credit per square. */
  fuelTenths: number;
  /** Credits to mend one point of hull. */
  repairCost: number;
  /** The planet must be at least this tech level to sell it. */
  minTech: number;
  /** Chance (percent) of getting away when you try to flee. */
  fleePct: number;
  /**
   * How the ship flies in a junk run, dogfight or chase (docs/plans/trader-flight/PLAN.md, F.1): how long a slide to the
   * next lane takes, and how wide the ship is for bumps (a share of a lane, 0 to 1).
   */
  handling: { slideMs: number; width: number };
  /** What the ship is good for (the Hangar, docs/plans/trader-frontier/PLAN.md A.1): a badge and four bars. */
  type: ShipType;
  /** Extras some ships have: more jumps a day, stronger lasers, fewer pirates and customs, a juicier target. */
  perks?: { jumps?: number; laserPct?: number; sneakPct?: number; bigTarget?: boolean };
  /** The captured alien ship (B.5): never sold in a shipyard and can't be sold; the Star navy won't let it land. */
  alien?: true;
}

export type ShipType = 'scout' | 'hauler' | 'fighter' | 'sneak' | 'allrounder' | 'alien';
/** The ship types, in the order the Hangar and shipyard sort them, with a line on what each is good for. */
export const SHIP_TYPES: Record<ShipType, { name: string; good: string; colour: string }> = {
  scout: { name: 'Scout', good: 'Fast and far: long jumps on cheap fuel, best at running away.', colour: '#38bdf8' },
  hauler: { name: 'Hauler', good: 'Carries the most cargo. Slow, and pirates love a big target.', colour: '#f59e0b' },
  fighter: { name: 'Fighter', good: 'Strong lasers and hull. Made for pirates and bounties.', colour: '#ef4444' },
  sneak: { name: 'Sneak', good: 'Pirates and customs find it less often. Weak if caught.', colour: '#a78bfa' },
  allrounder: { name: 'All-rounder', good: 'A bit of everything. A good first ship.', colour: '#22c55e' },
  alien: { name: 'Alien', good: 'Captured from the Hive: glowing and very fast. Star navy planets won\'t let it land.', colour: '#e879f9' },
};

export const SHIPS: readonly ShipRule[] = [
  { name: 'Flea', holds: 10, weaponSlots: 0, shieldSlots: 0, fuelTank: 20, hull: 25, price: 0, fuelTenths: 5, repairCost: 1, minTech: 4, fleePct: 70, handling: { slideMs: 130, width: 0.42 }, type: 'scout' },
  { name: 'Gnat', holds: 15, weaponSlots: 1, shieldSlots: 0, fuelTank: 14, hull: 100, price: 400, fuelTenths: 5, repairCost: 1, minTech: 5, fleePct: 60, handling: { slideMs: 160, width: 0.52 }, type: 'fighter' },
  { name: 'Firefly', holds: 20, weaponSlots: 1, shieldSlots: 1, fuelTank: 17, hull: 100, price: 1000, fuelTenths: 5, repairCost: 1, minTech: 5, fleePct: 55, handling: { slideMs: 170, width: 0.55 }, type: 'allrounder' },
  { name: 'Bumblebee', holds: 25, weaponSlots: 1, shieldSlots: 2, fuelTank: 15, hull: 100, price: 2400, fuelTenths: 7, repairCost: 1, minTech: 5, fleePct: 50, handling: { slideMs: 210, width: 0.64 }, type: 'allrounder' },
  { name: 'Beetle', holds: 50, weaponSlots: 0, shieldSlots: 0, fuelTank: 14, hull: 50, price: 3200, fuelTenths: 10, repairCost: 1, minTech: 5, fleePct: 35, handling: { slideMs: 270, width: 0.8 }, type: 'hauler' },
  { name: 'Termite', holds: 60, weaponSlots: 1, shieldSlots: 3, fuelTank: 13, hull: 200, price: 9000, fuelTenths: 15, repairCost: 2, minTech: 7, fleePct: 30, handling: { slideMs: 310, width: 0.76 }, type: 'hauler' },
  // Fleet and Frontier ships (A.1). Added at the end so saved ship numbers never change.
  { name: 'Dragonfly', holds: 12, weaponSlots: 0, shieldSlots: 0, fuelTank: 26, hull: 60, price: 1800, fuelTenths: 3, repairCost: 1, minTech: 5, fleePct: 80, handling: { slideMs: 120, width: 0.45 }, type: 'scout', perks: { jumps: 2 } },
  { name: 'Stag Beetle', holds: 30, weaponSlots: 2, shieldSlots: 1, fuelTank: 15, hull: 180, price: 6500, fuelTenths: 8, repairCost: 2, minTech: 6, fleePct: 30, handling: { slideMs: 240, width: 0.7 }, type: 'fighter', perks: { laserPct: 125 } },
  { name: 'Moth', holds: 25, weaponSlots: 0, shieldSlots: 1, fuelTank: 18, hull: 70, price: 4000, fuelTenths: 6, repairCost: 1, minTech: 5, fleePct: 70, handling: { slideMs: 180, width: 0.6 }, type: 'sneak', perks: { sneakPct: 50 } },
  { name: 'Queen Ant', holds: 100, weaponSlots: 1, shieldSlots: 2, fuelTank: 14, hull: 260, price: 25000, fuelTenths: 20, repairCost: 3, minTech: 7, fleePct: 20, handling: { slideMs: 340, width: 0.85 }, type: 'hauler', perks: { bigTarget: true } },
  // The captured alien ship (B.5): rebuilt at the Resistance base, never in a shipyard (minTech 99), can't be sold (price 0).
  { name: 'Glim Skimmer', holds: 35, weaponSlots: 2, shieldSlots: 2, fuelTank: 30, hull: 150, price: 0, fuelTenths: 3, repairCost: 2, minTech: 99, fleePct: 85, handling: { slideMs: 110, width: 0.5 }, type: 'alien', perks: { jumps: 1 }, alien: true },
];
/** The most ships a Hangar keeps besides the one being flown (one of each kind). */
export const HANGAR_MAX = 9;
/** Paint shop looks (A.1): colours, stripes and engine trails, each with its price. Only a look. */
export const PAINTS = [
  { id: 'red', name: 'Rocket red', colour: '#ef4444', price: 150 },
  { id: 'orange', name: 'Sunset orange', colour: '#f97316', price: 150 },
  { id: 'gold', name: 'Gold', colour: '#facc15', price: 400 },
  { id: 'green', name: 'Kiwi green', colour: '#22c55e', price: 150 },
  { id: 'teal', name: 'Lagoon teal', colour: '#14b8a6', price: 150 },
  { id: 'blue', name: 'Deep-space blue', colour: '#3b82f6', price: 150 },
  { id: 'purple', name: 'Nebula purple', colour: '#a855f7', price: 200 },
  { id: 'pink', name: 'Bubblegum pink', colour: '#ec4899', price: 200 },
  { id: 'black', name: 'Midnight black', colour: '#111827', price: 300 },
  { id: 'white', name: 'Snow white', colour: '#f8fafc', price: 300 },
] as const;
export const STRIPES = [
  { id: 'none', name: 'No stripe', price: 0 },
  { id: 'racing', name: 'Racing stripe', price: 120 },
  { id: 'flames', name: 'Flames', price: 300 },
  { id: 'stars', name: 'Stars', price: 250 },
  { id: 'checks', name: 'Chequered', price: 200 },
] as const;
export const TRAILS = [
  { id: 'plain', name: 'Plain', price: 0 },
  { id: 'rainbow', name: 'Rainbow', price: 800 },
  { id: 'sparkle', name: 'Sparkle', price: 500 },
  { id: 'flame', name: 'Flame', price: 400 },
] as const;
/** Painting your ship's name on its side (checked like a Forge name). */
export const SHIP_NAME_PRICE = 100;

export interface GearRule {
  name: string;
  price: number;
  /** Laser power, or shield strength. */
  power: number;
  minTech: number;
}
export const WEAPONS: readonly GearRule[] = [
  { name: 'Pulse laser', price: 80, power: 15, minTech: 5 },
  { name: 'Beam laser', price: 500, power: 25, minTech: 6 },
  { name: 'Military laser', price: 1400, power: 35, minTech: 7 },
];
export const SHIELDS: readonly GearRule[] = [
  { name: 'Energy shield', price: 200, power: 100, minTech: 5 },
  { name: 'Reflective shield', price: 800, power: 200, minTech: 6 },
];
/** Extra cargo pods: each adds this many holds, up to this many pods. */
export const POD_HOLDS = 5;
export const POD_PRICE = 100;
export const MAX_PODS = 2;
export const POD_MIN_TECH = 4;
/**
 * Fuel tank expanders, a ladder bought in order: each step makes the tank hold `extra` more than the ship's own tank
 * (+5 up to +30), costs `price` on top of the step before, and is sold at planets of `minTech` or higher. Like pods,
 * they come off with the ship when you change ships (counted in the trade-in) and when the ship is lost.
 */
export interface TankRule {
  extra: number;
  price: number;
  minTech: number;
}
export const TANKS: readonly TankRule[] = [
  { extra: 5, price: 150, minTech: 4 },
  { extra: 10, price: 300, minTech: 5 },
  { extra: 15, price: 500, minTech: 5 },
  { extra: 20, price: 800, minTech: 6 },
  { extra: 25, price: 1200, minTech: 6 },
  { extra: 30, price: 1800, minTech: 7 },
];
/** A ship you hand in is worth this percent of its price. */
export const TRADE_IN_PCT = 60;

// ---------------------------------------------------------------------------------------------
// Days, money and the moon
// ---------------------------------------------------------------------------------------------
export const JUMPS_PER_DAY = 10;
export const START_CREDITS = 100;
export const MOON_PRICE = 20_000;
/**
 * A pupil who saves a picture of their system and starts a new one at a New Season carries over their ship and this many
 * credits at most (docs/TRADER-SYSTEM-PLAN.md, 1.2), so a rich pupil's next season isn't too easy. Check with the simulator.
 */
export const CARRY_MAX_CREDITS = 10_000;

/** Loans: up to this much, this percent of what you borrowed added once a week, this share of each sale pays it back. */
export const LOAN_MAX = 500;
export const LOAN_WEEKLY_PCT = 10;
export const LOAN_REPAY_SHARE_PCT = 30;
export const LOAN_WEEK_DAYS = 7;

/** Answering a maths check right takes this much (hundredths of a percent) off a buy or adds it to a sale. */
export const DISCOUNT_BP = 100;
export const DISCOUNT_BIG_BP = 200;
/** A trade this big (credits) always asks a question; smaller ones ask about 1 time in this many. */
export const BIG_TRADE_CREDITS = 150;
export const ASK_EVERY = 3;

// ---------------------------------------------------------------------------------------------
// Encounters
// ---------------------------------------------------------------------------------------------
/** One roll per jump. The chance (percent) is (pirates + customs + traders) times this over this divisor, up to the cap. */
export const ENCOUNTER_DIVISOR = 30;
export const ENCOUNTER_CAP_PCT = 60;
/** Chance of space junk instead (percent of jumps, tried before the others). */
export const JUNK_PCT = 5;
export const JUNK_HULL_DAMAGE = 5;

// ---------------------------------------------------------------------------------------------
// Flying: junk runs, dogfights, chases (docs/plans/trader-flight/PLAN.md)
// ---------------------------------------------------------------------------------------------
/** Hull lost per rock hit in a junk run, and the most a whole run can take (never below 1 hull). */
export const RUN_ROCK_DAMAGE = 2;
export const RUN_MAX_DAMAGE = 15;
/** Salvage crates: at most this many per run, of a good worth under CRATE_MAX_PRICE (Water, Furs, Food, Ore, Games). */
export const RUN_MAX_CRATES = 3;
export const CRATE_GOODS: readonly number[] = [WATER, FURS, FOOD, ORE, GAMES];
/** Laser charges stored before a fight (a Laser capacitor adds one), and how many can be topped up in a dogfight. */
export const BANK_SIZE = 2;
export const BANK_SIZE_CAPACITOR = 3;
export const DOGFIGHT_REFILLS = 3;
/** Damage taken in a dogfight or chase can't be reported below this share of what the pirate's shots would do undodged. */
export const DAMAGE_FLOOR_PCT = 40;
/** A big telegraphed shot hits this much harder; each of a triple shot's three hits is this share of a normal one. */
export const BIG_SHOT_PCT = 150;
export const TRIPLE_SHOT_PCT = 35;

/** Gear-shop specials (F.5): one of each at a time; all but the capacitor are used up in the fight they're used in. */
export const SPECIALS = [
  { id: 'missile', name: 'Lock-on missile', price: 150, what: "A shot that can't miss: half a full laser shot." },
  { id: 'emp', name: 'EMP pulse', price: 250, what: "Knocks the pirate's shield down to nothing." },
  { id: 'decoy', name: 'Decoy', price: 120, what: 'Takes one whole pirate shot for you.' },
  { id: 'capacitor', name: 'Laser capacitor', price: 600, what: 'Stores 3 laser charges before a fight instead of 2. Kept, not used up.' },
  // A.6: kept, never used up.
  { id: 'tractor', name: 'Tractor beam', price: 900, minTech: 6, what: 'One more crate from every junk run, and grabs some of a beaten pirate\'s cargo. Kept.' },
  { id: 'cloak', name: 'Cloaking device', price: 2500, minTech: 7, what: 'Once a day, slip past a pirate or a navy patrol unseen. Kept, recharges every day.' },
] as const;
/** The tech level a special needs (A.6 gear needs more than the rest). */
export const specialTech = (id: string): number => {
  const rule = SPECIALS.find((s) => s.id === id);
  return rule && 'minTech' in rule ? rule.minTech : SPECIAL_MIN_TECH;
};
export type SpecialId = (typeof SPECIALS)[number]['id'];
export const SPECIAL_MIN_TECH = 5;

/** The bounty board (F.6): wanted pirates pay this many times their tier's bounty. */
export const WANTED_BOUNTY_MULT = 10;
/** Chance (percent) a wanted pirate is met on a jump to where they were last seen, or within WANTED_NEAR squares of it. */
export const WANTED_AT_PCT = 50;
export const WANTED_NEAR_PCT = 15;
export const WANTED_NEAR = 4;

export interface PirateTier {
  name: string;
  hull: number;
  power: number;
  shield: number;
  bounty: number;
  /** The planet's pirate strength must be at least this for this kind to turn up. */
  minStrength: number;
}
export const PIRATE_TIERS: readonly PirateTier[] = [
  { name: 'Scrappy pirate', hull: 60, power: 15, shield: 0, bounty: 10, minStrength: 0 },
  { name: 'Pirate raider', hull: 100, power: 25, shield: 50, bounty: 25, minStrength: 3 },
  { name: 'Pirate captain', hull: 140, power: 35, shield: 100, bounty: 50, minStrength: 6 },
];

/** A fight lasts at most this many rounds. */
export const FIGHT_ROUNDS = 6;
/** One laser point does this much damage to a hull. */
export const LASER_DAMAGE_MULT = 3;
/** A pirate shot does its power times this percent (then 50 to 100 percent of that, at random). */
export const PIRATE_DAMAGE_PCT = 45;
/** A wrong laser answer does this percent of a full shot. */
export const WRONG_SHOT_PCT = 50;
/** Raising the shields cuts this percent off this round's damage. */
export const SHIELD_UP_CUT_PCT = 50;
/** When the pirates win, they take this percent of each kind of cargo you carry. */
export const PIRATE_LOOT_PCT = 40;
/** Customs take banned goods and charge this base fine plus this much per unit taken. */
export const CUSTOMS_FINE_PER_UNIT = 2;
export const CUSTOMS_FINE_BASE = 5;

/** A friendly trader's deal is this much better or worse than the planet's price (percent). */
export const TRADER_GOOD_PCT = 12;
export const TRADER_BAD_PCT = 8;

// ---------------------------------------------------------------------------------------------
// Sim defaults
// ---------------------------------------------------------------------------------------------
/** The chance a pupil's focus answer is right, for the simulator. */
export const SIM_MATHS_RATE = 0.7;

// ---------------------------------------------------------------------------------------------
// The school's shared market (stage T.4; docs/TRADER-PLAN.md, section 8). Pushes are in hundredths of a percent.
// ---------------------------------------------------------------------------------------------
/** Selling a whole normal day's stock of a good (its `stock` above) pushes that planet's price down this much; buying pushes it up. */
export const MARKET_FULL_STOCK_BP = 2500;
/**
 * The market is as deep as the school is big: each pupil's push is divided by the number of pupils who played in the last
 * week (at least this many), so a whole school moves a price about as much as one pupil would on their own. School size
 * then doesn't decide how rich pupils get, and a price only moves a lot when a big share of the school piles in.
 */
export const MARKET_MIN_DEPTH = 5;
/** Days that count towards "played in the last week" for the depth. */
export const MARKET_DEPTH_DAYS = 7;
/** One pupil's trades can move a price at one planet by at most this much in a day (before the depth divides it). */
export const MARKET_PUPIL_CAP_BP = 2000;
/** However many pupils trade, a price stays within this much above or below that day's normal price. */
export const MARKET_CAP_BP = 5000;
/** Each day a push keeps this percent of itself (25 = three quarters of the way back to normal overnight; the simulator found halfway let a crowded price stay low for days). */
export const MARKET_KEEP_PCT = 25;
/**
 * A quiet zone: the first this-much of a push doesn't change the price at all, so ordinary trading spread across the
 * galaxy leaves prices alone and only a real pile-up moves them (a push of 25% with a 10% quiet zone moves the price 15%).
 */
export const MARKET_QUIET_BP = 1200;
/** A price that has moved this much in a day makes the school news. */
export const MARKET_NEWS_BP = 1500;
/** The most news lines shown at once. */
export const NEWS_MAX = 5;
