/**
 * Squirm (id `squirm`): every tuning number in one place. A worm puzzle in a garden (an open-source MIT game by
 * farzinmirzaie): slide the worm round the patch, eat the seeds, reach the burrow.
 *
 * A "visit" is one set of VISIT_QUESTIONS maths moments: a hint when the pupil's hint seeds run out, the bonus seeds on the
 * win card, the garden gate to each new chapter, and trying on a wardrobe item the first time. Each is a question from the
 * pupil's own maths focus (the ladder), made and marked by the server (way A). When the last one is answered the visit is
 * finished: points, quests and achievements count it, and the next maths moment starts a new visit.
 */

/** Maths moments in one visit. */
export const VISIT_QUESTIONS = 5;

/** Points for finishing a visit, plus one for each right answer in it (the hub's 40-a-day cap still applies). */
export const VISIT_POINTS = 2;

/** The longest answer time kept (ms): a pupil who wandered off isn't recorded as slow for an hour. */
export const MAX_ANSWER_MS = 120_000;

/** The game's own save ({ text }: stars for about 390 patches, wardrobe, hint seeds): a plain object no bigger than this (bytes of JSON). */
export const MAX_STASH_BYTES = 150_000;

/** Hint seeds a right bonus answer gives on the win card. */
export const BONUS_SEEDS = 2;

/** A new chapter of garden patches opens at most this many times a NZ day (enforced in the game, not here). */
export const CHAPTERS_A_DAY: number = 2;

/** The four maths moments, as the game names them. */
export const ACTIVITIES = ['hint', 'bonus', 'gate', 'wear'] as const;
export type Activity = (typeof ACTIVITIES)[number];
export const isActivity = (v: unknown): v is Activity => typeof v === 'string' && (ACTIVITIES as readonly string[]).includes(v);

/** What the pop-up is called for each moment. */
export const MOMENT_TITLE: Record<Activity, string> = {
  hint: 'Hint!',
  bonus: 'Bonus seeds!',
  gate: 'Garden gate!',
  wear: 'Try it on!',
};

/** One line under the title: what a right answer does. */
export const MOMENT_LINE: Record<Activity, string> = {
  hint: 'Answer right for a hint on this patch.',
  bonus: `Answer right for ${BONUS_SEEDS} hint seeds.`,
  gate: 'Answer right to open the gate to the next chapter.',
  wear: 'Answer right to wear it. It stays yours after that.',
};
