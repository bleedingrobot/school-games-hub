/**
 * Snowball Siege (id `siege`): every number the server and the hub's page need, in one place. The game itself is penguins
 * lobbing snowballs from snow forts (grummpy's MIT Snowball Siege) with the hub's Siege Road of 24 battles; its own rules
 * are in src/games/siege/fort/.
 *
 * A "visit" is one set of VISIT_QUESTIONS maths moments: Super snow, another chance after a loss, the gold
 * star after winning a battle, each new look, and double fish. Each is a question from the pupil's own maths focus (the ladder),
 * made and marked by the server (way A). When the last one is answered the visit is finished: points and achievements count
 * it, and the next maths moment starts a new visit. Finished goes are counted by the server for quests and achievements,
 * at most one every MIN_FINISH_MS.
 */

/** Maths moments in one visit. */
export const VISIT_QUESTIONS = 5;

/** Points for finishing a visit, plus one for each right answer in it (the hub's 40-a-day cap still applies). */
export const VISIT_POINTS = 2;

/** The longest answer time kept (ms): a pupil who wandered off isn't recorded as slow for an hour. */
export const MAX_ANSWER_MS = 120_000;

/** The game's own save ({ text }: stars, fish, looks, bests): no bigger than this (bytes of JSON). */
export const MAX_STASH_BYTES = 40_000;

/** A finished go counts only if the last one counted was at least this long ago. */
export const MIN_FINISH_MS = 30_000;

/** New Siege Road battles a pupil can clear each NZ day after the first three; twice on a Double Turns Day, no limit on
 *  Unlimited today. Replays, the Blizzard and Snow Party are free. The game counts them in its own save;
 *  the server sends the allowance. */
export const NEW_BATTLES_A_DAY = 1;

/** Battles on Siege Road, each with a gold star to win (src/games/siege/fort/js/battles.js). */
export const BATTLES_ON_ROAD = 24;

/** New looks to win with fish and a right answer (src/games/siege/fort/js/looks.js). */
export const LOOKS_TO_WIN = 24;

/** The five maths moments, as the game names them. */
export const ACTIVITIES = ['boost', 'rescue', 'star', 'look', 'double'] as const;
export type Activity = (typeof ACTIVITIES)[number];
export const isActivity = (v: unknown): v is Activity => typeof v === 'string' && (ACTIVITIES as readonly string[]).includes(v);

/** What the pop-up is called for each moment. */
export const MOMENT_TITLE: Record<Activity, string> = {
  boost: 'Super snow!',
  rescue: 'Keep going!',
  star: 'Gold star!',
  look: 'New look!',
  double: 'Double fish!',
};

/** One line under the title: what a right answer does. */
export const MOMENT_LINE: Record<Activity, string> = {
  boost: 'Answer right for a shield and quick, heavy triple snowballs.',
  rescue: 'Answer right for another chance at this battle.',
  star: 'You won! Answer right for the gold star.',
  look: 'Answer right to win this look. It is yours to keep.',
  double: 'Answer right to double the fish from this go.',
};

/** What a right answer says back. */
export const REWARD: Record<Activity, string> = {
  boost: 'Super snow!',
  rescue: 'Back into battle!',
  star: 'Gold star won!',
  look: 'The look is yours!',
  double: 'Double fish!',
};
