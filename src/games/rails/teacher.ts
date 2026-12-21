import { GRANTS_A_DAY, GRANT_GOLD, VISIT_POINTS, VISIT_QUESTIONS } from '../../../shared/rails/config';
import { fetchRailsEnabled, saveRailsEnabled } from '../../data/rails';
import { useOtherGameCells, useOtherGameRows } from '../../data/otherGames';
import { useSetting } from '../../teacher/useSetting';

/**
 * Rail Builder on the teacher's Games table (docs/RAILS-PLAN.md): the on/off switch for the class, a Maths column line
 * (from the Progress tab's one shared read) and the Progress tab's "maths sets" column. The server checks the switch on every
 * request.
 */
export function useRailsClassSwitch(classId: string) {
  return useSetting(() => fetchRailsEnabled(classId), [classId]);
}

export const saveRailsClassSwitch = (on: boolean, classId: string) => saveRailsEnabled(on, classId);

export const RAILS_ABOUT = `Rail Builder (Years 3 to 6): a 3D railway builder. Tap the ground to build stations; track and trains follow, and passengers pay gold (from the open-source Rail Builder by Simon Glenn). Three moments need a right answer to a question from the student's own maths ladder (made and marked on the server): a gold delivery (${GRANT_GOLD} gold, up to ${GRANTS_A_DAY} a day), doubling a goal's gold, and cutting the ribbon on the first train of each new kind (it's free). A wrong answer shows the right one and the game carries on without the reward. A set is ${VISIT_QUESTIONS} questions. Points: ${VISIT_POINTS} for a finished set and 1 for each right answer in it, inside the daily points cap. Nobody is ranked. Off hides it from students.`;

/** The Maths column: how the class is going once anyone has played. Null while loading. */
export function useRailsSummary(classId: string): string | null {
  const rows = useOtherGameRows(classId);
  if (!rows) return null;
  const mine = rows.filter((r) => r.game === 'rails');
  if (!mine.length) return 'Questions from the maths focus · nobody yet';
  const visits = mine.reduce((n, r) => n + r.value, 0);
  return `Questions from the maths focus · ${mine.length} playing · ${visits} maths sets`;
}

/** The Progress tab's Rail Builder column: maths sets finished. */
export const useRailsCells = (classId: string) => useOtherGameCells(classId, 'rails');
