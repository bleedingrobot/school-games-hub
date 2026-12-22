/** Every number, page, rival and prize in Doodle Dash (docs/DOODLEDASH-PLAN.md). The words are in words.ts. */

/** What a page does to your drawing. All of it happens on your own screen; Nib always sees the ink itself. */
export type Twist = 'plain' | 'fade' | 'rock' | 'line' | 'mirror';
export type PageId = 'scrap' | 'vanish' | 'wobbly' | 'oneline' | 'mirror' | 'lab';

export interface Page {
  id: PageId;
  name: string;
  about: string;
  /** Null: a different one for each word. */
  twist: Twist | null;
  /** The page's colours: paper, and the desk behind it. */
  paper: string;
  desk: string;
}
export const PAGES: readonly Page[] = [
  { id: 'scrap', name: 'Scrap Paper', about: 'A plain page. Just draw!', twist: 'plain', paper: '#fffdf4', desk: '#3f6fd8' },
  { id: 'vanish', name: 'Vanishing Ink', about: 'Your lines fade away, but Nib remembers them.', twist: 'fade', paper: '#f1ecff', desk: '#6a4bb8' },
  { id: 'wobbly', name: 'Wobbly Desk', about: 'The page rocks from side to side.', twist: 'rock', paper: '#fff3df', desk: '#c25a17' },
  { id: 'oneline', name: 'One-Line Lane', about: 'The pen never lifts. It all joins up!', twist: 'line', paper: '#eafbe9', desk: '#23804a' },
  { id: 'mirror', name: 'Mirror Lake', about: 'Go left and your pen goes right.', twist: 'mirror', paper: '#e6f7fb', desk: '#157a94' },
  { id: 'lab', name: 'Nib’s Lab', about: 'A new surprise with every word.', twist: null, paper: '#ffeef4', desk: '#b8326e' },
];
export const pageOf = (id: unknown): Page => PAGES.find((p) => p.id === id) ?? PAGES[0];
export const TWISTS: readonly Twist[] = ['plain', 'fade', 'rock', 'line', 'mirror'];

/** Words in a match, and the two extra ones at most if it's level. */
export const WORDS_IN = { friend: 6, solo: 4 } as const;
export const MAX_EXTRA = 2;
/** A question break comes before the first word and every second one after. */
export const BREAK_EVERY = 2;

/** Times in ms. */
export const TIME = {
  /** The word is shown before the pens work. */
  ready: 3000,
  draw: 20_000,
  /** What's left for the other one after Nib gets the first drawing. */
  closing: 6000,
  /** Both drawings are shown. */
  show: 5000,
  /** Nib never says yes sooner than this. */
  soonest: 700,
  /** Slow wifi: a drawing is timed by its own device, up to this much before the room heard. */
  lag: 800,
  splat: 3000,
  peek: 3500,
} as const;

/** Points: first guessed, guessed second. The last word is worth double. */
export const FIRST = 3;
export const SECOND = 1;
/** Quick: guessed within this long. */
export const QUICK_MS = 5000;

/** Tricks bought with pots of ink (won in the question breaks), once each a word. */
export type Trick = 'peek' | 'kind' | 'splat';
export const TRICKS: readonly Trick[] = ['peek', 'kind', 'splat'];
export const MAX_POTS = 9;

/** The Marathon: one pupil, word after word, a little less time for each. */
export const MARATHON = { hearts: 3, firstMs: 20_000, lessMs: 400, leastMs: 8000, breakEvery: 5, most: 100 } as const;

/** Rivals open to start with, then this many new ones each NZ day. */
export const OPEN_AT_START = 3;
export const NEW_RIVALS_A_DAY = 1;

export const PENS = ['navy', 'red', 'green', 'orange', 'purple', 'pink', 'teal', 'gold', 'chocolate', 'lime', 'sky', 'berry', 'dotty', 'fire', 'ocean', 'sparkle', 'rainbow'] as const;
export type Pen = (typeof PENS)[number];
/** Two or more colours run along the line. */
export const PEN_COLOURS: Record<Pen, readonly string[]> = {
  navy: ['#1d2a5c'], red: ['#d62f2f'], green: ['#1f8a46'], orange: ['#d9630a'], purple: ['#7a3fc4'], pink: ['#d9348a'], teal: ['#0d7f86'], gold: ['#a87400'],
  chocolate: ['#6d3d1f'], lime: ['#578a00'], sky: ['#1a7fd4'], berry: ['#96205d'], dotty: ['#1d2a5c', '#d9348a'], fire: ['#d62f2f', '#e06a00', '#c99000'],
  ocean: ['#0d7f86', '#1a7fd4', '#3b3fb0'], sparkle: ['#a87400', '#d9348a', '#7a3fc4'], rainbow: ['#d62f2f', '#e06a00', '#b58900', '#1f8a46', '#1a7fd4', '#7a3fc4'],
};
export const HATS = ['none', 'party', 'beanie', 'bow', 'chef', 'crown', 'flower', 'wizard', 'propeller'] as const;
export type Hat = (typeof HATS)[number];
export const HAT_NAMES: Record<Hat, string> = { none: 'No hat', party: 'Party hat', beanie: 'Beanie', bow: 'Big bow', chef: 'Chef’s hat', crown: 'Crown', flower: 'Flower', wizard: 'Wizard hat', propeller: 'Propeller cap' };

/** A pupil's own look: their pen, and what their Nib wears. */
export interface Look { pen: Pen; hat: Hat }

