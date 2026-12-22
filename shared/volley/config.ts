/**
 * Blobby Beach Volley's numbers (docs/VOLLEY-PLAN.md): the four beaches, the Beach Tour's rivals and the looks to win. The match
 * rules (duo.ts), the screens and the words all read them here.
 */

/** Points to win a friends' match (two ahead, or MOST_EXTRA more). */
export const FRIEND_POINTS = 7;
/** A close match stops here: this many over the target wins even if only one ahead. */
export const MOST_EXTRA = 3;
/** A question break comes after this many points have been played, then after every BREAK_EVERY more. */
export const FIRST_BREAK = 3;
export const BREAK_EVERY = 5;
export const START_STARS = 1;
export const MOST_STARS = 5;
/** Big Blob: how long it lasts (seconds of play) and how much bigger. */
export const BIG_SECONDS = 8;
export const BIG_SIZE = 1.4;
/** King of the Beach: points you may lose. */
export const HEARTS = 3;

export interface Beach {
  id: string;
  name: string;
  /** What is different here, in a few words. */
  twist: string;
  gravity: number;
  /** How fast blobs fall, and jump. */
  blobGravity: number;
  jump: number;
  /** The strongest wind (0: none). It is set anew for each point. */
  wind: number;
  ball: number;
}

export const BEACHES: readonly Beach[] = [
  { id: 'bay', name: 'Sunny Bay', twist: 'Blue sky, soft sand', gravity: 950, blobGravity: 2400, jump: 940, wind: 0, ball: 20 },
  { id: 'windy', name: 'Windy Point', twist: 'The wind pushes the ball', gravity: 950, blobGravity: 2400, jump: 940, wind: 170, ball: 20 },
  { id: 'big', name: 'Big Ball Cove', twist: 'A giant beach ball', gravity: 820, blobGravity: 2400, jump: 940, wind: 0, ball: 34 },
  { id: 'moon', name: 'Moon Beach', twist: 'Everything floats', gravity: 600, blobGravity: 1500, jump: 830, wind: 0, ball: 22 },
];

/** How a blob looks: numbers into COLOURS, HATS and BALLS. */
export interface Look {
  c: number;
  h: number;
  b: number;
}

export interface Rival {
  name: string;
  beach: number;
  /** 0 (just learning) to 1 (nearly perfect); a little under 0 is gentler still. */
  skill: number;
  points: number;
  size: number;
  /** Stars it starts with, for its own Super Smashes. */
  stars: number;
  look: Look;
  boss?: true;
}

/** The Beach Tour: six rivals on each beach, the last one a boss. Colours and hats are places in the lists below. */
export const RIVALS: readonly Rival[] = [
  { name: 'Pip', beach: 0, skill: -0.25, points: 5, size: 1, stars: 0, look: { c: 1, h: 0, b: 0 } },
  { name: 'Dot', beach: 0, skill: -0.1, points: 5, size: 1, stars: 0, look: { c: 2, h: 1, b: 0 } },
  { name: 'Squish', beach: 0, skill: 0.02, points: 5, size: 1, stars: 0, look: { c: 3, h: 2, b: 0 } },
  { name: 'Bubbles', beach: 0, skill: 0.12, points: 5, size: 1, stars: 1, look: { c: 4, h: 0, b: 0 } },
  { name: 'Mango', beach: 0, skill: 0.2, points: 7, size: 1, stars: 1, look: { c: 5, h: 3, b: 0 } },
  { name: 'King Crumb', beach: 0, skill: 0.16, points: 7, size: 1.35, stars: 2, look: { c: 6, h: 11, b: 0 }, boss: true },
  { name: 'Breezy', beach: 1, skill: 0.18, points: 5, size: 1, stars: 0, look: { c: 7, h: 4, b: 0 } },
  { name: 'Kite', beach: 1, skill: 0.25, points: 5, size: 1, stars: 1, look: { c: 2, h: 5, b: 0 } },
  { name: 'Puff', beach: 1, skill: 0.32, points: 5, size: 1.1, stars: 1, look: { c: 4, h: 6, b: 0 } },
  { name: 'Gusty', beach: 1, skill: 0.38, points: 7, size: 1, stars: 1, look: { c: 1, h: 7, b: 0 } },
  { name: 'Feather', beach: 1, skill: 0.44, points: 7, size: 0.9, stars: 2, look: { c: 5, h: 8, b: 0 } },
  { name: 'Captain Gale', beach: 1, skill: 0.38, points: 7, size: 1.3, stars: 3, look: { c: 3, h: 9, b: 0 }, boss: true },
  { name: 'Coco', beach: 2, skill: 0.4, points: 5, size: 1, stars: 1, look: { c: 6, h: 3, b: 0 } },
  { name: 'Splash', beach: 2, skill: 0.46, points: 5, size: 1, stars: 1, look: { c: 1, h: 10, b: 0 } },
  { name: 'Wobble', beach: 2, skill: 0.52, points: 7, size: 1.15, stars: 1, look: { c: 2, h: 6, b: 0 } },
  { name: 'Papaya', beach: 2, skill: 0.57, points: 7, size: 1, stars: 2, look: { c: 5, h: 1, b: 0 } },
  { name: 'Zoom', beach: 2, skill: 0.62, points: 7, size: 0.9, stars: 2, look: { c: 7, h: 2, b: 0 } },
  { name: 'Big Bongo', beach: 2, skill: 0.62, points: 7, size: 1.4, stars: 3, look: { c: 4, h: 4, b: 0 }, boss: true },
  { name: 'Twinkle', beach: 3, skill: 0.52, points: 5, size: 1, stars: 1, look: { c: 7, h: 7, b: 0 } },
  { name: 'Comet', beach: 3, skill: 0.58, points: 5, size: 1, stars: 2, look: { c: 3, h: 5, b: 0 } },
  { name: 'Floaty', beach: 3, skill: 0.64, points: 7, size: 1.1, stars: 2, look: { c: 4, h: 8, b: 0 } },
  { name: 'Orbit', beach: 3, skill: 0.7, points: 7, size: 1, stars: 2, look: { c: 6, h: 9, b: 0 } },
  { name: 'Nova', beach: 3, skill: 0.76, points: 7, size: 1, stars: 3, look: { c: 2, h: 10, b: 0 } },
  { name: 'The Moon Blob', beach: 3, skill: 0.78, points: 7, size: 1.35, stars: 4, look: { c: 8, h: 11, b: 0 }, boss: true },
];

