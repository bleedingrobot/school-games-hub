/**
 * Everything you might want to change about Basic Facts Training lives here: the speed bands,
 * session sizes, review timing and the order tables are taught in. Change a number here and
 * nothing else needs touching.
 */

export type BandId = 'bright' | 'light' | 'yellow' | 'orange' | 'blue' | 'grey';

export interface SpeedBand {
  id: BandId;
  label: string;
  /** Thinking time must be BELOW this (milliseconds) to land in the band. The last band has no limit. */
  upToMs: number;
  /** Background and text colours. No red anywhere (James, 18 Oct 2026). */
  bg: string;
  fg: string;
}

/** Fastest first. A thinking time of exactly 1500 ms is "Quick thinking", not "Just know it!". */
export const BANDS: readonly SpeedBand[] = [
  { id: 'bright', label: 'Just know it!', upToMs: 1500, bg: '#2fd35a', fg: '#053b16' },
  { id: 'light', label: 'Quick thinking', upToMs: 3500, bg: '#a8e6a1', fg: '#11411a' },
  { id: 'yellow', label: 'Getting there', upToMs: 5000, bg: '#ffe066', fg: '#4a3b00' },
  { id: 'orange', label: 'Working it out', upToMs: 8000, bg: '#ffc58a', fg: '#5a2f00' },
  { id: 'blue', label: 'Still learning', upToMs: 10000, bg: '#9ec9f5', fg: '#0f3057' },
  { id: 'grey', label: 'New to me', upToMs: Infinity, bg: '#b4bfcf', fg: '#26303f' },
];

/** Shown for a fact the student hasn't answered yet. Not a speed band. */
export const UNTRIED = { label: 'Not tried yet', bg: '#f2f4f7', fg: '#5b6472' } as const;

export const TRAINING_CONFIG = {
  /** How many of the latest answers decide its colour (the middle of these). */
  colourFromLastAnswers: 3,
  /** How many answers we remember per fact. */
  historyLength: 10,
  /** "Known" = bright green on this many different days. */
  knownGreenDays: 2,
  /** A fact at this band or faster is secure enough to move on to the next set of facts. */
  secureBand: 'light' as BandId,

  /** A session: about 3 minutes or this many questions, whichever comes first. */
  session: {
    questions: 24,
    minQuestions: 20,
    maxQuestions: 30,
    maxMs: 3 * 60 * 1000,
    /** Share of the questions in each group. Learning gets whatever is left over. */
    reviewShare: 0.25,
    knownShare: 0.15,
    /** How many facts are being learned at once (the rest wait their turn). */
    learningFacts: 6,
    /** How many different known facts are used for the easy wins and the last question. */
    knownFacts: 6,
    /** Struggling students: 2 new facts among about 4 known ones. */
    struggling: { learningFacts: 2, knownFacts: 4, reviewShare: 0.2, knownShare: 0.4 },
    /** Nobody sees the same fact twice in a row, and no fact is asked more than this often in one session. */
    maxAsksPerFact: 5,
    /**
     * Flying (22 Oct 2026): a student who is getting nearly everything right and quickly learns more new facts at once, so a
     * child who already knows a step isn't held on it for weeks. Measured over the last `window` answers.
     */
    flying: { learningFacts: 12, window: 24, minRight: 0.9, minQuick: 0.75 },
  },

  /** Struggling = fewer than this share right over the last `window` answers (needs at least `minAnswers`). */
  struggling: { window: 12, minAnswers: 8, belowCorrect: 0.6 },

  /**
   * A practice fortnight (James, 22 Oct 2026): when a student starts struggling, Training stops pushing them on. For `days`
   * days there are no new facts at all; every session is facts they have already met, best known first, so they get wins and
   * make what they have strong. It starts on the day they begin struggling and is not stretched while it runs; if they are
   * still struggling after it, the next wrong-heavy run starts another. Worked out from the saved answers, so nothing new is stored.
   */
  rest: { days: 14, reviewShare: 0.5, knownShare: 0.5, knownFacts: 8 },

  /**
   * Saving answers (stage T.2). The newest `answersPerFact` answers of each fact are kept in the
   * database (enough to rebuild its colour, green days and review date), and a student can save
   * `answersPerDay` answers a day. The browser stops timing an answer at `longestAnswerMs`
   * (anything slower is "New to me" anyway), and the server turns away times over `rejectAnswerMs`.
   */
  storage: { answersPerFact: 30, answersPerDay: 600, longestAnswerMs: 120_000, rejectAnswerMs: 600_000, longestTypingMs: 10_000 },

  /**
   * Training before games (James, 22 Oct 2026): in a class with the switch on, one finished session opens the games for
   * `gamesOpenHours`. The server only counts a session it has at least this many answers for: a facts session that ran out
   * of time can be as short as 2 (the first question, then the last), and a whole Quick looks round is 12 pictures.
   */
  gate: {
    gamesOpenHours: 2,
    minAnswers: { facts: 2, quick: 12 },
    /**
     * School holidays (James, 21 Dec 2026): Training before games is off for everyone until this moment, then every class's
     * own switch applies again by itself. Midnight 25 Jan 2027 in New Zealand (NZDT, +13). null = no pause.
     */
    pausedUntil: Date.parse('2027-01-25T00:00:00+13:00') as number | null,
  },

  /** Days before a fact is due for review again, by how many green days it has. */
  reviewDays: [1, 2, 4, 7, 14],

  /** Typing check: how many recent checks we keep per answer length, and what we assume before any. */
  typing: {
    keep: 5,
    defaultMs: { 1: 700, 2: 1100, 3: 1500 } as Record<number, number>,
    /**
     * The most that is ever taken off an answer for typing, by answer length (22 Oct 2026). The warm-up is slower than real
     * answers (the first one includes reading what to do, and a slip used to keep the clock running), so without a ceiling most
     * right answers came out as no thinking time at all and every fact went bright green. Applied when an answer is scored, so
     * saved answers are scored again with it when the records are rebuilt.
     */
    ceilingMs: { 1: 1000, 2: 1500, 3: 2000 } as Record<number, number>,
  },

  /** The ladder: the NZC order times tables are taught in (plan section 8). The order inside a step is the order facts are introduced. */
  tableFamilies: [
    { step: 1, tables: [2, 5, 10, 1] },
    { step: 2, tables: [3, 4, 8] },
    { step: 3, tables: [6, 9] },
    { step: 4, tables: [7] },
    { step: 5, tables: [11, 12] },
  ] as const,
  maxFactor: 12,
};

export type TrainingConfig = typeof TRAINING_CONFIG;
