/**
 * Moon Touchdown (id `moon`): every tuning number in one place (docs/MOON-PLAN.md).
 *
 * A "mission" (a visit, in the code) is one go: VISIT_QUESTIONS maths moments (extra fuel before a flight, emergency fuel
 * when the tank runs dry in the air, a new lander paint), each a question from the pupil's own maths focus, made and
 * marked by the server (way A). When the last one is answered the mission is finished: points, quests and achievements
 * count it, and the next maths moment starts a new mission.
 */

/** New sites a pupil can clear each NZ day (James, 21 Dec 2026); twice on a Double Turns Day, no limit on Unlimited today.
 *  Replays of sites already cleared are free. The game counts them in its own save; the server sends the allowance. */
export const NEW_SITES_A_DAY = 1;

/** Maths moments in one mission. */
export const VISIT_QUESTIONS = 5;

/** Points for finishing a mission, plus one for each right answer in it (the hub's 40-a-day cap still applies). */
export const VISIT_POINTS = 2;

/** The longest answer time kept (ms): a pupil who wandered off isn't recorded as slow for an hour. */
export const MAX_ANSWER_MS = 120_000;

/** The game's own save ({ text }: open sites, best stars, lander paints): a plain object no bigger than this (bytes of JSON). */
export const MAX_STASH_BYTES = 20_000;

/** Seconds of hovering a right answer adds: extra fuel before Go (once a flight), and emergency fuel in the air.
 *  The flight itself keeps the same numbers (src/games/moon/flight/src/main.ts, HUB_FUEL_SECONDS and HUB_RESCUE_SECONDS). */
export const FUEL_SECONDS = 20;
export const RESCUE_SECONDS = 25;

/** The three maths moments, as the game names them. */
export const ACTIVITIES = ['fuel', 'rescue', 'paint'] as const;
export type Activity = (typeof ACTIVITIES)[number];
export const isActivity = (v: unknown): v is Activity => typeof v === 'string' && (ACTIVITIES as readonly string[]).includes(v);

/** What the pop-up is called for each moment. */
export const MOMENT_TITLE: Record<Activity, string> = {
  fuel: 'Extra fuel!',
  rescue: 'Emergency fuel!',
  paint: 'New paint!',
};

/** One line under the title: what a right answer does. */
export const MOMENT_LINE: Record<Activity, string> = {
  fuel: `Answer right for ${FUEL_SECONDS} more seconds of fuel this flight.`,
  rescue: `Your tank is empty! Answer right for ${RESCUE_SECONDS} seconds of fuel.`,
  paint: 'Answer right to unlock this paint for your lander.',
};

/** What a right answer gives, shown in the pop-up. */
export const REWARD: Record<Activity, string> = {
  fuel: `+${FUEL_SECONDS} s fuel!`,
  rescue: `+${RESCUE_SECONDS} s fuel! Land it gently.`,
  paint: 'New paint unlocked!',
};
