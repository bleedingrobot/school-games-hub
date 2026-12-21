import { BOOST_GIFT, NEW_ROOMS_A_DAY, RESCUE_SECONDS, VISIT_POINTS, VISIT_QUESTIONS } from '../../../shared/attic/config';
import { fetchAtticEnabled, saveAtticEnabled } from '../../data/attic';
import { useOtherGameCells, useOtherGameRows } from '../../data/otherGames';
import { useSetting } from '../../teacher/useSetting';

/**
 * Magic Attic on the teacher's Games table (docs/ATTIC-PLAN.md): the on/off switch for the class, a Maths column line
 * (from the Progress tab's one shared read) and the Progress tab's "maths sets" column. The server checks the switch on every
 * request.
 */
export function useAtticClassSwitch(classId: string) {
  return useSetting(() => fetchAtticEnabled(classId), [classId]);
}

export const saveAtticClassSwitch = (on: boolean, classId: string) => saveAtticEnabled(on, classId);

export const ATTIC_ABOUT = `Magic Attic (Years 1 to 6): a cosy hidden-object game (from the open-source Magic Attic by LumioLab): find the things on the list in magical rooms, with a gentle clock, or Relaxed mode (no clock in a room after a right maths answer at its start). Three moments need a right answer to a question from the student's own maths ladder (made and marked on the server): ${BOOST_GIFT} more boosters, ${RESCUE_SECONDS} more seconds when time runs out (once a room) and the room bonus (double coins); every room also asks one question halfway through (+10 seconds) and Relaxed mode costs one question a room. A wrong answer shows the right one and the game carries on without the reward. A set is ${VISIT_QUESTIONS} questions. Points: ${VISIT_POINTS} for a finished set and 1 for each right answer in it, inside the daily points cap. ${NEW_ROOMS_A_DAY} new rooms a day (Unlimited today lifts it; replays of rooms already cleared are free). Nobody is ranked. Off hides it from students.`;

/** The Maths column: how the class is going once anyone has played. Null while loading. */
export function useAtticSummary(classId: string): string | null {
  const rows = useOtherGameRows(classId);
  if (!rows) return null;
  const mine = rows.filter((r) => r.game === 'attic');
  if (!mine.length) return 'Questions from the maths focus · nobody yet';
  const visits = mine.reduce((n, r) => n + r.value, 0);
  return `Questions from the maths focus · ${mine.length} playing · ${visits} maths sets`;
}

/** The Progress tab's Magic Attic column: maths sets finished. */
export const useAtticCells = (classId: string) => useOtherGameCells(classId, 'attic');
