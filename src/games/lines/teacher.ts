import { GRANTS_A_DAY, GRANT_MONEY, VISIT_POINTS, VISIT_QUESTIONS } from '../../../shared/lines/config';
import { fetchLinesEnabled, saveLinesEnabled } from '../../data/lines';
import { useOtherGameCells, useOtherGameRows } from '../../data/otherGames';
import { useSetting } from '../../teacher/useSetting';

/**
 * Little Lines on the teacher's Games table (docs/LINES-PLAN.md): the on/off switch for the class, a Maths column line
 * (from the Progress tab's one shared read) and the Progress tab's "maths sets" column. The server checks the switch on every
 * request.
 */
export function useLinesClassSwitch(classId: string) {
  return useSetting(() => fetchLinesEnabled(classId), [classId]);
}

export const saveLinesClassSwitch = (on: boolean, classId: string) => saveLinesEnabled(on, classId);

export const LINES_ABOUT = `Little Lines (Years 3 to 6): a cosy 3D railway builder. Lay track between hamlets, build stations, and the places joined by train grow into towns (from the open-source Little Lines by Daniel Raphael). Three moments need a right answer to a question from the student's own maths ladder (made and marked on the server): a railway grant ($${GRANT_MONEY.toLocaleString('en-NZ')}, up to ${GRANTS_A_DAY} a day), doubling a milestone's grant, and cutting the ribbon on the first of each new kind of building (it's free). A wrong answer shows the right one and the game carries on without the reward. A set is ${VISIT_QUESTIONS} questions. Points: ${VISIT_POINTS} for a finished set and 1 for each right answer in it, inside the daily points cap. Nobody is ranked. Off hides it from students.`;

/** The Maths column: how the class is going once anyone has played. Null while loading. */
export function useLinesSummary(classId: string): string | null {
  const rows = useOtherGameRows(classId);
  if (!rows) return null;
  const mine = rows.filter((r) => r.game === 'lines');
  if (!mine.length) return 'Questions from the maths focus · nobody yet';
  const visits = mine.reduce((n, r) => n + r.value, 0);
  return `Questions from the maths focus · ${mine.length} playing · ${visits} maths sets`;
}

/** The Progress tab's Little Lines column: maths sets finished. */
export const useLinesCells = (classId: string) => useOtherGameCells(classId, 'lines');
