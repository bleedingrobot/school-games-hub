/**
 * Claw Machine (id `claw`): every tuning number in one place (docs/CLAW-PLAN.md).
 *
 * The claw machine itself (src/games/claw/machine/, from neciszhang's MIT claw3d) has no maths in it. Each go costs one
 * play coin, kept on the server. Maths comes on top, from the pupil's own focus, made and marked by the server (way A):
 * a coin top-up, a Super grip before a drop and a double-stars offer after a catch. A "coin crate" (a visit in the code)
 * is CRATE_QUESTIONS of those moments; finishing one gives points, counts for quests and achievements, and the next
 * moment starts a new crate.
 */

/** Maths moments in one coin crate. */
export const CRATE_QUESTIONS = 5;

/** Points for finishing a crate, plus one for each right answer in it (the hub's 40-a-day cap still applies). */
export const CRATE_POINTS = 2;

/** The longest answer time kept (ms). */
export const MAX_ANSWER_MS = 120_000;

/** Free play coins: the wallet is filled up to this at the start of each NZ day. */
export const DAILY_COINS = 10;

/** Coins for a right answer in a coin top-up, and for a wrong one (so nobody is ever stuck). */
export const COINS_RIGHT = 3;
export const COINS_WRONG = 1;

/** The most coins a wallet can hold. */
export const MAX_COINS = 99;

/**
 * Rarity tiers. A visitor is a limited-time toy: each one stays in every open machine for one week, then leaves (the
 * eight visitors take turns, so one comes back about every two months). A legendary is only in its machine on some days.
 */
export type Rarity = 'common' | 'rare' | 'ultra' | 'legendary' | 'visitor';

export const RARITY_STARS: Record<Rarity, number> = { common: 1, rare: 3, ultra: 6, legendary: 12, visitor: 5 };
/** How often each kind turns up when the machine is filled (relative weights). */
export const RARITY_WEIGHT: Record<Rarity, number> = { common: 30, rare: 12, ultra: 4, legendary: 3, visitor: 9 };
/** Heavier, slippier prizes are harder to hold. */
export const RARITY_SLIP: Record<Rarity, number> = { common: 1, rare: 1.2, ultra: 1.35, legendary: 1.5, visitor: 1.2 };
export const RARITY_WORD: Record<Rarity, string> = {
  common: 'Common', rare: 'Rare', ultra: 'Ultra rare', legendary: 'Legendary', visitor: 'Visitor',
};

export type MachineId = 'bush' | 'ocean' | 'dino' | 'space';

export interface MachineDef {
  id: MachineId;
  name: string;
  emoji: string;
  /** Different everyday toys (commons, rares and ultras, not visitors or legendaries) won before it opens. */
  unlock: number;
}

export const MACHINES: readonly MachineDef[] = [
  { id: 'bush', name: 'Bush Birds', emoji: '🌿', unlock: 0 },
  { id: 'ocean', name: 'Ocean Friends', emoji: '🌊', unlock: 5 },
  { id: 'dino', name: 'Dino Park', emoji: '🦕', unlock: 11 },
  { id: 'space', name: 'Space Station', emoji: '🚀', unlock: 17 },
];

export type ToyKey =
  | 'kiwi' | 'sheep' | 'tui' | 'penguin' | 'pukeko' | 'kea' | 'tuatara' | 'kakapo'
  | 'fish' | 'crab' | 'seal' | 'octopus' | 'turtle' | 'dolphin' | 'orca' | 'whale'
  | 'egg' | 'stego' | 'tricera' | 'ptero' | 'longneck' | 'raptor' | 'trex' | 'dragon'
  | 'star' | 'planet' | 'alien' | 'rocket' | 'robot' | 'bunny' | 'ufo' | 'unicorn'
  | 'santa' | 'partycat' | 'icecream' | 'surfdog' | 'bear' | 'frog' | 'pig' | 'snail';

export interface ToyDef {
  key: ToyKey;
  name: string;
  rarity: Rarity;
  /** The machine it lives in (visitors visit every open machine). */
  machine: MachineId | null;
  scale: number;
  density: number;
  /** Multiplier on the chance of slipping (heavier or slippier toys). */
  slipFactor: number;
  /** Stars for each catch. */
  stars: number;
  /** How often it turns up in the machine. */
  weight: number;
}

