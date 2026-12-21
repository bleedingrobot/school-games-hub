import { HELPER_PIECES, NEW_ANIMALS_A_DAY, VISIT_POINTS, VISIT_QUESTIONS } from '../../../shared/safari/config';
import { fetchSafariEnabled, saveSafariEnabled } from '../../data/safari';
import { useOtherGameCells, useOtherGameRows } from '../../data/otherGames';
import { useSetting } from '../../teacher/useSetting';

/**
 * Snap Safari on the teacher's Games table (docs/SAFARI-PLAN.md): the on/off switch for the class, a Maths column line
 * (from the Progress tab's one shared read) and the Progress tab's "maths sets" column. The server checks the switch on every
 * request.
 */
export function useSafariClassSwitch(classId: string) {
  return useSetting(() => fetchSafariEnabled(classId), [classId]);
}

export const saveSafariClassSwitch = (on: boolean, classId: string) => saveSafariEnabled(on, classId);

export const SAFARI_ABOUT = `Snap Safari (Years 1 to 6, best for Years 1 to 4): an animal jigsaw where each finished animal comes alive and runs, hops, flies or swims away (from the open-source Snap Safari by Ansu Badjie), with six painted New Zealand animals added. Easy, Medium and Hard have 6, 12 and 20 pieces. A student can finish ${NEW_ANIMALS_A_DAY} new animal a day (Unlimited today lifts it); animals already finished can be built again as often as they like. Three moments need a right answer to a question from the student's own maths ladder (made and marked on the server): the Helper (${HELPER_PIECES} pieces put in place, once a puzzle), a gold star after finishing a puzzle, and unlocking each New Zealand animal. A wrong answer shows the right one and the game carries on without the reward. A set is ${VISIT_QUESTIONS} questions. Points: ${VISIT_POINTS} for a finished set and 1 for each right answer in it, inside the daily points cap. Nobody is ranked. Off hides it from students.`;

/** The Maths column: how the class is going once anyone has played. Null while loading. */
export function useSafariSummary(classId: string): string | null {
  const rows = useOtherGameRows(classId);
  if (!rows) return null;
  const mine = rows.filter((r) => r.game === 'safari');
  if (!mine.length) return 'Questions from the maths focus · nobody yet';
  const visits = mine.reduce((n, r) => n + r.value, 0);
  return `Questions from the maths focus · ${mine.length} playing · ${visits} maths sets`;
}

/** The Progress tab's Snap Safari column: maths sets finished. */
export const useSafariCells = (classId: string) => useOtherGameCells(classId, 'safari');
