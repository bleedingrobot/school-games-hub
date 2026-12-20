import { VISIT_POINTS, VISIT_QUESTIONS } from '../../../shared/spout/config';
import { fetchSpoutEnabled, saveSpoutEnabled } from '../../data/spout';
import { useOtherGameCells, useOtherGameRows } from '../../data/otherGames';
import { useSetting } from '../../teacher/useSetting';

/**
 * Spout Town on the teacher's Games table (docs/SPOUT-PLAN.md): the on/off switch for the class, a Maths column line
 * (from the Progress tab's one shared read) and the Progress tab's "brick carts" column. The server checks the switch on every
 * request.
 */
export function useSpoutClassSwitch(classId: string) {
  return useSetting(() => fetchSpoutEnabled(classId), [classId]);
}

export const saveSpoutClassSwitch = (on: boolean, classId: string) => saveSpoutEnabled(on, classId);

export const SPOUT_ABOUT = `Spout Town (Years 3 to 6): steer a magic spout that builds a 3D town out of bare ground, from benches to skyscrapers (Snack Hole played in reverse, from the open-source Snack Hole by SamadiPour). Three moments need a right answer to a question from the student's own maths focus (made and marked on the server): 10 seconds of extra time when a round's clock runs out, a 25% cash bonus after a round, and every upgrade bought in the shop. A wrong answer shows the right one and keeps the student's cash. A brick cart is ${VISIT_QUESTIONS} questions. Points: ${VISIT_POINTS} for a finished stack and 1 for each right answer in it, inside the daily points cap. 10 rounds a day, nobody is ranked. Off hides it from students.`;

/** The Maths column: how the class is going once anyone has played. Null while loading. */
export function useSpoutSummary(classId: string): string | null {
  const rows = useOtherGameRows(classId);
  if (!rows) return null;
  const mine = rows.filter((r) => r.game === 'spout');
  if (!mine.length) return 'Questions from the maths focus · nobody yet';
  const visits = mine.reduce((n, r) => n + r.value, 0);
  return `Questions from the maths focus · ${mine.length} playing · ${visits} brick carts`;
}

/** The Progress tab's Spout Town column: brick carts finished. */
export const useSpoutCells = (classId: string) => useOtherGameCells(classId, 'spout');
