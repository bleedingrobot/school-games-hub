/**
 * Every number in Sea Battle (docs/SEABATTLE-PLAN.md): the five seas, the 20 captains, the powers pearls buy and the looks to
 * win. The rules are in duo.ts. Pure data: no page, no `src/`.
 */

export interface Sea {
  id: 'bay' | 'coral' | 'lagoon' | 'ice' | 'deep';
  name: string;
  /** Squares along each side. */
  size: number;
  /** The boats each side hides, by length. */
  boats: readonly number[];
  /** Balls each side throws in a volley. */
  balls: number;
  /** Squares nobody can hide on (the same on both seas). */
  rocks: number;
  /** Hidden in each sea: a chest gives pearls to whoever hits it, an octopus squirts ink (one ball fewer next time). */
  chests: number;
  octopuses: number;
  about: string;
}

export const SEAS: readonly Sea[] = [
  { id: 'bay', name: 'Sunny Bay', size: 8, boats: [4, 3, 3, 2], balls: 3, rocks: 0, chests: 0, octopuses: 0, about: 'Calm blue water. Four boats to find.' },
  { id: 'coral', name: 'Coral Cove', size: 8, boats: [4, 3, 3, 2], balls: 3, rocks: 7, chests: 0, octopuses: 0, about: 'No boat can hide on the coral.' },
  { id: 'lagoon', name: 'Treasure Lagoon', size: 8, boats: [4, 3, 3, 2], balls: 3, rocks: 3, chests: 2, octopuses: 0, about: 'Hit a sunken chest to win 2 pearls.' },
  { id: 'ice', name: 'Iceberg Sound', size: 9, boats: [5, 4, 3, 3, 2], balls: 4, rocks: 8, chests: 1, octopuses: 0, about: 'A bigger sea with five boats and lots of ice.' },
  { id: 'deep', name: 'Octopus Deep', size: 9, boats: [5, 4, 3, 3, 2], balls: 4, rocks: 4, chests: 1, octopuses: 2, about: 'Hit an octopus and it squirts ink at you!' },
];

export interface Captain {
  name: string;
  emoji: string;
  sea: number;
  /** How well it hunts, 0 to 1. */
  skill: number;
  /** How often it gets its pearls right, 0 to 1. */
  good: number;
  /** It throws this many balls fewer than you. */
  fewer?: number;
  /** The third star: win in this many volleys. */
  volleys: number;
  hello: string;
}

export const CAPTAINS: readonly Captain[] = [
  { name: 'Pip', emoji: '🐥', sea: 0, skill: 0, good: 0.2, fewer: 1, volleys: 12, hello: 'Is this the right way up?' },
  { name: 'Waddle', emoji: '🐧', sea: 0, skill: 0.03, good: 0.3, fewer: 1, volleys: 12, hello: 'My boat is full of fish.' },
  { name: 'Nibbles', emoji: '🐹', sea: 0, skill: 0.06, good: 0.35, fewer: 1, volleys: 11, hello: 'I hid my snacks and my boats.' },
  { name: 'Big Bill', emoji: '🦆', sea: 0, skill: 0.05, good: 0.3, volleys: 11, hello: 'Quack! That means get ready.' },
  { name: 'Pinch', emoji: '🦀', sea: 1, skill: 0.05, good: 0.4, fewer: 1, volleys: 10, hello: 'I only sail sideways.' },
  { name: 'Bubbles', emoji: '🐠', sea: 1, skill: 0.05, good: 0.35, volleys: 10, hello: 'You will never find me. Blub.' },
  { name: 'Shelly', emoji: '🐢', sea: 1, skill: 0.1, good: 0.4, volleys: 10, hello: 'Slow boats win races. Maybe.' },
  { name: 'Puff', emoji: '🐡', sea: 1, skill: 0.17, good: 0.45, volleys: 9, hello: 'Do not make me go round!' },
  { name: 'Squawk', emoji: '🦜', sea: 2, skill: 0.2, good: 0.4, fewer: 1, volleys: 10, hello: 'Who took my treasure? Squawk!' },
  { name: 'Cheeky', emoji: '🐒', sea: 2, skill: 0.1, good: 0.4, volleys: 10, hello: 'Two chests each. I counted.' },
  { name: 'Whiskers', emoji: '🐱', sea: 2, skill: 0.17, good: 0.45, volleys: 9, hello: 'I hate water. Let’s be quick.' },
  { name: 'Snaps', emoji: '🐊', sea: 2, skill: 0.25, good: 0.5, volleys: 9, hello: 'Smile! I always do.' },
  { name: 'Frosty', emoji: '⛄', sea: 3, skill: 0.1, good: 0.4, fewer: 1, volleys: 11, hello: 'Please do not send warm balls.' },
  { name: 'Flop', emoji: '🦭', sea: 3, skill: 0.15, good: 0.45, volleys: 11, hello: 'I nap on the big one.' },
  { name: 'Honey', emoji: '🐻‍❄️', sea: 3, skill: 0.22, good: 0.5, volleys: 10, hello: 'Brrr. Is it lunch yet?' },
  { name: 'Moby', emoji: '🐳', sea: 3, skill: 0.3, good: 0.5, volleys: 10, hello: 'My boats float on my back.' },
  { name: 'Finn', emoji: '🐬', sea: 4, skill: 0.2, good: 0.5, volleys: 11, hello: 'Click click! I can hear you.' },
  { name: 'Chomp', emoji: '🦈', sea: 4, skill: 0.28, good: 0.5, volleys: 11, hello: 'I brushed all my teeth for this.' },
  { name: 'Dusty', emoji: '👻', sea: 4, skill: 0.36, good: 0.55, volleys: 10, hello: 'Boo! Did you see my boats?' },
  { name: 'Queen Inka', emoji: '🐙', sea: 4, skill: 0.45, good: 0.6, volleys: 10, hello: 'Eight arms. Eight ways to win.' },
];

