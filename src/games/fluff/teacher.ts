import { HEROES_TO_UNLOCK, LEVELS, NEW_LEVELS_A_DAY, RIBBON_BONUS_PERCENT, SUPER_SECONDS, VISIT_POINTS, VISIT_QUESTIONS } from '../../../shared/fluff/config';
import { fetchFluffEnabled, saveFluffEnabled } from '../../data/fluff';
import { useOtherGameCells, useOtherGameRows } from '../../data/otherGames';
import { useSetting } from '../../teacher/useSetting';

/**
 * Fists of Fluff on the teacher's Games table (docs/FLUFF-PLAN.md): the on/off switch for the class, a Maths column line
 * (from the Progress tab's one shared read) and the Progress tab's "toys rescued" column. The server checks the switch on every
 * request.
 */
export function useFluffClassSwitch(classId: string) {
  return useSetting(() => fetchFluffEnabled(classId), [classId]);
}

export const saveFluffClassSwitch = (on: boolean, classId: string) => saveFluffEnabled(on, classId);

export const FLUFF_ABOUT = `Fists of Fluff (best for Years 2 to 6): a teddy-bear beat ’em up toy rescue with ${LEVELS} levels, each saving one lost toy from Mr Cotton (based on the open-source Fists of Fluff by Lumi Pakkanen). Gentle: toy bops only, grumpy toys cheer up when their button pops off. ${NEW_LEVELS_A_DAY} new levels a day, replays free. Five moments need a right answer to a question from the student's own maths focus (made and marked on the server): Super Fluff (double strength for ${SUPER_SECONDS} seconds, once a level), Patch up (half the stuffing back, once a level), Back on your paws after being knocked down (once a level), each of ${HEROES_TO_UNLOCK} new heroes, and a Gold ribbon at the end of every level (${RIBBON_BONUS_PERCENT}% more buttons). A wrong answer shows the right one and the game carries on without the reward. Each upgrade bought with buttons at the workshop also needs one right answer first (a wrong answer or “Not now” keeps them unspent). A maths set is ${VISIT_QUESTIONS} questions. Points: ${VISIT_POINTS} for a finished set and 1 for each right answer in it, inside the daily points cap. Nobody is ranked. Off hides it from students.`;

/** The Maths column: how the class is going once anyone has played. Null while loading. */
export function useFluffSummary(classId: string): string | null {
  const rows = useOtherGameRows(classId);
  if (!rows) return null;
  const mine = rows.filter((r) => r.game === 'fluff');
  if (!mine.length) return 'Questions from the maths focus · nobody yet';
  const toys = mine.reduce((n, r) => n + r.value, 0);
  return `Questions from the maths focus · ${mine.length} playing · ${toys} toys rescued`;
}

/** The Progress tab's Fists of Fluff column: toys rescued (of 36). */
export const useFluffCells = (classId: string) => useOtherGameCells(classId, 'fluff', LEVELS);
