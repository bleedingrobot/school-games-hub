import { ROUNDS_A_DAY, VISIT_POINTS, VISIT_QUESTIONS } from '../../../shared/golf/config';
import { fetchGolfEnabled, saveGolfEnabled } from '../../data/golf';
import { useOtherGameCells, useOtherGameRows } from '../../data/otherGames';
import { useSetting } from '../../teacher/useSetting';

/**
 * Mini Golf on the teacher's Games table (docs/GOLF-PLAN.md): the on/off switch for the class, a Maths column line
 * (from the Progress tab's one shared read) and the Progress tab's "rounds" column. The server checks the switch on every
 * request.
 */
export function useGolfClassSwitch(classId: string) {
  return useSetting(() => fetchGolfEnabled(classId), [classId]);
}

export const saveGolfClassSwitch = (on: boolean, classId: string) => saveGolfEnabled(on, classId);

export const GOLF_ABOUT = `Mini Golf (Years 3 to 6): nine holes of 3D mini golf. Drag back from the ball to aim and putt (from the open-source Pocket Links by CTBot000). Three moments need a right answer to a question from the student's own maths ladder (made and marked on the server): the putt line (shows where this putt will roll), a mulligan (takes the last stroke back, once a hole) and the first go with a new golf ball. A wrong answer shows the right one and the game carries on without the reward. A set is ${VISIT_QUESTIONS} questions. Points: ${VISIT_POINTS} for a finished set and 1 for each right answer in it, inside the daily points cap. The Progress tab counts rounds played. ${ROUNDS_A_DAY} rounds a day (Unlimited today lifts it); nobody is ranked. Off hides it from students.`;

/** The Maths column: how the class is going once anyone has played. Null while loading. */
export function useGolfSummary(classId: string): string | null {
  const rows = useOtherGameRows(classId);
  if (!rows) return null;
  const mine = rows.filter((r) => r.game === 'golf');
  if (!mine.length) return 'Questions from the maths focus · nobody yet';
  const rounds = mine.reduce((n, r) => n + r.value, 0);
  return `Questions from the maths focus · ${mine.length} playing · ${rounds} rounds`;
}

/** The Progress tab's Mini Golf column: rounds played. */
export const useGolfCells = (classId: string) => useOtherGameCells(classId, 'golf');
