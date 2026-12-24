/**
 * Everything you might want to change about Quick looks (subitising) lives here: the stages,
 * flash times and the rules for moving on. Numbers come from James's research document
 * ("Subitising Practice Design Plan"); docs/SUBITISING-PLAN.md section 3 lists where the document
 * disagreed with itself and which number was picked.
 */

/** Every kind of picture. The id goes into the saved key (`sub:ten-8`), so it is lowercase letters only. */
export type PictureType =
  | 'line' // dots in a row
  | 'clus' // dots in a tight cluster
  | 'angl' // dots slanted, in pairs and triples
  | 'dice' // dice face, upright
  | 'dicet' // dice face turned 45 degrees
  | 'dots' // dice-like cluster of dots, not a dice
  | 'five' // five-frame
  | 'fiveplus' // a full five and a few more in a second colour
  | 'pair' // two colour groups side by side
  | 'tenfive' // ten-frame with 1 to 5 counters along the top row
  | 'ten' // ten-frame filled along the rows
  | 'tenpair' // ten-frame filled in pairs down the columns
  | 'tenmix' // ten-frame with the counters in scattered squares
  // The pond garden (24 Dec 2026)
  | 'hand' // fingers up on one hand
  | 'hands' // fingers up on two hands
  | 'more' // two dot pictures: which has more?
  | 'moreten' // two ten-frames: which has more?
  | 'beads' // beads on one string, in fives
  | 'beadtwo' // beads on two strings
  | 'scat' // dots anywhere, one colour
  | 'scattwo' // dots anywhere, two colours
  | 'parts' // two coloured groups: which two parts?
  | 'partbead' // a string in two colours: which two parts?
  | 'twodice' // two dice
  | 'doubles' // two dice the same
  | 'match' // which picture shows the same number?
  // The moonlight garden
  | 'teen' // a full ten-frame and a few more, along the rows
  | 'teenpair' // the same, filled in pairs
  | 'big' // the same, up to 20
  | 'bigpair'
  | 'rack' // two strings of ten: a full ten and some more
  | 'racktwo' // two strings of ten, shared out evenly
  | 'groups' // equal groups on plates
  | 'rows' // equal rows
  | 'twenty' // two ten-frames, for empty squares
  | 'twentyp'
  | 'mixteen'; // a full ten-frame, and a second with counters in scattered squares

export type StageNumber = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15 | 16 | 17 | 18 | 19 | 20 | 21;

/** What a stage asks: count the dots (flash), count the empty squares (gap), or half each (mixed). */
export type StageActivity = 'flash' | 'gap' | 'mixed';

export interface SubStage {
  id: StageNumber;
  /** Shown to students: short and kind, never a year level. */
  name: string;
  /** The picture types in this stage. A stage is only finished when every type has been practised. */
  types: readonly PictureType[];
  /** The numbers the pictures show (dots), or for the gap stage the answers (empty squares). */
  min: number;
  max: number;
  /** How long the picture shows, in milliseconds: at first, then once the stage is going well. */
  flashStartMs: number;
  flashGoodMs: number;
  activity: StageActivity;
}

