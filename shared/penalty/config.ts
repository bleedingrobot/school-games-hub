/**
 * Penalty Shootout's numbers (docs/PENALTY-PLAN.md): the match, the 20 rivals and their habits, the grounds, what fans cheer
 * for and what there is to wear. Pure data: the live rooms, the page and the tests all read it.
 */
import type { BreakRules } from '../duo/break';

/** The three places to kick or dive, as everyone sees them on the screen. */
export type Spot = 0 | 1 | 2;
export const SPOTS: readonly Spot[] = [0, 1, 2];
/** Giant gloves cover two places: choice 0 is left and middle, 1 is left and right, 2 is middle and right. */
export const GLOVES_COVER: readonly (readonly [Spot, Spot])[] = [[0, 1], [0, 2], [1, 2]];

/** Kicks each before sudden death, then pairs of kicks until one is ahead, then a draw. */
export const KICKS_EACH = 5;
export const SUDDEN_PAIRS = 5;
/** The question break in the middle comes after this many kicks (both teams' together). */
export const HALF_TIME = 6;
/** Time to choose, the first time in each half and after that. Choosing sooner plays sooner. */
export const PICK_MS = 9000;
export const PICK_FIRST_MS = 14_000;
/** How long one kick plays on the screen: the run-up, the flight and the cheer. */
export const KICK_MS = 3300;
/** Against the computer nobody is waiting, so there is plenty of time to think. */
export const SOLO_BREAK: BreakRules = { each: 2, ms: 120_000, longestMs: 180_000, worth: [0, 2, 3] };
/** Power balls a right answer wins (none, one, two right), and the most anyone can hold. */
export const BREAK: BreakRules = { each: 2, ms: 30_000, longestMs: 45_000, worth: [0, 2, 3] };
export const MOST_POWER = 5;

/** Streak Run: hearts, and a question break every so many kicks. */
export const HEARTS = 4;
export const STREAK_BREAK = 8;

export type KickHabit = 'left' | 'middle' | 'right' | 'zigzag' | 'turns' | 'fresh' | 'copy' | 'eyes' | 'fake' | 'mix';
export type DiveHabit = 'left' | 'middle' | 'right' | 'zigzag' | 'turns' | 'follow' | 'fresh' | 'eyes' | 'fake' | 'mix';

export interface Rival {
  name: string;
  animal: Animal;
  shirt: number;
  kicks: KickHabit;
  dives: DiveHabit;
  /** How often they do what their habit says (the rest is a guess), 0 to 1. */
  sure: number;
  /** How often they are right in a question break, and how freely they spend power. */
  maths: number;
  spend: number;
  /** The third star. */
  star: StarGoal;
}

export type StarGoal = 'saves3' | 'by2' | 'rocket' | 'gloves' | 'allspots' | 'clean' | 'plain' | 'perfect';
export const STAR_GOALS: Record<StarGoal, string> = {
  saves3: 'Save 3 kicks',
  by2: 'Win by 2 or more',
  rocket: 'Score with a rocket shot',
  gloves: 'Save one with giant gloves',
  allspots: 'Score left, middle and right',
  clean: 'Save 2 kicks in a row',
  plain: 'Win and use no power',
  perfect: 'Score 4 goals in a match',
};

/** What the scout says about a rival, in a child's words: one line for their kicks, one for their dives. */
export const KICK_TIPS: Record<KickHabit, string> = {
  left: 'Kicks to the left a lot.',
  middle: 'Kicks down the middle a lot.',
  right: 'Kicks to the right a lot.',
  zigzag: 'Kicks left, then right, then left again.',
  turns: 'Kicks left, middle, right, in turn.',
  fresh: 'Hardly ever kicks to the same place twice in a row.',
  copy: 'Copies you! Kicks where you kicked last.',
  eyes: 'Watch the eyes! They look where they will kick.',
  fake: 'Tricky eyes! They look the wrong way when they kick.',
  mix: 'Kicks anywhere. Good luck!',
};
export const DIVE_TIPS: Record<DiveHabit, string> = {
  left: 'Dives to the left a lot.',
  middle: 'Stays in the middle a lot.',
  right: 'Dives to the right a lot.',
  zigzag: 'Dives left, then right, then left again.',
  turns: 'Dives left, middle, right, in turn.',
  follow: 'Dives where you kicked last time.',
  fresh: 'Hardly ever dives to the same place twice in a row.',
  eyes: 'Watch the eyes! They look where they will dive.',
  fake: 'Tricky eyes! They look the wrong way when they dive.',
  mix: 'Dives anywhere. Good luck!',
};

