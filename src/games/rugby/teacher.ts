import { VISIT_POINTS, VISIT_QUESTIONS, MATCHES_A_DAY } from '../../../shared/rugby/config';
import { fetchRugbyEnabled, saveRugbyEnabled } from '../../data/rugby';
import { useOtherGameCells, useOtherGameRows } from '../../data/otherGames';
import { useSetting } from '../../teacher/useSetting';

/**
 * Rugby Goal Kick on the teacher's Games table (docs/RUGBY-PLAN.md): the on/off switch for the class, a Maths column line
 * (from the Progress tab's one shared read) and the Progress tab's "sets" column. The server checks the switch on every
 * request.
 */
export function useRugbyClassSwitch(classId: string) {
  return useSetting(() => fetchRugbyEnabled(classId), [classId]);
}

export const saveRugbyClassSwitch = (on: boolean, classId: string) => saveRugbyEnabled(on, classId);

export const RUGBY_ABOUT = `Rugby Goal Kick (Years 3 to 6): kick conversions at a sunny Kiwi park. Place the tee, read the wind and pull back to kick between the posts, in Match, Pressure, Daily and Practice modes (from the open-source Rugby Goal Kick by Neo Malesa). Four moments need a right answer to a question from the student's own maths focus (made and marked on the server): a Goal bonus after every goal in Match and Daily (+1 point on the match score), a Coach's tip (the whole aim line for one kick), a Second chance at a missed kick (once a game) and each new ball design. A wrong answer shows the right one and the game carries on without the reward. A pupil can start ${MATCHES_A_DAY} matches a day (Unlimited today lifts it; a Double Turns Day doubles it). A maths set is ${VISIT_QUESTIONS} questions. Points: ${VISIT_POINTS} for a finished set and 1 for each right answer in it, inside the daily points cap. Nobody is ranked. Off hides it from students.`;

/** The Maths column: how the class is going once anyone has played. Null while loading. */
export function useRugbySummary(classId: string): string | null {
  const rows = useOtherGameRows(classId);
  if (!rows) return null;
  const mine = rows.filter((r) => r.game === 'rugby');
  if (!mine.length) return 'Questions from the maths focus · nobody yet';
  const visits = mine.reduce((n, r) => n + r.value, 0);
  return `Questions from the maths focus · ${mine.length} playing · ${visits} maths sets`;
}

/** The Progress tab's Rugby Goal Kick column: maths sets finished. */
export const useRugbyCells = (classId: string) => useOtherGameCells(classId, 'rugby');