/** What pearls buy while aiming. */
export const POWERS = {
  ball: { cost: 1, most: 2 },
  dolphin: { cost: 1 },
  big: { cost: 2 },
  bubble: { cost: 2 },
} as const;
export const MOST_PEARLS = 9;
export const CHEST_PEARLS = 2;

/** The first volley comes after a question break, then there is another every this many volleys. */
export const VOLLEYS_A_BREAK = 3;
/** A friends' match runs on these clocks (ms), so nobody waits long. With the computer there is no hurry. */
export const PLACE_MS = 45_000;
export const AIM_MS = 25_000;
/** Once one friend has fired, the other has at most this long. */
export const HURRY_MS = 9000;
/** The question break is this long with the computer. */
export const SOLO_BREAK_MS = 180_000;
/** The good-enough player who steps in for a friend whose wifi drops, and plays the seat to the end. */
export const STAND_IN = { skill: 0.45, good: 0.6 };

/** Each loss to a captain makes it this much easier, up to MOST_HELP losses; from two, it also throws a ball fewer (never under half of yours). */
export const HELP_A_LOSS = 0.25;
export const MOST_HELP = 3;

/** The Long Voyage: rivals one after another, each a bit bigger and cleverer; sunk boats stay sunk. */
export function voyageLeg(leg: number): { sea: number; boats: number[]; skill: number; good: number } {
  const fleets = [[2], [3], [3, 2], [3, 2], [4, 2], [3, 3], [3, 3, 2], [4, 3, 2], [4, 3, 2], [4, 3, 3, 2]];
  return {
    sea: (leg - 1) % 3,
    boats: leg > 14 ? [4, 3, 3, 3, 2] : [...fleets[Math.min(leg, fleets.length) - 1]],
    skill: Math.min(0.95, Math.max(0, leg - 2) * 0.05),
    good: Math.min(0.9, 0.2 + leg * 0.04),
  };
}
export const VOYAGE_FLEET = [4, 3, 3, 2];

/** The first captains are open; after that one new captain can be beaten a day. */
export const CAPTAINS_OPEN = 3;
export const NEW_CAPTAINS_A_DAY = 1;

/** Looks: a paint for the boats, a crew and a splash ball. `win` is the captain who gives it (missing: yours from the start). */
export interface Look {
  name: string;
  win?: number;
}
export const PAINTS: readonly (Look & { hull: string; trim: string; deck: string })[] = [
  { name: 'Lifeboat', hull: '#e8402f', trim: '#ffffff', deck: '#f3c98b' },
  { name: 'Harbour Blue', hull: '#2565c7', trim: '#ffd23f', deck: '#f1d3a2' },
  { name: 'Lime Zest', win: 1, hull: '#5fb832', trim: '#fff3b0', deck: '#f3c98b' },
  { name: 'Bumblebee', win: 4, hull: '#f6b81a', trim: '#2b2b2b', deck: '#ffe9ad' },
  { name: 'Pink Lemonade', win: 7, hull: '#f0609e', trim: '#fff27a', deck: '#ffd9e6' },
  { name: 'Kiwi Black', win: 10, hull: '#23272e', trim: '#ffffff', deck: '#b9c2cc' },
  { name: 'Grape', win: 13, hull: '#7440c9', trim: '#7ff0d5', deck: '#dccbf7' },
  { name: 'Solid Gold', win: 19, hull: '#f2b31c', trim: '#fff6c8', deck: '#ffe07a' },
];
export const CREWS: readonly (Look & { emoji: string })[] = [
  { name: 'Teddies', emoji: '🐻' },
  { name: 'Puppies', emoji: '🐶' },
  { name: 'Ducks', win: 3, emoji: '🦆' },
  { name: 'Frogs', win: 5, emoji: '🐸' },
  { name: 'Turtles', win: 6, emoji: '🐢' },
  { name: 'Monkeys', win: 9, emoji: '🐵' },
  { name: 'Foxes', win: 12, emoji: '🦊' },
  { name: 'Unicorns', win: 15, emoji: '🦄' },
  { name: 'Robots', win: 17, emoji: '🤖' },
];
export const BALLS: readonly (Look & { colour: string; spot: string })[] = [
  { name: 'Water balloon', colour: '#37b6ff', spot: '#c9f0ff' },
  { name: 'Tomato', win: 0, colour: '#ef4130', spot: '#5fb832' },
  { name: 'Custard', win: 2, colour: '#ffd545', spot: '#fff6c8' },
  { name: 'Slime', win: 8, colour: '#6fdc3a', spot: '#d8ffb8' },
  { name: 'Disco ball', win: 11, colour: '#d7a8ff', spot: '#ffffff' },
  { name: 'Snowball', win: 14, colour: '#ffffff', spot: '#bfe6ff' },
  { name: 'Lava lamp', win: 16, colour: '#ff7a1f', spot: '#ffe14d' },
  { name: 'Jelly', win: 18, colour: '#ff4fa3', spot: '#ffd0ea' },
];