const toy = (key: ToyKey, name: string, rarity: Rarity, machine: MachineId | null, scale = 1, density = 1): ToyDef => ({
  key, name, rarity, machine, scale, density,
  slipFactor: RARITY_SLIP[rarity], stars: RARITY_STARS[rarity], weight: RARITY_WEIGHT[rarity],
});

/** Every prize, made for Games Hub in code (the original's dog model had no source listed). */
export const TOYS: readonly ToyDef[] = [
  toy('kiwi', 'Kiwi', 'common', 'bush'),
  toy('sheep', 'Woolly Sheep', 'common', 'bush', 1.02, 0.9),
  toy('tui', 'Tūī', 'common', 'bush', 0.98),
  toy('penguin', 'Little Blue Penguin', 'rare', 'bush', 0.96),
  toy('pukeko', 'Pūkeko', 'rare', 'bush', 1, 1.05),
  toy('kea', 'Kea', 'rare', 'bush', 1.04, 1.2),
  toy('tuatara', 'Tuatara', 'ultra', 'bush', 1.02, 1.25),
  toy('kakapo', 'Golden Kākāpō', 'legendary', 'bush', 1.08, 1.35),
  toy('fish', 'Stripy Fish', 'common', 'ocean'),
  toy('crab', 'Red Crab', 'common', 'ocean', 0.98),
  toy('seal', 'Fur Seal', 'common', 'ocean', 1.02),
  toy('octopus', 'Octopus', 'rare', 'ocean', 1, 1.05),
  toy('turtle', 'Sea Turtle', 'rare', 'ocean', 1.04, 1.15),
  toy('dolphin', 'Hector’s Dolphin', 'rare', 'ocean'),
  toy('orca', 'Orca', 'ultra', 'ocean', 1.05, 1.25),
  toy('whale', 'Moonlight Whale', 'legendary', 'ocean', 1.08, 1.35),
  toy('egg', 'Dino Egg', 'common', 'dino', 0.96),
  toy('stego', 'Stegosaurus', 'common', 'dino', 1.02),
  toy('tricera', 'Triceratops', 'common', 'dino', 1.02),
  toy('ptero', 'Pterosaur', 'rare', 'dino'),
  toy('longneck', 'Longneck', 'rare', 'dino', 1.04, 1.1),
  toy('raptor', 'Baby Raptor', 'rare', 'dino', 0.98),
  toy('trex', 'T. rex', 'ultra', 'dino', 1.05, 1.25),
  toy('dragon', 'Rainbow Dragon', 'legendary', 'dino', 1.08, 1.35),
  toy('star', 'Lucky Star', 'common', 'space', 0.98),
  toy('planet', 'Ringed Planet', 'common', 'space'),
  toy('alien', 'Little Alien', 'common', 'space'),
  toy('rocket', 'Rocket', 'rare', 'space', 1, 1.1),
  toy('robot', 'Robot', 'rare', 'space', 1, 1.15),
  toy('bunny', 'Moon Bunny', 'rare', 'space'),
  toy('ufo', 'Flying Saucer', 'ultra', 'space', 1.05, 1.25),
  toy('unicorn', 'Galaxy Unicorn', 'legendary', 'space', 1.08, 1.35),
  toy('santa', 'Santa Penguin', 'visitor', null),
  toy('partycat', 'Party Cat', 'visitor', null),
  toy('icecream', 'Ice Cream', 'visitor', null),
  toy('surfdog', 'Surf Dog', 'visitor', null),
  toy('bear', 'Pōhutukawa Bear', 'visitor', null),
  toy('frog', 'Summer Frog', 'visitor', null),
  toy('pig', 'Watermelon Pig', 'visitor', null),
  toy('snail', 'Rainbow Snail', 'visitor', null),
];

