/**
 * Cuttle Cove's numbers, ranks, rivals and looks (docs/CUTTLE-PLAN.md), all in one place. After changing anything about rivals or
 * the rules run `node scripts/cuttle-sim.mjs`.
 *
 * Pure TypeScript: shared by the page, the live match room and the tests.
 */

// ---- The pack: a real one of 52. A card is a number 0 to 51: clubs A to K, then diamonds, hearts, spades (weakest suit first). ----

export const SUITS = [
  { id: 'clubs', sign: '♣', name: 'clubs' },
  { id: 'diamonds', sign: '♦', name: 'diamonds' },
  { id: 'hearts', sign: '♥', name: 'hearts' },
  { id: 'spades', sign: '♠', name: 'spades' },
] as const;
export const rankOf = (card: number) => card % 13;
export const suitOf = (card: number) => Math.floor(card / 13);
/** What a number card is worth (nothing for a jack, queen or king). */
export const pointsOf = (card: number) => (rankOf(card) < 10 ? rankOf(card) + 1 : 0);

export const [ACE, TWO, THREE, FOUR, FIVE, SIX, SEVEN, EIGHT, NINE, TEN, JACK, QUEEN, KING] = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] as const;

export interface Rank {
  id: string;
  /** In the card's corner. */
  sign: string;
  /** "a 7", "an Ace". */
  a: string;
  /** The sea creature on it. */
  who: string;
  emoji: string;
  /** What its power is called, and does. No power: only ever points. */
  power?: string;
  does?: string;
}
export const RANKS: readonly Rank[] = [
  { id: 'ace', sign: 'A', a: 'an Ace', who: 'Big Wave', emoji: '🌊', power: 'Big Wave', does: 'Washes away every number card on the table. Yours too!' },
  { id: 'two', sign: '2', a: 'a 2', who: 'Snippy Crab', emoji: '🦀', power: 'Snip', does: 'Snips one of their helper cards. Or save it, and snip a trick they play.' },
  { id: 'three', sign: '3', a: 'a 3', who: 'Fishing Pelican', emoji: '🎣', power: 'Go fishing', does: 'Take any card you like from the used pile.' },
  { id: 'four', sign: '4', a: 'a 4', who: 'Cheeky Octopus', emoji: '🐙', power: 'Drop two', does: 'They must throw away two cards from their hand.' },
  { id: 'five', sign: '5', a: 'a 5', who: 'Treasure Chest', emoji: '🎁', power: 'Swap', does: 'Throw away one card, then take three new ones.' },
  { id: 'six', sign: '6', a: 'a 6', who: 'Whirlpool', emoji: '🌀', power: 'Whirlpool', does: 'Washes away every helper card on the table. Yours too!' },
  { id: 'seven', sign: '7', a: 'a 7', who: 'Magic Shell', emoji: '🐚', power: 'Magic Shell', does: 'See the top two cards. Play one of them right now.' },
  { id: 'eight', sign: '8', a: 'an 8', who: 'Fish in Glasses', emoji: '🤓', power: 'Glasses', does: 'While it stays on the table, you can see their cards.' },
  { id: 'nine', sign: '9', a: 'a 9', who: 'Bouncy Dolphin', emoji: '🐬', power: 'Bounce', does: 'Bounces one of their cards back to the top of the pack.' },
  { id: 'ten', sign: '10', a: 'a 10', who: 'Great Blue Whale', emoji: '🐋' },
  { id: 'jack', sign: 'J', a: 'a Jack', who: 'Pirate Parrot', emoji: '🦜', power: 'Steal', does: 'Steals one of their number cards and its points.' },
  { id: 'queen', sign: 'Q', a: 'a Queen', who: 'Jellyfish Queen', emoji: '🪼', power: 'Guard', does: 'Guards your other cards. They can’t be stolen, snipped or bounced.' },
  { id: 'king', sign: 'K', a: 'a King', who: 'Seal King', emoji: '🦭', power: 'Fewer points', does: 'You need fewer points to win.' },
];
/** Ranks played as a trick: used once, then gone. The rest of the powers (8, J, Q, K) are helpers that stay on the table. */
export const TRICKS: readonly number[] = [ACE, TWO, THREE, FOUR, FIVE, SIX, SEVEN, NINE];
export const HELPERS: readonly number[] = [EIGHT, JACK, QUEEN, KING];

/** Points to win, with 0, 1, 2, 3 or 4 kings. */
export const GOALS: Record<number, readonly [number, number, number, number, number]> = {
  21: [21, 14, 10, 5, 0],
  28: [28, 20, 14, 7, 0],
};
export const MOST_HAND = 8;
/** Cards to start: whoever goes first, the other. */
export const FIRST_HAND = [5, 6] as const;

// ---- Time ----

