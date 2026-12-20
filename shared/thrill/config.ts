/**
 * Every tuning number for Thrill Park, in one place (docs/THRILL-PLAN.md). The screens' How to play, the teacher's About line,
 * the server and the migration's point-rules lines all read these. Money is in cents, as OpenCoaster keeps it.
 */

/** Questions in one park grant. */
export const GRANT_QUESTIONS = 5;
/** Park money for each right answer in a grant ($1,500). */
export const CASH_PER_RIGHT = 150_000;
/** Extra park money when every answer in a grant is right ($2,500). */
export const PERFECT_BONUS = 250_000;
/** What a grant gives when the class has maths switched off (no questions). */
export const NO_MATHS_GRANT = GRANT_QUESTIONS * CASH_PER_RIGHT;
/** Park grants a day (twice on a Double Turns Day; no limit on an Unlimited day). */
export const GRANTS_A_DAY = 6;
/** Hub points come from the first this-many finished grants a day. */
export const POINT_GRANTS_A_DAY = 5;
export const POINTS = { grant: 3, perfect: 2 } as const;
/** A saved park (gzipped, base64) longer than this is refused. A busy park is about 0.3 to 1 MB. */
export const MAX_PARK_TEXT = 4_000_000;
/** Achievement goals, shared with the migration. */
export const RIDE_GOALS = [1, 5, 15] as const;
export const GUEST_GOALS = [100, 500, 1000] as const;
/** The trophy: win this many parks (scenarios). */
export const TROPHY_WINS = 3;
