/**
 * Smash Quest (docs/BONKERS-PLAN.md): every tuning number in one place. The rules (engine.ts) and the server
 * (server.ts) read these, and the simulator (`npm run bonkers:sim`) checks the pace.
 */

/** Hero levels: start at 1, a trainer stands between each pair, so 9 trainers. */
export const MAX_LEVEL = 10;

/** Adventures: two a school day (James, 17 Dec 2026 NZ: "two a day"), saved up for missed weekdays, never more than this waiting. */
export const ADVENTURES_A_DAY = 2;
export const MAX_SAVED_ADVENTURES = 4;

/** A pupil's first adventures are gentle (C1, docs/plans/bonkers-content/PLAN.md): right answers always win, no last heart lost. */
export const GENTLE_ADVENTURES = 3;

/**
 * Hearts at the start of every fight (full again each fight: nothing carries over). The monster swings back while the
 * hero smashes before each question (a heart a swing, never the last one: James, 28 Nov 2026, "they never seem to get
 * hit", then "still needs to get hit more"), and a wrong answer costs 2 hearts. So 3 wrong answers still lose a fight
 * (4 against a trainer).
 */
export const HEARTS = 10;
export const TRAINER_HEARTS = 13;
/** The monster's swings while the hero smashes before each question. */
export const MONSTER_SWINGS = 2;
/** Hearts a wrong answer costs (the monster's big smash back). */
export const WRONG_HEARTS = 2;
/** The monster's health is shown as this many hearts (James, 28 Nov 2026: "use hearts for monster health as well"). */
export const FOE_HEARTS = 10;

/** Stars from a fight. */
export const STARS = { win: 3, bonked: 1, quest: 3 } as const;

/** Stickers (for the sticker shop, stage B.2) from each fight won. */
export const STICKERS_A_WIN = 1;
/** A consolation sticker for a fight the monster won (C1), so every adventure buys something. */
export const STICKERS_A_BONK = 1;

/**
 * Monster surprises (C3, docs/plans/bonkers-content/PLAN.md): chances for each ordinary monster to be golden or have a
 * quirk, and for an adventure to have one wandering event between fights, and what they give.
 */
export const SURPRISES = {
  golden: 1 / 15,
  quirk: 0.3,
  event: 0.5,
  goldenStickers: 4,
  thiefStickers: 2,
  thiefPinch: 1,
  ducklingStars: 2,
  chestStickers: 2,
  picnicHearts: 2,
} as const;

/** Stars (10 XP each) for each Legend rank after level 10 (C6). */
export const LEGEND_STARS = 60;

/** Stars to fill the bar on each level before its trainer appears (index = level). */
export const STARS_TO_TRAINER = [0, 24, 40, 50, 60, 70, 80, 90, 100, 110, 0];

/** The hero's own hitting power at a level, before gear. */
export const basePower = (level: number) => 10 + 3 * (level - 1);

/** What an ordinary hero carries in gear power by this level (monsters are sized for it). */
export const expectedGear = (level: number) => 3 * (level - 1);

/** A monster's health (doubled 27 Nov 2026, James: "more hp"), as a number of ordinary right hits (`v` 0 to 2: the zone's weakest to strongest). */
export const MONSTER_HITS = [9, 10, 12];
/** The zone's big monster (the "bonk the big one" quest) and the trainers. */
export const BIG_MONSTER_HITS = 16;
export const TRAINER_HITS = 20;
/** The class's Friday boss, fought by each pupil on Friday (B.3): the longest fight, about 3 right answers. */
export const BOSS_HITS = 28;

/**
 * The class boss (B.3, James 27 Nov 2026: "chip all week, finish Friday"). Its health is sized by the class: this many
 * per pupil (at least 8 pupils). Every right answer all week chips 1, up to CHIP_SHARE of it, so only Friday's boss
 * fights can finish it: each one won hits BOSS_FINISH more (plus its right answers).
 */
export const CLASS_BOSS = { perPupil: 25, megaPerPupil: 35, minPupils: 8, chipShare: 0.8, finish: 12 } as const;

/**
 * Less maths, more smashing (James, 27 Nov 2026: "a bit too much maths", then "one question per fight"): the hero smashes
 * away on their own (at least this share of their power a smash, never the last one) until the question's boosted smash
 * will finish the monster. Right: the boosted smash wins the fight. Wrong: no smash, the monster smashes back, the right
 * answer is shown, and another question comes.
 */
export const AUTO_SHARE = 0.25;
export const AUTO_BONKS = { min: 4, max: 8 } as const; // twice as long (James, 28 Nov 2026)
export const BOOSTS = [
  { times: 2, weight: 6, name: 'DOUBLE DAMAGE!' },
  { times: 3, weight: 3, name: 'TRIPLE DAMAGE!' },
  { times: 10, weight: 1, name: 'ABSURD DAMAGE!' },
] as const;

/**
 * Tougher fights (James, 29 Nov 2026 NZ: "fights are a bit easy, never really lose, aim to lose about 1 in 5"). New
 * adventures (`rules: 2`) are a real race: a right answer only finishes the monster when its boost is big enough for that
 * question, else the monster is left standing and smashes back. Every answer that
 * leaves it standing costs `counter` hearts (more when wrong), and that CAN take the last heart. So wrong answers lose
 * fights, and even a pupil who gets everything right loses one now and then when the boosts are unkind.
 * Sim (special move on each fight's first question): fights won 90% when every answer is right, 82% at 90% right, 68%
 * at 75%, 51% at 55%.
 */
export const TOUGH = {
  /**
   * The smash a question needs to finish the monster (one of these, seeded), as a multiple of the hero's power: the boost
   * times any special move. 2: any right answer; 3: a ×3 or more; 4 and 6: a ×10 or a special move.
   * Eased 17 Dec 2026 NZ (C1, docs/plans/bonkers-content/PLAN.md): with [3, 4, 6, 8] and counter [3, 3, 4, 4] real pupils
   * won 53% of fights at 81% right. Sim now (special on 6 fights in 10, like real pupils): 98% won all right, 79% at 80%,
   * 56% at 55%.
   */
  finish: [2, 3, 4, 6],
  /** Hearts the monster smashes back when left standing after an answer (one of these, seeded). */
  counter: [2, 2, 3, 3],
  /** Hearts at the start of a fight, and against a trainer. */
  hearts: 6,
  trainerHearts: 8,
} as const;

/** The special moves, once a fight. */
export const SPECIAL = {
  knight: { times: 3 },
  dazzler: { times: 1.5 },
  granny: { calmQuestions: 2 },
  ninja: { times: 2, stickers: 2 },
} as const;

/** Fights in an adventure: each quest says how many (4 to 6). */
export const FIGHTS = { min: 4, max: 6 } as const;

/** Questions the server makes for an adventure (more than any adventure can use: 1 a fight when right, at worst 3). */
export const QUESTIONS_AN_ADVENTURE = 80;

/** Hub points (inside the 40-a-day cap): never for maths results. */
export const POINTS = { fightWon: 2, quest: 3, trainer: 5 } as const;

/** How long an answer can count as taking, at most. */
export const MAX_ANSWER_MS = 120_000;
