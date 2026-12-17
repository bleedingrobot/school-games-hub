import { VISIT_POINTS, VISIT_QUESTIONS } from '../../../shared/cozy/config';
import { fetchCozyEnabled, saveCozyEnabled } from '../../data/cozy';
import { useOtherGameCells, useOtherGameRows } from '../../data/otherGames';
import { useSetting } from '../../teacher/useSetting';

/**
 * Cozy Island on the teacher's Games table (docs/COZY-PLAN.md): the on/off switch for the class, a Maths column line
 * (from the Progress tab's one shared read) and the Progress tab's "visits" column. The server checks the switch on every
 * request.
 */
export function useCozyClassSwitch(classId: string) {
  return useSetting(() => fetchCozyEnabled(classId), [classId]);
}

export const saveCozyClassSwitch = (on: boolean, classId: string) => saveCozyEnabled(on, classId);

export const COZY_ABOUT = `Cozy Island (Years 2 to 6): a calm 3D island with Mochi the cat, from the open-source Cozy Island by Juwen Lie. Students fish, garden, cook at the campfire and photograph birds; each of those rewards needs a right answer to a question from the student's own maths focus (made and marked on the server). A wrong answer shows the right one and the fish gets away (or the plant waits, the dish burns, the bird flies off). Tea breathing and the sunset viewpoint are calm breaks with no maths. A visit is ${VISIT_QUESTIONS} questions. Points: ${VISIT_POINTS} for a finished visit and 1 for each right answer in it, inside the daily points cap. No time limit, no daily limit, nobody is ranked. Off hides it from students.`;

/** The Maths column: how the class is going once anyone has played. Null while loading. */
export function useCozySummary(classId: string): string | null {
  const rows = useOtherGameRows(classId);
  if (!rows) return null;
  const mine = rows.filter((r) => r.game === 'cozy');
  if (!mine.length) return 'Questions from the maths focus · nobody yet';
  const visits = mine.reduce((n, r) => n + r.value, 0);
  return `Questions from the maths focus · ${mine.length} playing · ${visits} visits`;
}

/** The Progress tab's Cozy Island column: visits finished. */
export const useCozyCells = (classId: string) => useOtherGameCells(classId, 'cozy');
