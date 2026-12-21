import { BONUS_PERCENT, EXTRA_SECONDS, LUCKY_SECONDS, VISIT_POINTS, VISIT_QUESTIONS, SESSIONS_A_DAY } from '../../../shared/halfpipe/config';
import { fetchHalfpipeEnabled, saveHalfpipeEnabled } from '../../data/halfpipe';
import { useOtherGameCells, useOtherGameRows } from '../../data/otherGames';
import { useSetting } from '../../teacher/useSetting';

/**
 * Skateboard Halfpipe on the teacher's Games table (docs/HALFPIPE-PLAN.md): the on/off switch for the class, a Maths column line
 * (from the Progress tab's one shared read) and the Progress tab's "maths sets" column. The server checks the switch on every
 * request.
 */
export function useHalfpipeClassSwitch(classId: string) {
  return useSetting(() => fetchHalfpipeEnabled(classId), [classId]);
}

export const saveHalfpipeClassSwitch = (on: boolean, classId: string) => saveHalfpipeEnabled(on, classId);

export const HALFPIPE_ABOUT = `Skateboard Halfpipe (Years 3 to 6): a 3D skate park with a skateboard, scooter or BMX (from the open-source Skateboard Halfpipe by Matthias Max). Four moments need a right answer to a question from the student's own maths ladder (made and marked on the server): ${EXTRA_SECONDS} seconds of extra time when a 60-second session runs out (once a session), a lucky start (double points for ${LUCKY_SECONDS} seconds), the session bonus after a session (+${BONUS_PERCENT}% score) and the first go on a newly unlocked ride or park. A wrong answer shows the right one and the game carries on without the reward. A pupil can start ${SESSIONS_A_DAY} sessions a day (Unlimited today lifts it; a Double Turns Day doubles it). A set is ${VISIT_QUESTIONS} questions. Points: ${VISIT_POINTS} for a finished set and 1 for each right answer in it, inside the daily points cap. Nobody is ranked. Off hides it from students.`;

/** The Maths column: how the class is going once anyone has played. Null while loading. */
export function useHalfpipeSummary(classId: string): string | null {
  const rows = useOtherGameRows(classId);
  if (!rows) return null;
  const mine = rows.filter((r) => r.game === 'halfpipe');
  if (!mine.length) return 'Questions from the maths focus · nobody yet';
  const visits = mine.reduce((n, r) => n + r.value, 0);
  return `Questions from the maths focus · ${mine.length} playing · ${visits} maths sets`;
}

/** The Progress tab's Skateboard Halfpipe column: maths sets finished. */
export const useHalfpipeCells = (classId: string) => useOtherGameCells(classId, 'halfpipe');
