import { VISIT_POINTS, VISIT_QUESTIONS } from '../../../shared/derby/config';
import { fetchDerbyEnabled, saveDerbyEnabled } from '../../data/derby';
import { useOtherGameCells, useOtherGameRows } from '../../data/otherGames';
import { useSetting } from '../../teacher/useSetting';

/**
 * Demolition Derby on the teacher's Games table (docs/DERBY-PLAN.md): the on/off switch for the class, a Maths column line
 * (from the Progress tab's one shared read) and the Progress tab's "sets" column. The server checks the switch on every
 * request.
 */
export function useDerbyClassSwitch(classId: string) {
  return useSetting(() => fetchDerbyEnabled(classId), [classId]);
}

export const saveDerbyClassSwitch = (on: boolean, classId: string) => saveDerbyEnabled(on, classId);

export const DERBY_ABOUT = `Demolition Derby (Years 3 to 6): 3D smash-up cars. Race a dirt figure 8 whose straights cross in the middle, or bump and spin the other cars in a floodlit Bowl (last car running wins). Cars dent and lose parts; cars only, no drivers shown (from the open-source Demolition Derby by kjregan120 and Patrick Hable). Four moments need a right answer to a question from the student's own maths focus (made and marked on the server): the Pit crew when the car is badly hurt (fixes most of the damage, once a match), a Second chance when knocked out (once a match), Double points after a match, and each of the 3 locked cars and 5 locked paints. A wrong answer shows the right one and the game carries on without the reward. A maths set is ${VISIT_QUESTIONS} questions. Points: ${VISIT_POINTS} for a finished set and 1 for each right answer in it, inside the daily points cap. No daily limit, nobody is ranked. Off hides it from students.`;

/** The Maths column: how the class is going once anyone has played. Null while loading. */
export function useDerbySummary(classId: string): string | null {
  const rows = useOtherGameRows(classId);
  if (!rows) return null;
  const mine = rows.filter((r) => r.game === 'derby');
  if (!mine.length) return 'Questions from the maths focus · nobody yet';
  const visits = mine.reduce((n, r) => n + r.value, 0);
  return `Questions from the maths focus · ${mine.length} playing · ${visits} maths sets`;
}

/** The Progress tab's Demolition Derby column: maths sets finished. */
export const useDerbyCells = (classId: string) => useOtherGameCells(classId, 'derby');