export const STAGES: readonly SubStage[] = [
  { id: 1, name: 'A few dots', types: ['line', 'clus', 'angl'], min: 1, max: 3, flashStartMs: 1200, flashGoodMs: 800, activity: 'flash' },
  { id: 2, name: 'Ten-frame to 5', types: ['tenfive'], min: 1, max: 5, flashStartMs: 1200, flashGoodMs: 800, activity: 'flash' },
  { id: 3, name: 'Dice and dots', types: ['dice', 'dicet', 'dots'], min: 4, max: 5, flashStartMs: 1000, flashGoodMs: 1000, activity: 'flash' },
  { id: 4, name: 'Five-frames', types: ['five', 'fiveplus', 'pair'], min: 3, max: 7, flashStartMs: 1000, flashGoodMs: 600, activity: 'flash' },
  { id: 5, name: 'Ten-frame to 10', types: ['ten', 'tenpair'], min: 5, max: 10, flashStartMs: 1000, flashGoodMs: 800, activity: 'flash' },
  { id: 6, name: 'Empty squares', types: ['five', 'ten', 'tenpair'], min: 1, max: 7, flashStartMs: 1000, flashGoodMs: 800, activity: 'gap' },
  { id: 7, name: 'Mix it up', types: ['tenmix'], min: 5, max: 10, flashStartMs: 1000, flashGoodMs: 800, activity: 'mixed' },
  // The pond garden
  { id: 8, name: 'Fingers', types: ['hand', 'hands'], min: 2, max: 10, flashStartMs: 1200, flashGoodMs: 900, activity: 'flash' },
  { id: 9, name: 'Which has more?', types: ['more', 'moreten'], min: 3, max: 9, flashStartMs: 1400, flashGoodMs: 1100, activity: 'flash' },
  { id: 10, name: 'Bead strings', types: ['beads', 'beadtwo'], min: 4, max: 10, flashStartMs: 1200, flashGoodMs: 900, activity: 'flash' },
  { id: 11, name: 'Dots anywhere', types: ['scat', 'scattwo'], min: 4, max: 8, flashStartMs: 1400, flashGoodMs: 1100, activity: 'flash' },
  { id: 12, name: 'Two parts', types: ['parts', 'partbead'], min: 4, max: 10, flashStartMs: 1400, flashGoodMs: 1100, activity: 'flash' },
  { id: 13, name: 'Two dice', types: ['doubles', 'twodice'], min: 4, max: 12, flashStartMs: 1400, flashGoodMs: 1100, activity: 'flash' },
  { id: 14, name: 'Same number', types: ['match'], min: 4, max: 10, flashStartMs: 1200, flashGoodMs: 1000, activity: 'flash' },
  // The moonlight garden
  { id: 15, name: 'Ten and some more', types: ['teen', 'teenpair'], min: 11, max: 15, flashStartMs: 1500, flashGoodMs: 1200, activity: 'flash' },
  { id: 16, name: 'Up to twenty', types: ['big', 'bigpair'], min: 14, max: 20, flashStartMs: 1500, flashGoodMs: 1200, activity: 'flash' },
  { id: 17, name: 'Beads to twenty', types: ['rack', 'racktwo'], min: 11, max: 20, flashStartMs: 1500, flashGoodMs: 1200, activity: 'flash' },
  { id: 18, name: 'Equal groups', types: ['groups'], min: 4, max: 20, flashStartMs: 1800, flashGoodMs: 1400, activity: 'flash' },
  { id: 19, name: 'Equal rows', types: ['rows'], min: 4, max: 25, flashStartMs: 1800, flashGoodMs: 1400, activity: 'flash' },
  { id: 20, name: 'Empty to twenty', types: ['twenty', 'twentyp'], min: 1, max: 9, flashStartMs: 1500, flashGoodMs: 1200, activity: 'gap' },
  { id: 21, name: 'Moonlight mix', types: ['mixteen'], min: 11, max: 19, flashStartMs: 1500, flashGoodMs: 1200, activity: 'mixed' },
];

/** The three gardens: seven plants each. The first is where everyone starts (and all the starting check looks at). */
export interface GardenDef {
  id: 1 | 2 | 3;
  name: string;
  first: StageNumber;
  last: StageNumber;
}
export const GARDENS: readonly GardenDef[] = [
  { id: 1, name: 'Cottage garden', first: 1, last: 7 },
  { id: 2, name: 'Pond garden', first: 8, last: 14 },
  { id: 3, name: 'Moonlight garden', first: 15, last: 21 },
];
export const gardenOf = (stage: StageNumber): GardenDef => GARDENS.find((g) => stage >= g.first && stage <= g.last)!;

/** From this stage on a plant needs good looking on two different days to flower, so a garden can't be finished in one sitting. */
export const TWO_DAY_FROM = 8;

/** What the pupil is asked about a picture. All but `gap` are saved under `sub:`. */
export type Ask = 'count' | 'gap' | 'more' | 'parts' | 'match';

/** Pictures made of two numbers, saved as one: 7 and 5 is 705 (`sub:parts-705`). Each with the least and most of both. */
export const PAIR_TYPES: Readonly<Partial<Record<PictureType, { a: readonly [number, number]; b: readonly [number, number] }>>> = {
  more: { a: [3, 9], b: [3, 9] },
  moreten: { a: [3, 9], b: [3, 9] },
  parts: { a: [1, 5], b: [1, 5] },
  partbead: { a: [2, 5], b: [2, 5] },
  groups: { a: [2, 4], b: [2, 5] },
  rows: { a: [2, 5], b: [2, 5] },
};
export const pairCode = (a: number, b: number): number => a * 100 + b;
export const pairOf = (code: number): [number, number] => [Math.floor(code / 100), code % 100];

/** "Which has more?" answers: the left picture, the right one, or the same. */
export const MORE = { left: 1, right: 2, same: 3 } as const;

export function askOf(activity: PictureActivity, type: PictureType): Ask {
  if (activity === 'gap') return 'gap';
  if (type === 'more' || type === 'moreten') return 'more';
  if (type === 'parts' || type === 'partbead') return 'parts';
  return type === 'match' ? 'match' : 'count';
}

/** The right answer for the number in a `sub:` key. */
export function flashAnswer(type: PictureType, n: number): number {
  if (!PAIR_TYPES[type]) return n;
  const [a, b] = pairOf(n);
  if (type === 'more' || type === 'moreten') return a === b ? MORE.same : a > b ? MORE.left : MORE.right;
  return type === 'groups' || type === 'rows' ? a * b : n;
}

