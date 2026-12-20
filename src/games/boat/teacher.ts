import { LOCK_LANTERNS, VISIT_POINTS, VISIT_QUESTIONS } from '../../../shared/boat/config';
import { fetchBoatEnabled, saveBoatEnabled } from '../../data/boat';
import { useOtherGameCells, useOtherGameRows } from '../../data/otherGames';
import { useSetting } from '../../teacher/useSetting';

/**
 * Paper Boat on the teacher's Games table (docs/BOAT-PLAN.md): the on/off switch for the class, a Maths column line
 * (from the Progress tab's one shared read) and the Progress tab's "voyages" column. The server checks the switch on every
 * request.
 */
export function useBoatClassSwitch(classId: string) {
  return useSetting(() => fetchBoatEnabled(classId), [classId]);
}

export const saveBoatClassSwitch = (on: boolean, classId: string) => saveBoatEnabled(on, classId);

export const BOAT_ABOUT = `Paper Boat (Years 3 to 6): steer a paper boat down a rainy neon street at night, catching lanterns and dodging leaves, bottle caps, drains and whirlpools (from the open-source Paper Boat by heybono). Four moments need a right answer to a question from the student's own maths focus (made and marked on the server): bailing out when the boat sinks, a lock gate on the way (the gate opens only on a right answer, with ${LOCK_LANTERNS} lanterns and calmer water; a wrong answer asks another), the lantern bonus after a sail (double lanterns) and every boat bought in the Boat Shed. A wrong answer shows the right one and the game carries on without the reward. A voyage is ${VISIT_QUESTIONS} questions. Points: ${VISIT_POINTS} for a finished voyage and 1 for each right answer in it, inside the daily points cap. No daily limit, nobody is ranked. Off hides it from students.`;

/** The Maths column: how the class is going once anyone has played. Null while loading. */
export function useBoatSummary(classId: string): string | null {
  const rows = useOtherGameRows(classId);
  if (!rows) return null;
  const mine = rows.filter((r) => r.game === 'boat');
  if (!mine.length) return 'Questions from the maths focus · nobody yet';
  const visits = mine.reduce((n, r) => n + r.value, 0);
  return `Questions from the maths focus · ${mine.length} playing · ${visits} voyages`;
}

/** The Progress tab's Paper Boat column: voyages finished. */
export const useBoatCells = (classId: string) => useOtherGameCells(classId, 'boat');