export interface Rival {
  name: string;
  page: PageId;
  says: string;
  /** About how long they take over a drawing, in ms, how often Nib gets it, and how often they splat you. */
  ms: number;
  sure: number;
  splat: number;
  /** How good their maths is (their own pots). */
  good: number;
  /** The hardest words used (1 to 3). */
  words: 1 | 2 | 3;
  /** Their body: colour and shape (0 to 3). */
  colour: string;
  shape: 0 | 1 | 2 | 3;
  gift: { pen: Pen } | { hat: Exclude<Hat, 'none'> };
}

const r = (name: string, page: PageId, says: string, ms: number, sure: number, splat: number, words: 1 | 2 | 3, colour: string, shape: 0 | 1 | 2 | 3, gift: Rival['gift']): Rival =>
  ({ name, page, says, ms, sure, splat, good: 0.55 + sure * 0.2, words, colour, shape, gift });

export const RIVALS: readonly Rival[] = [
  r('Blot', 'scrap', 'Hello! I drew a potato. It was meant to be a cat.', 17000, 0.6, 0, 1, '#5b8def', 0, { pen: 'green' }),
  r('Squiggle', 'scrap', 'I only know how to wiggle!', 16000, 0.65, 0, 1, '#ef7a5b', 1, { pen: 'orange' }),
  r('Dot', 'scrap', 'Everything starts with a dot. That’s me!', 15000, 0.7, 0.1, 1, '#4fb477', 2, { hat: 'party' }),
  r('Smudge', 'scrap', 'Oops. I leaned on it. Again.', 14500, 0.72, 0.2, 1, '#8d7bd1', 3, { pen: 'purple' }),
  r('Wisp', 'vanish', 'Now you see it. Now you don’t!', 15000, 0.7, 0.1, 1, '#a48be0', 1, { pen: 'pink' }),
  r('Puff', 'vanish', 'My best drawings just float away.', 14500, 0.72, 0.15, 1, '#e08bc3', 0, { hat: 'beanie' }),
  r('Misty', 'vanish', 'Draw it before you forget it!', 14000, 0.74, 0.2, 2, '#7fb0c9', 2, { pen: 'teal' }),
  r('Fader', 'vanish', 'What was I drawing? No idea!', 13500, 0.76, 0.25, 2, '#7d86d9', 3, { pen: 'chocolate' }),
  r('Jelly', 'wobbly', 'Wobble, wobble, wobble!', 14000, 0.72, 0.15, 2, '#e8637a', 0, { pen: 'lime' }),
  r('Bop', 'wobbly', 'I draw to the beat!', 13500, 0.75, 0.2, 2, '#f0a02e', 2, { hat: 'bow' }),
  r('Teeter', 'wobbly', 'Whoa! Hold the table still!', 13000, 0.77, 0.25, 2, '#5aa9a0', 1, { pen: 'sky' }),
  r('Captain Wobbles', 'wobbly', 'Storms ahead! Grab your pencil!', 12500, 0.8, 0.3, 2, '#c4574a', 3, { hat: 'chef' }),
  r('Loop', 'oneline', 'Round and round and round I go.', 13500, 0.74, 0.2, 2, '#4d9f5b', 0, { pen: 'berry' }),
  r('Yo-Yo', 'oneline', 'Up, down, and never let go!', 13000, 0.76, 0.25, 2, '#d8762f', 2, { pen: 'gold' }),
  r('Noodle', 'oneline', 'I’m just one long line myself.', 12500, 0.78, 0.3, 2, '#d9b13b', 1, { hat: 'flower' }),
  r('Springy', 'oneline', 'Boing! Did I miss a bit?', 12000, 0.8, 0.3, 2, '#6d8fe0', 3, { pen: 'dotty' }),
  r('Flip', 'mirror', 'I’m left handed. Or am I?', 12500, 0.78, 0.25, 2, '#3fa3bd', 0, { pen: 'red' }),
  r('Echo', 'mirror', 'Draw it! Draw it! Draw it!', 12000, 0.8, 0.3, 2, '#7f6fd0', 1, { hat: 'propeller' }),
  r('Otto', 'mirror', 'My name is the same both ways!', 11500, 0.82, 0.3, 3, '#e0705f', 2, { pen: 'ocean' }),
  r('Ripple', 'mirror', 'Look in the lake. It’s your best side.', 11000, 0.83, 0.35, 3, '#3f8f86', 3, { hat: 'crown' }),
  r('Gizmo', 'lab', 'I built a robot to draw for me. It ran away.', 11500, 0.82, 0.3, 3, '#e07fae', 2, { pen: 'sparkle' }),
  r('Sprocket', 'lab', 'Beep! Pencil sharpened. Beep!', 11000, 0.84, 0.35, 3, '#8a94a8', 1, { hat: 'wizard' }),
  r('Volt', 'lab', 'I draw as fast as lightning!', 10000, 0.84, 0.4, 3, '#f2b31c', 3, { pen: 'fire' }),
  r('Professor Scribble', 'lab', 'I taught Nib all it knows. Show me what you’ve got!', 9500, 0.88, 0.45, 3, '#b05fc0', 0, { pen: 'rainbow' }),
];

/** Each loss in a row to the same rival gives them this much longer to fumble, at most MAX_EASE times. */
export const EASE_MS = 1500;
export const MAX_EASE = 4;
/** The computer when it stands in for a friend, or in the Lobby's own matches. */
export const STAND_IN = { ms: 13000, sure: 0.75, splat: 0.15, good: 0.7 } as const;
