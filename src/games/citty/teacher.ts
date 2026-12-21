import { ADVENTURES_A_DAY, VISIT_POINTS, VISIT_QUESTIONS } from '../../../shared/citty/config';
import { fetchCittyEnabled, saveCittyEnabled } from '../../data/citty';
import { useOtherGameCells, useOtherGameRows } from '../../data/otherGames';
import { useSetting } from '../../teacher/useSetting';

/**
 * Citty on the teacher's Games table (docs/CITTY-PLAN.md): the on/off switch for the class, a Maths column line
 * (from the Progress tab's one shared read) and the Progress tab's "visits" column. The server checks the switch on every
 * request.
 */
export function useCittyClassSwitch(classId: string) {
  return useSetting(() => fetchCittyEnabled(classId), [classId]);
}

export const saveCittyClassSwitch = (on: boolean, classId: string) => saveCittyEnabled(on, classId);

export const CITTY_ABOUT = `Citty (Years 3 to 6): a 3D kitty-in-the-city adventure from the open-source Citty by Manuel Klimek. Students walk a lantern-lit town, learn spells from shopkeepers, beat roaming monsters and bosses, crack code-locks and rescue Lumia the fairy. Every spell is a question from the student's own maths focus (made and marked on the server); a stronger spell means 2 or 3 questions in a row. A wrong answer shows the right one and the spell fizzles. An adventure is ${VISIT_QUESTIONS} questions. Points: ${VISIT_POINTS} for a finished adventure and 1 for each right answer in it, inside the daily points cap. ${ADVENTURES_A_DAY} adventures a day (Unlimited today lifts it); nobody is ranked. Off hides it from students.`;

/** The Maths column: how the class is going once anyone has played. Null while loading. */
export function useCittySummary(classId: string): string | null {
  const rows = useOtherGameRows(classId);
  if (!rows) return null;
  const mine = rows.filter((r) => r.game === 'citty');
  if (!mine.length) return 'Questions from the maths focus · nobody yet';
  const visits = mine.reduce((n, r) => n + r.value, 0);
  return `Questions from the maths focus · ${mine.length} playing · ${visits} adventures`;
}

/** The Progress tab's Citty column: adventures finished. */
export const useCittyCells = (classId: string) => useOtherGameCells(classId, 'citty');
