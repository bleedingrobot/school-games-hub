import { BONUS_SEEDS, CHAPTERS_A_DAY, VISIT_POINTS, VISIT_QUESTIONS } from '../../../shared/squirm/config';
import { fetchSquirmEnabled, saveSquirmEnabled } from '../../data/squirm';
import { useOtherGameCells, useOtherGameRows } from '../../data/otherGames';
import { useSetting } from '../../teacher/useSetting';

/**
 * Squirm on the teacher's Games table (docs/SQUIRM-PLAN.md): the on/off switch for the class, a Maths column line
 * (from the Progress tab's one shared read) and the Progress tab's "maths sets" column. The server checks the switch on every
 * request.
 */
export function useSquirmClassSwitch(classId: string) {
  return useSetting(() => fetchSquirmEnabled(classId), [classId]);
}

export const saveSquirmClassSwitch = (on: boolean, classId: string) => saveSquirmEnabled(on, classId);

export const SQUIRM_ABOUT = `Squirm (Years 3 to 6): a worm puzzle in a garden. Steer the worm round each patch, touch every flag and reach the burrow at the right length (from the open-source Squirm by Farzin Mirzaie). Four moments need a right answer to a question from the student's own maths ladder (made and marked on the server): a hint when the hint seeds run out, the bonus seeds on the win card (${BONUS_SEEDS} hint seeds), the garden gate to each new chapter (${CHAPTERS_A_DAY === 1 ? 'one chapter' : `${CHAPTERS_A_DAY} chapters`} a day) and trying on a wardrobe item the first time. A wrong answer shows the right one and the game carries on without the reward. A set is ${VISIT_QUESTIONS} questions. Points: ${VISIT_POINTS} for a finished set and 1 for each right answer in it, inside the daily points cap. Nobody is ranked. Off hides it from students.`;

/** The Maths column: how the class is going once anyone has played. Null while loading. */
export function useSquirmSummary(classId: string): string | null {
  const rows = useOtherGameRows(classId);
  if (!rows) return null;
  const mine = rows.filter((r) => r.game === 'squirm');
  if (!mine.length) return 'Questions from the maths focus · nobody yet';
  const visits = mine.reduce((n, r) => n + r.value, 0);
  return `Questions from the maths focus · ${mine.length} playing · ${visits} maths sets`;
}

/** The Progress tab's Squirm column: maths sets finished. */
export const useSquirmCells = (classId: string) => useOtherGameCells(classId, 'squirm');