/** Open from the start; after them, this many new rivals can be beaten each day (Unlimited today lifts it). */
export const OPEN_RIVALS = 3;
export const NEW_RIVALS_A_DAY = 1;
/** Each loss to a rival makes it this much gentler next time, up to EASE_MOST times. */
export const EASE = 0.09;
export const EASE_MOST = 5;
/** The gentlest the computer ever plays. */
export const GENTLEST = -0.4;

export interface Colour {
  name: string;
  body: string;
  dark: string;
  light: string;
  cost: number;
}
export const COLOURS: readonly Colour[] = [
  { name: 'Orange', body: '#f97b45', dark: '#c94a22', light: '#ffc09a', cost: 0 },
  { name: 'Sky', body: '#48a6f5', dark: '#2467ad', light: '#a9d8ff', cost: 0 },
  { name: 'Lime', body: '#7ccb3f', dark: '#46871c', light: '#c9f09b', cost: 0 },
  { name: 'Pink', body: '#f76fae', dark: '#b93775', light: '#ffc0de', cost: 0 },
  { name: 'Grape', body: '#9a6cf0', dark: '#5f36b0', light: '#d3bdff', cost: 40 },
  { name: 'Lemon', body: '#f8c927', dark: '#b88405', light: '#fff0a3', cost: 60 },
  { name: 'Cherry', body: '#e5484d', dark: '#9c1f2a', light: '#ffaaa6', cost: 90 },
  { name: 'Mint', body: '#35c9a5', dark: '#138068', light: '#aef2dd', cost: 130 },
  { name: 'Moonlight', body: '#c9d4ee', dark: '#7a87b3', light: '#ffffff', cost: 260 },
];

export interface Prize {
  name: string;
  cost: number;
}
export const HATS: readonly Prize[] = [
  { name: 'No hat', cost: 0 },
  { name: 'Sunglasses', cost: 30 },
  { name: 'Sun hat', cost: 50 },
  { name: 'Flower', cost: 70 },
  { name: 'Sweatband', cost: 90 },
  { name: 'Cap', cost: 110 },
  { name: 'Snorkel', cost: 140 },
  { name: 'Party hat', cost: 170 },
  { name: 'Bunny ears', cost: 200 },
  { name: 'Pirate hat', cost: 240 },
  { name: 'Shark fin', cost: 290 },
  { name: 'Crown', cost: 400 },
];
export const BALLS: readonly Prize[] = [
  { name: 'Beach ball', cost: 0 },
  { name: 'Watermelon', cost: 80 },
  { name: 'Kiwi slice', cost: 120 },
  { name: 'Rainbow', cost: 180 },
  { name: 'Donut', cost: 230 },
  { name: 'Little planet', cost: 320 },
];
/** Looks that cost shells (and one right answer each). */
export const LOOKS_TO_WIN = [...COLOURS, ...HATS, ...BALLS].filter((l) => l.cost > 0).length;

/** Shells: for each point won, and for winning. King of the Beach pays for at most KING_SHELL_GOES goes a day. */
export const SHELLS_POINT = 1;
export const SHELLS_WIN = 5;
export const KING_SHELL_MOST = 15;
export const KING_SHELL_GOES = 5;

/** What the match is about: the rules' `setup`. */
export type Setup = { m: 'tour'; n: number; e: number } | { m: 'king' } | { m: 'duo'; b: number };

const whole = (v: unknown, most: number): number => (typeof v === 'number' && Number.isInteger(v) && v >= 0 && v <= most ? v : 0);

/** The setup came from a device: anything odd becomes a match on Sunny Bay. */
export function readSetup(raw: unknown): Setup {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  if (r.m === 'tour') return { m: 'tour', n: whole(r.n, RIVALS.length - 1), e: whole(r.e, EASE_MOST) };
  if (r.m === 'king') return { m: 'king' };
  return { m: 'duo', b: whole(r.b, BEACHES.length - 1) };
}

export function readLook(raw: unknown): Look {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  return { c: whole(r.c, COLOURS.length - 1), h: whole(r.h, HATS.length - 1), b: whole(r.b, BALLS.length - 1) };
}

/** King of the Beach: who is over the net after this many points, and how good they are. */
export const kingSkill = (won: number): number => Math.min(1, -0.15 + won * 0.04);
export const kingBeach = (won: number): number => Math.floor(won / 6) % BEACHES.length;
export const kingLook = (won: number): Look => ({ c: 1 + (Math.floor(won / 3) % (COLOURS.length - 1)), h: (Math.floor(won / 3) * 5) % HATS.length, b: 0 });