export const ANIMALS = ['dog', 'cat', 'rabbit', 'bear', 'fox', 'panda', 'sheep', 'frog', 'koala', 'penguin', 'pig', 'monkey', 'lion', 'mouse', 'cow', 'owl', 'duck', 'tiger', 'hedgehog', 'dragon'] as const;
export type Animal = (typeof ANIMALS)[number];

export const GROUNDS = [
  { id: 'field', name: 'School Field' },
  { id: 'beach', name: 'Beach Cup' },
  { id: 'snow', name: 'Snow Cup' },
  { id: 'final', name: 'Grand Final' },
] as const;
export const RIVALS_A_GROUND = 5;

export const RIVALS: readonly Rival[] = [
  // School Field: one plain habit each.
  { name: 'Woolly', animal: 'sheep', shirt: 1, kicks: 'left', dives: 'middle', sure: 0.8, maths: 0.3, spend: 0.2, star: 'saves3' },
  { name: 'Hopper', animal: 'frog', shirt: 4, kicks: 'middle', dives: 'right', sure: 0.8, maths: 0.35, spend: 0.25, star: 'allspots' },
  { name: 'Biscuit', animal: 'dog', shirt: 2, kicks: 'zigzag', dives: 'left', sure: 0.85, maths: 0.4, spend: 0.3, star: 'by2' },
  { name: 'Truffle', animal: 'pig', shirt: 3, kicks: 'eyes', dives: 'middle', sure: 0.85, maths: 0.4, spend: 0.35, star: 'rocket' },
  { name: 'Moo', animal: 'cow', shirt: 0, kicks: 'right', dives: 'eyes', sure: 0.8, maths: 0.45, spend: 0.4, star: 'gloves' },
  // Beach Cup: habits that need you to remember the last kick.
  { name: 'Waddle', animal: 'penguin', shirt: 5, kicks: 'turns', dives: 'follow', sure: 0.8, maths: 0.5, spend: 0.4, star: 'by2' },
  { name: 'Quackers', animal: 'duck', shirt: 6, kicks: 'copy', dives: 'zigzag', sure: 0.8, maths: 0.5, spend: 0.45, star: 'clean' },
  { name: 'Nibbles', animal: 'mouse', shirt: 7, kicks: 'fresh', dives: 'turns', sure: 0.85, maths: 0.5, spend: 0.45, star: 'saves3' },
  { name: 'Clover', animal: 'rabbit', shirt: 1, kicks: 'fake', dives: 'right', sure: 0.8, maths: 0.55, spend: 0.5, star: 'perfect' },
  { name: 'Coco', animal: 'monkey', shirt: 3, kicks: 'copy', dives: 'fake', sure: 0.8, maths: 0.55, spend: 0.5, star: 'allspots' },
  // Snow Cup: two tricky habits at once.
  { name: 'Bao', animal: 'panda', shirt: 2, kicks: 'fresh', dives: 'follow', sure: 0.75, maths: 0.6, spend: 0.5, star: 'gloves' },
  { name: 'Snooze', animal: 'koala', shirt: 5, kicks: 'eyes', dives: 'fresh', sure: 0.7, maths: 0.6, spend: 0.55, star: 'plain' },
  { name: 'Prickles', animal: 'hedgehog', shirt: 6, kicks: 'zigzag', dives: 'fake', sure: 0.7, maths: 0.6, spend: 0.55, star: 'by2' },
  { name: 'Hoot', animal: 'owl', shirt: 7, kicks: 'turns', dives: 'eyes', sure: 0.7, maths: 0.7, spend: 0.6, star: 'rocket' },
  { name: 'Grizzle', animal: 'bear', shirt: 0, kicks: 'fake', dives: 'follow', sure: 0.75, maths: 0.65, spend: 0.6, star: 'clean' },
  // Grand Final: hard to read, and lots of power.
  { name: 'Whiskers', animal: 'cat', shirt: 4, kicks: 'copy', dives: 'fresh', sure: 0.65, maths: 0.7, spend: 0.65, star: 'perfect' },
  { name: 'Rusty', animal: 'fox', shirt: 1, kicks: 'fake', dives: 'fake', sure: 0.65, maths: 0.75, spend: 0.7, star: 'saves3' },
  { name: 'Stripes', animal: 'tiger', shirt: 2, kicks: 'fresh', dives: 'follow', sure: 0.6, maths: 0.8, spend: 0.75, star: 'plain' },
  { name: 'King Leo', animal: 'lion', shirt: 3, kicks: 'eyes', dives: 'zigzag', sure: 0.55, maths: 0.8, spend: 0.8, star: 'by2' },
  { name: 'Ember', animal: 'dragon', shirt: 6, kicks: 'mix', dives: 'follow', sure: 0.5, maths: 0.9, spend: 0.85, star: 'perfect' },
];

