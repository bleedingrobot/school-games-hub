import { NEW_TABLES_A_DAY, VISIT_POINTS, VISIT_QUESTIONS } from '../../../shared/hockey/config';
import { fetchHockeyEnabled, saveHockeyEnabled } from '../../data/hockey';
import { useOtherGameCells, useOtherGameRows } from '../../data/otherGames';
import { useSetting } from '../../teacher/useSetting';

/**
 * Atelier Air Hockey on the teacher's Games table (docs/HOCKEY-PLAN.md): the on/off switch for the class, a Maths column line
 * (from the Progress tab's one shared read) and the Progress tab's "maths sets" column. The server checks the switch on every
 * request.
 */
export function useHockeyClassSwitch(classId: string) {
  return useSetting(() => fetchHockeyEnabled(classId), [classId]);
}

export const saveHockeyClassSwitch = (on: boolean, classId: string) => saveHockeyEnabled(on, classId);

export const HOCKEY_ABOUT = `Atelier Air Hockey (Years 3 to 6): air hockey against three computer rivals or two players on one screen, on ten themed tables, ${NEW_TABLES_A_DAY} new table a day (Unlimited today lifts it; tables already opened are free) (from the open-source Atelier Air Hockey by Hans Sai; online play taken out). These need a right answer to a question from the student's own maths ladder (made and marked on the server): blocking each goal the computer scores, confirming each goal in two-player games, a head start (the next match starts 1-0), opening a locked table and playing with a newly unlocked mallet colour the first time. A wrong answer shows the right one and the game carries on without the reward. A set is ${VISIT_QUESTIONS} questions. Points: ${VISIT_POINTS} for a finished set and 1 for each right answer in it, inside the daily points cap. Nobody is ranked. Off hides it from students.`;

/** The Maths column: how the class is going once anyone has played. Null while loading. */
export function useHockeySummary(classId: string): string | null {
  const rows = useOtherGameRows(classId);
  if (!rows) return null;
  const mine = rows.filter((r) => r.game === 'hockey');
  if (!mine.length) return 'Questions from the maths focus · nobody yet';
  const visits = mine.reduce((n, r) => n + r.value, 0);
  return `Questions from the maths focus · ${mine.length} playing · ${visits} maths sets`;
}

/** The Progress tab's Atelier Air Hockey column: maths sets finished. */
export const useHockeyCells = (classId: string) => useOtherGameCells(classId, 'hockey');
