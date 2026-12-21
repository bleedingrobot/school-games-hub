/**
 * Hearthlight solo (id `hearthlight`): the server's tuning numbers (docs/HEARTHLIGHT-PLAN.md). The game itself (public/hearthlight/)
 * keeps its own save and decides nothing that counts.
 *
 * A "lantern" is LANTERN_QUESTIONS maths moments (shop buy, chest, town project, morning maths), each a question from the
 * pupil's own maths focus, made and marked by the server (way A). When the last one is answered the lantern is lit: points,
 * quests and achievements count it, and the next question starts a new lantern. Copied from Citty (shared/citty/config.ts).
 */

/** New game days (sleeping to the next morning) a pupil can start each NZ day (James, 21 Dec 2026); twice on a Double Turns Day,
 *  no limit on Unlimited today. The game counts them in its own save; the server sends the allowance. */
export const NEW_DAYS_A_DAY = 3;

/** Questions in one lantern. */
export const LANTERN_QUESTIONS = 8;

/** Points for finishing a lantern, plus one for each right answer in it (the hub's 40-a-day cap still applies). */
export const LANTERN_POINTS = 2;

/** The longest answer time kept (ms): a pupil who wandered off isn't recorded as slow for an hour. */
export const MAX_ANSWER_MS = 120_000;

/** The game's own save (its localStorage text, JSON): no bigger than this many bytes (UTF-8). */
export const MAX_SAVE_BYTES = 400_000;

/** The kinds of maths moment, as the server tallies them. */
export const ACTIVITIES = ['shop', 'chest', 'project', 'morning'] as const;
export type Activity = (typeof ACTIVITIES)[number];
export const isActivity = (v: unknown): v is Activity => typeof v === 'string' && (ACTIVITIES as readonly string[]).includes(v);
