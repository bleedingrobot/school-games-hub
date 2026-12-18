import { VISIT_POINTS, VISIT_QUESTIONS } from '../../../shared/snack/config';
import { fetchSnackEnabled, saveSnackEnabled } from '../../data/snack';
import { useOtherGameCells, useOtherGameRows } from '../../data/otherGames';
import { useSetting } from '../../teacher/useSetting';

/**
 * Snack Hole on the teacher's Games table (docs/SNACK-PLAN.md): the on/off switch for the class, a Maths column line
 * (from the Progress tab's one shared read) and the Progress tab's "snack stacks" column. The server checks the switch on every
 * request.
 */
export function useSnackClassSwitch(classId: string) {
  return useSetting(() => fetchSnackEnabled(classId), [classId]);
}

export const saveSnackClassSwitch = (on: boolean, classId: string) => saveSnackEnabled(on, classId);

export const SNACK_ABOUT = `Snack Hole (Years 3 to 6): steer a hungry hole that swallows cones, cars, houses and planes to grow, from the open-source Snack Hole by SamadiPour. Three moments need a right answer to a question from the student's own maths focus (made and marked on the server): 10 seconds of extra time when a round's clock runs out, a 25% cash bonus after a round, and every upgrade bought in the shop. A wrong answer shows the right one and keeps the student's cash. A snack stack is ${VISIT_QUESTIONS} questions. Points: ${VISIT_POINTS} for a finished stack and 1 for each right answer in it, inside the daily points cap. No daily limit, nobody is ranked. Off hides it from students.`;

/** The Maths column: how the class is going once anyone has played. Null while loading. */
export function useSnackSummary(classId: string): string | null {
  const rows = useOtherGameRows(classId);
  if (!rows) return null;
  const mine = rows.filter((r) => r.game === 'snack');
  if (!mine.length) return 'Questions from the maths focus · nobody yet';
  const visits = mine.reduce((n, r) => n + r.value, 0);
  return `Questions from the maths focus · ${mine.length} playing · ${visits} snack stacks`;
}

/** The Progress tab's Snack Hole column: snack stacks finished. */
export const useSnackCells = (classId: string) => useOtherGameCells(classId, 'snack');