/** The first rivals open at once; then one new one a day (Unlimited today lifts it). */
export const OPEN_AT_START = 3;
export const NEW_RIVALS_A_DAY = 1;

/** Fans you win: something for every match, won or lost. A friend's match is worth double. */
export const FANS = { finish: 20, goal: 8, save: 12, win: 30, star: 25 } as const;

export interface Look { id: string; kind: LookKind; name: string; fans: number }
export type LookKind = 'animal' | 'shirt' | 'ball' | 'dance';
export const SHIRTS = ['Red', 'Blue', 'Green', 'Gold', 'Purple', 'Black and white', 'Orange', 'Pink', 'Rainbow', 'Stars'] as const;
export const BALLS = ['Classic', 'Sunny', 'Ocean', 'Watermelon', 'Beach ball', 'Planet', 'Disco', 'Gold'] as const;
export const DANCES = ['Jump', 'Spin', 'Wiggle', 'Aeroplane', 'Robot', 'Backflip'] as const;

/** What a new pupil can wear already: the first four animals, two shirts, one ball, one dance. */
export const FREE = { animal: 4, shirt: 2, ball: 1, dance: 1 } as const;
export const LOOK_COUNT: Record<LookKind, number> = { animal: ANIMALS.length, shirt: SHIRTS.length, ball: BALLS.length, dance: DANCES.length };
export const LOOK_KINDS: readonly LookKind[] = ['animal', 'shirt', 'ball', 'dance'];

/** Every look to win, in order: they open as the fans add up, over about four weeks of daily play. */
export const LOOKS: readonly Look[] = (() => {
  const queues: Record<LookKind, number[]> = { animal: [], shirt: [], ball: [], dance: [] };
  for (const k of LOOK_KINDS) for (let i = FREE[k]; i < LOOK_COUNT[k]; i++) queues[k].push(i);
  const names: Record<LookKind, readonly string[]> = { animal: ANIMALS.map((a) => a[0].toUpperCase() + a.slice(1)), shirt: SHIRTS, ball: BALLS, dance: DANCES };
  const out: Look[] = [];
  const order: LookKind[] = ['ball', 'shirt', 'animal', 'dance', 'animal'];
  for (let n = 0; LOOK_KINDS.some((k) => queues[k].length); n++) {
    const kind = order[n % order.length];
    const i = queues[kind].shift();
    if (i === undefined) continue;
    const at = out.length + 1;
    out.push({ id: `${kind}${i}`, kind, name: names[kind][i], fans: Math.round((at * 110 + at * at * 9) / 10) * 10 });
  }
  return out;
})();