export const TOY_KEYS = TOYS.map((t) => t.key);
export const isToy = (v: unknown): v is ToyKey => typeof v === 'string' && (TOY_KEYS as string[]).includes(v);
export const toyDef = (k: ToyKey): ToyDef => TOYS.find((t) => t.key === k) as ToyDef;
export const machineToys = (m: MachineId): ToyDef[] => TOYS.filter((t) => t.machine === m);
export const VISITORS = TOYS.filter((t) => t.rarity === 'visitor');
export const LEGENDARIES = TOYS.filter((t) => t.rarity === 'legendary');
/** The everyday toys: the ones that count towards opening machines. */
export const EVERYDAY = TOYS.filter((t) => t.rarity === 'common' || t.rarity === 'rare' || t.rarity === 'ultra');

/** Different everyday toys in an album (what opens the machines). */
export const everydayKinds = (album: Partial<Record<string, number>>): number =>
  EVERYDAY.filter((t) => (album[t.key] ?? 0) > 0).length;

export const machineOpen = (m: MachineId, album: Partial<Record<string, number>>): boolean =>
  everydayKinds(album) >= (MACHINES.find((x) => x.id === m)?.unlock ?? Infinity);

const DAY_MS = 86_400_000;
/** The first visitor's first NZ day (a Monday). Visitors change every Monday. */
export const VISITOR_START = '2026-12-21';
const dayIndex = (day: string): number => Math.floor((Date.parse(`${day}T00:00:00Z`) - Date.parse(`${VISITOR_START}T00:00:00Z`)) / DAY_MS);

/** This NZ day's visitor (YYYY-MM-DD), its last day, and how many days it has left (1 on its last day). */
export function visitorOn(day: string): { toy: ToyDef; lastDay: string; daysLeft: number } {
  const n = Math.max(0, dayIndex(day));
  const week = Math.floor(n / 7);
  const last = new Date(Date.parse(`${VISITOR_START}T00:00:00Z`) + (week * 7 + 6) * DAY_MS).toISOString().slice(0, 10);
  return { toy: VISITORS[week % VISITORS.length], lastDay: last, daysLeft: 7 - (n % 7) };
}

/** The Monday (YYYY-MM-DD) a visitor next arrives, after this NZ day's visitor has left. */
export function nextVisit(key: ToyKey, day: string): string {
  const week = Math.floor(Math.max(0, dayIndex(day)) / 7);
  const place = VISITORS.findIndex((t) => t.key === key);
  const wait = (place - (week % VISITORS.length) + VISITORS.length) % VISITORS.length || VISITORS.length;
  return new Date(Date.parse(`${VISITOR_START}T00:00:00Z`) + (week + wait) * 7 * DAY_MS).toISOString().slice(0, 10);
}

/** Whether a toy can be won on this NZ day (the day before and after count too, for clocks and midnight). */
export function visitorAllowed(key: ToyKey, day: string): boolean {
  const near = [-1, 0, 1].map((d) => new Date(Date.parse(`${day}T00:00:00Z`) + d * DAY_MS).toISOString().slice(0, 10));
  return near.some((d) => visitorOn(d).toy.key === key);
}

/** Whether a machine's legendary is in it on this NZ day: about one day in three, different days for each machine. */
export function legendaryIn(m: MachineId, day: string): boolean {
  const n = dayIndex(day) + 1000;
  const k = MACHINES.findIndex((x) => x.id === m);
  return ((n * 7 + k * 5 + ((n * (k + 3)) >> 2)) % 3) === 0;
}

/** The toys that can turn up in a machine on a NZ day, with their weights. */
export function machinePool(m: MachineId, day: string): ToyDef[] {
  return [
    ...machineToys(m).filter((t) => t.rarity !== 'legendary' || legendaryIn(m, day)),
    visitorOn(day).toy,
  ];
}

/** The three maths moments. */
export const ACTIVITIES = ['coins', 'grip', 'double'] as const;
export type Activity = (typeof ACTIVITIES)[number];
export const isActivity = (v: unknown): v is Activity => typeof v === 'string' && (ACTIVITIES as readonly string[]).includes(v);

export const MOMENT_TITLE: Record<Activity, string> = {
  coins: 'Coin top-up',
  grip: 'Super grip!',
  double: 'Double stars!',
};

export const MOMENT_LINE: Record<Activity, string> = {
  coins: `Answer right for ${COINS_RIGHT} play coins.`,
  grip: 'Answer right and the claw holds tight. This toy can’t slip!',
  double: 'Answer right to double the stars for this toy.',
};