/** A friend's turn, and how long to answer a trick or throw cards away. No clock against the computer. */
export const TURN_MS = 45_000;
export const ANSWER_MS = 12_000;
export const DROP_MS = 25_000;
/** How long a trick is shown before it works, and the breath between turns. */
export const TRICK_MS = 1700;
export const REST_MS = 850;
/** The computer's thinking time for a move. */
export const THINK_MS = 1300;

// ---- Questions and pearls ----

/** A question break before the first turn and after every so many turns each. */
export const ROUNDS_A_BREAK = 4;
export const SOLO_BREAK_MS = 600_000;
export const MOST_PEARLS = 6;
export const POWERS = {
  /** Take a card and still have your turn. Once a turn. */
  extra: { cost: 1 },
  /** See their hand until your turn ends. */
  peek: { cost: 1 },
  /** One of your cards on the table is safe from the next thing that would take it. */
  bubble: { cost: 2 },
} as const;

// ---- Seas and rivals ----

export interface Sea { id: string; name: string; about: string; goal: 21 | 28; pearls: number; open: boolean }
export const SEAS: readonly Sea[] = [
  { id: 'shallows', name: 'Sandy Shallows', about: 'Learn the cards, a few at a time.', goal: 21, pearls: 0, open: false },
  { id: 'kelp', name: 'Kelp Forest', about: 'More tricks to learn.', goal: 21, pearls: 0, open: false },
  { id: 'coral', name: 'Coral City', about: 'The whole pack of cards.', goal: 21, pearls: 0, open: false },
  { id: 'wreck', name: 'Old Shipwreck', about: 'Treasure! You both start with 3 pearls.', goal: 21, pearls: 3, open: false },
  { id: 'ice', name: 'Frosty Sea', about: 'A longer game: first to 28 points.', goal: 28, pearls: 0, open: false },
  { id: 'deep', name: 'The Deep', about: 'Lantern fish light up both hands. No secrets!', goal: 21, pearls: 0, open: true },
];

/** Every rank with its power on. */
export const ALL_RANKS: readonly number[] = RANKS.map((_, i) => i);
const LEARNING: readonly (readonly number[])[] = [[], [KING], [JACK], [QUEEN, ACE], [TWO], [THREE, SIX], [FIVE, NINE], [EIGHT, FOUR], [SEVEN]];
/** The powers in play against a rival: the first nine each bring one or two new ones. */
export const powersAt = (rival: number): readonly number[] => LEARNING.slice(0, rival + 1).flat();
/** The ones a rival brings in for the first time. */
export const newPowers = (rival: number): readonly number[] => LEARNING[rival] ?? [];

export interface Rival {
  name: string;
  emoji: string;
  sea: number;
  /** 0 to 1: how well the computer plays, and how often it wins pearls. */
  skill: number;
  good: number;
  hello: string;
  /** Extra cards in its first hand. */
  head?: number;
  /** For the third star: win in this many turns or fewer. */
  turns: number;
}
const r = (sea: number, name: string, emoji: string, skill: number, good: number, turns: number, hello: string, head = 0): Rival => ({ name, emoji, sea, skill, good, hello, head, turns });
export const RIVALS: readonly Rival[] = [
  r(0, 'Pippa Prawn', '🦐', 0, 0.3, 6, 'I only know my numbers. Want to play?'),
  r(0, 'Clicky Crab', '🦀', 0.06, 0.35, 6, 'I found a King in a rock pool!'),
  r(0, 'Otto Otter', '🦦', 0.12, 0.35, 6, 'Jacks are cheeky, just like me.'),
  r(0, 'Puff', '🐡', 0.18, 0.4, 7, 'Mind my Queen. She’s prickly!'),
  r(1, 'Gulpy Gull', '🐦', 0.24, 0.4, 7, 'Snip, snap! Watch out for my 2s.'),
  r(1, 'Turbo Turtle', '🐢', 0.28, 0.45, 7, 'I’m slow, but I’m very sneaky.'),
  r(1, 'Splash', '🐬', 0.32, 0.45, 7, 'Boing! I love a good bounce.'),
  r(1, 'Lady Lobster', '🦞', 0.38, 0.5, 7, 'Put your glasses on, dear.'),
  r(2, 'Finn', '🐠', 0.42, 0.5, 7, 'My shell is full of surprises!'),
  r(2, 'Coco Clam', '🦪', 0.46, 0.5, 7, 'I hardly ever open up.'),
  r(2, 'Stretch', '🦩', 0.5, 0.55, 7, 'I can see your cards from up here. Joking!'),
  r(2, 'Professor Inky', '🐙', 0.56, 0.55, 7, 'Eight arms, eight cards. Perfect!'),
  r(3, 'Polly Peg', '🦜', 0.56, 0.6, 7, 'Pieces of eight! Pieces of eight!'),
  r(3, 'Barnaby Rat', '🐀', 0.6, 0.6, 7, 'Finders keepers with the pearls.'),
  r(3, 'Jelly Belle', '🪼', 0.64, 0.6, 7, 'Wibble wobble, you’re in trouble!'),
  r(3, 'Old Snapper', '🐊', 0.7, 0.65, 7, 'This ship is mine. So is this game.'),
  r(4, 'Penny Penguin', '🐧', 0.7, 0.65, 9, 'Slide right in!'),
  r(4, 'Bruno Bear', '🐻‍❄️', 0.74, 0.65, 9, 'Brrr. Let’s warm up with a game.'),
  r(4, 'Hoot', '🦉', 0.78, 0.7, 9, 'Whooo wants to play me?'),
  r(4, 'Big Blue', '🐳', 0.82, 0.7, 9, 'Tens are my favourite. Big ones!'),
  r(5, 'Lumi', '🐟', 0.84, 0.7, 7, 'I’ll leave the light on for you.'),
  r(5, 'Sharky Mark', '🦈', 0.9, 0.75, 7, 'I never bite. I just win.'),
  r(5, 'Old Nessie', '🦕', 0.95, 0.75, 7, 'I’ve played this for a hundred years.'),
  r(5, 'Captain Inkwell', '🦑', 1, 0.8, 7, 'You found the best card player in the sea.', 1),
];
/** Rivals open on day one, and new ones an NZ day after that. */
export const RIVALS_OPEN = 3;
export const NEW_RIVALS_A_DAY = 1;
/** The second star: win while they have fewer than this many points. */
export const LOW_STAR = 8;
/** After losing to a rival, they are easier next time (up to this often): they play worse, and you start with pearls. */
export const MOST_HELP = 3;
export const HELP = { skill: 0.28, pearls: 1 };
/** Who plays for a friend whose wifi dropped. */
export const STAND_IN = { skill: 0.45, good: 0.5 };

