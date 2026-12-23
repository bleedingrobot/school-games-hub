/**
 * Skills that are not timed (James, 23 Nov 2026): a right answer marks the fact off however long it took. These are questions
 * a student works out rather than recalls (rounding, order of operations, a percentage of an amount), and the hands-on junior
 * games where the answer is dragged or built (number lines, bundles, arrays). Facts to recall (number facts, doubles, skip
 * counting, times tables, bonds) stay timed: quick recall is the point of them.
 *
 * These are the defaults. A school admin can switch any skill either way on Admin → Ladder timing (James, 2 Dec 2026): the
 * switched skills live in the database (`ladder_timing`), and every game and the question box load them with `refreshTiming`.
 */
import { LONGEST_ANSWER_MS, UNTIMED_PACK_IDS } from './config';
import { LADDER } from './ladder';

export const UNTIMED_SKILLS: readonly string[] = [
  // Worked out, not recalled.
  'round-10-100',
  'round-1000',
  'estimate-y3',
  'round-big',
  'factor-pairs',
  'fraction-of',
  'percent-of',
  'whole-from-fraction',
  'bedmas',
  // Hands-on junior games: the answer is dragged, built or counted out.
  'number-line-100',
  'number-line-1000',
  'balance-10',
  'balance-20',
  'true-false',
  'bundles-50',
  'place-value-100',
  'regroup-100',
  'ten-more-less-100',
  'place-value-1000',
  'equal-rows',
  'arrays-turn',
  'sharing-rows',
  'cut-arrays',
  'count-out-10',
  'count-out-20',
  // Years 1 to 4, a sentence or a picture to read first (full review, 23 Dec 2026): 8 seconds went on the reading.
  'before-after-20',
  'count-on-back-100',
  'te-reo-20',
  'equal-groups-20',
  'groups-sentence',
  'coins-make',
  'fraction-group',
  'multiples',
  // The 31 gap skills with a picture or a sentence to read, or worked out in steps (docs/plans/ladder-gaps/PLAN.md, 23 Dec 2026).
  'round-any',
  // Second review (23 Dec 2026): worked out, not recalled, like every other rounding skill; four to eight 7-digit numbers to read.
  'round-huge',
  'compare-any',
  'estimate-any',
  'column-step',
  'decimal-stories',
  'money-y6',
  'measure-sense',
  'triangle-types',
  'inside-angles',
  'tally-y1',
  'picture-graph',
  'picture-more',
  'bar-read',
  'dot-plot',
  'two-bars',
  'group-table',
  'line-graph',
  'where-is',
  'compare-length',
  'turn-size',
  'map-grid',
  'area-rect',
  'flip-slide-turn',
  'line-pairs',
  'nets',
];

/**
 * Whole packs that are not timed: the topic packs of Maths Monsters and Dragon Maths (word problems with money, patterns,
 * place value, fractions and decimals) and Clans' quests. Their questions take reading.
 */
export const UNTIMED_PACKS = UNTIMED_PACK_IDS;

/** The quick time that makes any kept answer quick: every answer time is kept as at most this. */
export const UNTIMED_MS = LONGEST_ANSWER_MS;

const DEFAULT_UNTIMED = new Set(UNTIMED_SKILLS);

/** A skill switched away from its default on Admin → Ladder timing. */
export interface TimingChoice {
  skill: string;
  untimed: boolean;
}

/** Skills switched on Admin → Ladder timing: skill id → untimed. */
let switched: ReadonlyMap<string, boolean> = new Map();

/** True when the skill is untimed by default (the list above). */
export const isDefaultUntimed = (skill: string) => DEFAULT_UNTIMED.has(skill);

/** True when the skill is untimed now: the admin's choice if there is one, else the default. */
export const isSkillUntimed = (skill: string) => switched.get(skill) ?? DEFAULT_UNTIMED.has(skill);

const keysOfUntimed = () => new Set(LADDER.filter((s) => isSkillUntimed(s.id)).flatMap((s) => s.keys));
let untimedKeys = keysOfUntimed();

/** The ladder skill a mastery key belongs to (the first, if a key were ever in two). */
const skillOfKey = new Map<string, string>();
for (const s of LADDER) for (const k of s.keys) if (!skillOfKey.has(k)) skillOfKey.set(k, s.id);

/** True when this key is on the ladder, so a question for it is timed or untimed (other questions are neither). */
export const isLadderKey = (key: string) => skillOfKey.has(key);

/**
 * The ladder skill of a key (undefined off the ladder). Server-marked games send this with a question instead of its key,
 * which could give the answer away, so the question box can still show the clock (James, 2 Dec 2026).
 */
/**
 * True when this page's ladder has the skill. A page left open across a publish gets questions for new skills from the
 * up-to-date server but has no Help me for them, so the question box offers an update instead (5 Dec 2026).
 */
export const isKnownSkill = (skill: string) => LADDER.some((s) => s.id === skill);

export const ladderSkillOf = (key: string | undefined) => (key ? skillOfKey.get(key) : undefined);

/** The switched skills from `ladder_timing_list()`; anything that isn't a list of { skill, untimed } is left out. */
export function parseTiming(raw: unknown): TimingChoice[] {
  if (!Array.isArray(raw)) return [];
  return raw.flatMap((r) =>
    r && typeof r === 'object' && typeof (r as TimingChoice).skill === 'string' && typeof (r as TimingChoice).untimed === 'boolean'
      ? [{ skill: (r as TimingChoice).skill, untimed: (r as TimingChoice).untimed }]
      : [],
  );
}

/** Uses these switched skills from now on (the rest go back to their defaults). */
export function setTiming(choices: readonly TimingChoice[]): void {
  switched = new Map(choices.map((c) => [c.skill, c.untimed]));
  untimedKeys = keysOfUntimed();
}

let loadedAt = -Infinity;
let loading: Promise<void> | null = null;

/**
 * Loads the switched skills (`ladder_timing_list()` through `fetchList`) unless they were loaded in the last `maxAgeMs`, so a
 * change on Admin → Ladder timing reaches a game's next save and a pupil's next question within a minute. A failed load keeps
 * what was there before (the defaults, at first) and tries again next time; it never throws.
 */
export function refreshTiming(fetchList: () => PromiseLike<{ data: unknown; error: unknown }>, maxAgeMs = 60_000): Promise<void> {
  if (Date.now() - loadedAt < maxAgeMs) return Promise.resolve();
  return (loading ??= (async () => {
    try {
      const { data, error } = await fetchList();
      if (!error) {
        setTiming(parseTiming(data));
        loadedAt = Date.now();
      }
    } catch {
      // Keep what was there.
    } finally {
      loading = null;
    }
  })());
}

/** True when a right answer to this key marks it off however long it took. */
export const isUntimed = (key: string, pack?: string | null) => (!!pack && UNTIMED_PACKS.includes(pack)) || untimedKeys.has(key);
