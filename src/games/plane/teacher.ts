import { VISIT_POINTS, VISIT_QUESTIONS } from '../../../shared/plane/config';
import { fetchPlaneEnabled, savePlaneEnabled } from '../../data/plane';
import { useOtherGameCells, useOtherGameRows } from '../../data/otherGames';
import { useSetting } from '../../teacher/useSetting';

/**
 * Paper Plane on the teacher's Games table (docs/PLANE-PLAN.md): the on/off switch for the class, a Maths column line
 * (from the Progress tab's one shared read) and the Progress tab's "rounds logged" column. The server checks the switch on every
 * request.
 */
export function usePlaneClassSwitch(classId: string) {
  return useSetting(() => fetchPlaneEnabled(classId), [classId]);
}

export const savePlaneClassSwitch = (on: boolean, classId: string) => savePlaneEnabled(on, classId);

export const PLANE_ABOUT = `Paper Plane (Years 3 to 6): pull back and throw a paper plane out of the window, hold to lift the nose, and ride warm air over a hand-drawn town (from the open-source Paper Plane by Pratyush Shivam; a new sky each day, three throws a round, no daily limit). Five moments need a right answer to a question from the student's own maths ladder (made and marked on the server): the log book stamp after each round, a checkpoint every 200 m of a flight (a gust that carries the plane on; a wrong answer or Not now takes 50 m off that flight), a tail wind (a much longer next throw), a bonus throw at the end of a round and the first fold of a new paper. A wrong answer shows the right one and the game carries on without the reward. A set is ${VISIT_QUESTIONS} questions. Points: ${VISIT_POINTS} for a finished set and 1 for each right answer in it, inside the daily points cap. The Progress tab counts rounds logged. Nobody is ranked. Off hides it from students.`;

/** The Maths column: how the class is going once anyone has played. Null while loading. */
export function usePlaneSummary(classId: string): string | null {
  const rows = useOtherGameRows(classId);
  if (!rows) return null;
  const mine = rows.filter((r) => r.game === 'plane');
  if (!mine.length) return 'Questions from the maths focus · nobody yet';
  const rounds = mine.reduce((n, r) => n + r.value, 0);
  return `Questions from the maths focus · ${mine.length} playing · ${rounds} rounds logged`;
}

/** The Progress tab's Paper Plane column: rounds logged. */
export const usePlaneCells = (classId: string) => useOtherGameCells(classId, 'plane');