// ---- The Deep Dive: rival after rival, deeper and deeper, until the air runs out ----

export const AIR = 2;
export const MOST_AIR = 3;
export const METRES = 100;
/** How a rival at that dive plays (the first dive is 1), and which sea it's in. */
export function diveAt(dive: number): { sea: number; skill: number; good: number; head: number } {
  return { sea: 2 + ((dive - 1) % 4), skill: Math.min(1, 0.02 + dive * 0.09), good: Math.min(0.85, 0.35 + dive * 0.05), head: dive > 14 ? 2 : dive > 9 ? 1 : 0 };
}

// ---- Looks ----

/** `stars`: how many rival stars win it (none: yours from the start). */
export interface Look { id: string; name: string; stars?: number }
export const BACKS: readonly (Look & { a: string; b: string; emoji: string })[] = [
  { id: 'wave', name: 'Waves', a: '#1f7fb8', b: '#4fb4dd', emoji: '🌊' },
  { id: 'coral', name: 'Coral', a: '#d9506a', b: '#f28a8f', emoji: '🪸' },
  { id: 'crab', name: 'Crabs', stars: 5, a: '#c2492f', b: '#ec8a4c', emoji: '🦀' },
  { id: 'turtle', name: 'Turtles', stars: 11, a: '#2f8a55', b: '#6cc07a', emoji: '🐢' },
  { id: 'star', name: 'Starfish', stars: 18, a: '#d98a12', b: '#f7c544', emoji: '⭐' },
  { id: 'jelly', name: 'Jellyfish', stars: 27, a: '#8a49b8', b: '#c58be0', emoji: '🪼' },
  { id: 'pirate', name: 'Treasure', stars: 38, a: '#5b3a1e', b: '#a0733c', emoji: '🗝️' },
  { id: 'shark', name: 'Sharks', stars: 50, a: '#33475f', b: '#6b86a6', emoji: '🦈' },
  { id: 'ink', name: 'Golden Ink', stars: 62, a: '#1c1440', b: '#e0a81e', emoji: '🦑' },
];
export const TABLES: readonly (Look & { a: string; b: string })[] = [
  { id: 'lagoon', name: 'Lagoon', a: '#1b8a94', b: '#0c4f66' },
  { id: 'sand', name: 'Beach', stars: 8, a: '#b98545', b: '#7c5226' },
  { id: 'kelp', name: 'Kelp', stars: 14, a: '#2f7d4d', b: '#174a34' },
  { id: 'reef', name: 'Reef', stars: 22, a: '#b04a78', b: '#6c2454' },
  { id: 'night', name: 'Midnight', stars: 32, a: '#3a3f8c', b: '#191a4d' },
  { id: 'gold', name: 'Treasure', stars: 56, a: '#a8791a', b: '#5e3f0c' },
];