/** The numbers some types can show, where that is narrower than their stage. */
export const TYPE_RANGE: Readonly<Partial<Record<PictureType, readonly [number, number]>>> = { scat: [4, 6], hand: [2, 5], hands: [6, 10], doubles: [4, 12], twodice: [5, 12] };

/** Can this type show this number (a pair type: this pair)? The server only accepts pictures the game can make. */
export function validNumber(type: PictureType, stage: SubStage, n: number): boolean {
  const pair = PAIR_TYPES[type];
  if (pair) {
    const [a, b] = pairOf(n);
    return a >= pair.a[0] && a <= pair.a[1] && b >= pair.b[0] && b <= pair.b[1];
  }
  const [lo, hi] = TYPE_RANGE[type] ?? [stage.min, stage.max];
  return n >= lo && n <= hi && (type !== 'doubles' || n % 2 === 0);
}

export const SUBITISING_CONFIG = {
  /** A stage is finished when this share of the last `window` answers in it are right... */
  masteryAccuracy: 0.85,
  window: 8,
  /** ...and each of its picture types has been seen at least this many times in the last `typeLookback` answers. */
  minPerType: 2,
  typeLookback: 24,
  /** Below this share right over the last `stepBackWindow` answers, the next pictures are made easier. */
  stepBackBelow: 0.6,
  stepBackWindow: 5,
  /** When a stage has been finished, this share of practice comes from finished stages. */
  reviewShare: 0.2,
  /** The same, on a day when the current plant is only waiting for tomorrow. */
  waitingReviewShare: 0.6,
  /** Struggling = this many wrong in a row (a slow answer is not a fault). */
  struggleWrongInARow: 2,
  /** The answer buttons stay locked this long after the picture goes, so a quick tap can't be a guess. */
  answerLockMs: 1000,
  /** "Get ready" pause before each picture. */
  readyMs: 700,
  /** Missing Spots "Get ready" is at least this long, so the question can be read before the picture. */
  gapReadyMs: 1200,
  /** "Peek again" shows the picture for this long, once per picture. */
  peekMs: 500,
  /** How many answer buttons are shown (at least). */
  choiceCount: 5,
  /** A session is this many pictures. */
  sessionTrials: 12,
  /** The answers kept in the browser, newest last. */
  keepAnswers: 400,
} as const;

/** The same numbers, so a test can pass its own. */
export type SubitisingConfig = { [K in keyof typeof SUBITISING_CONFIG]: number };

export const stageOf = (id: StageNumber): SubStage => STAGES[id - 1];

/** Which activity a picture is: counting dots (`sub:` keys) or counting empty squares (`gap:` keys). */
export type PictureActivity = 'flash' | 'gap';

const FLASH_STAGE_OF_TYPE: ReadonlyMap<PictureType, StageNumber> = new Map(
  STAGES.filter((s) => s.activity !== 'gap').flatMap((s) => s.types.map((t) => [t, s.id] as const)),
);

const GAP_STAGE_OF_TYPE: ReadonlyMap<PictureType, StageNumber> = new Map(
  STAGES.filter((s) => s.activity !== 'flash').flatMap((s) => s.types.map((t) => [t, s.id] as const)),
);

/** The stage a saved key belongs to, from what was asked and the picture type. Undefined if the type has none. */
export function stageOfKey(activity: PictureActivity, type: PictureType): StageNumber | undefined {
  return (activity === 'gap' ? GAP_STAGE_OF_TYPE : FLASH_STAGE_OF_TYPE).get(type);
}

/** Does this stage give pictures of this activity? */
export const stageHas = (stage: SubStage, activity: PictureActivity): boolean => stage.activity === 'mixed' || stage.activity === activity;

/** A type practised in one activity. A stage is finished when each of its slots has been seen enough. */
export const slotOf = (activity: PictureActivity, type: PictureType): string => `${activity}:${type}`;

/** The slots of a stage: each type in each activity the stage gives. */
export function slotsOf(stage: SubStage): string[] {
  return (['flash', 'gap'] as const).filter((a) => stageHas(stage, a)).flatMap((a) => stage.types.map((t) => slotOf(a, t)));
}

/** How many counters a frame holds (only frame pictures can have empty squares; tenfive is never used for gaps). */
export const FRAME_CAPACITY: Readonly<Partial<Record<PictureType, number>>> = { five: 5, tenfive: 10, ten: 10, tenpair: 10, tenmix: 10, twenty: 20, twentyp: 20, mixteen: 20 };

/** The counters showing in an empty-squares picture (so 5 - n, 10 - n or 20 - n squares are empty). */
export const GAP_FILLED: Readonly<Partial<Record<PictureType, readonly [number, number]>>> = { five: [1, 4], ten: [3, 9], tenpair: [3, 9], tenmix: [3, 9], twenty: [11, 19], twentyp: [11, 19], mixteen: [11, 19] };
