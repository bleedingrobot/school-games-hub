import { NEW_COURSES_A_DAY, VISIT_POINTS, VISIT_QUESTIONS } from '../../../shared/doodle/config';
import { fetchDoodleEnabled, saveDoodleEnabled } from '../../data/doodle';
import { useOtherGameCells, useOtherGameRows } from '../../data/otherGames';
import { useSetting } from '../../teacher/useSetting';

/**
 * Doodle Drive on the teacher's Games table (docs/DOODLE-PLAN.md): the on/off switch for the class, a Maths column line
 * (from the Progress tab's one shared read) and the Progress tab's "courses finished" column. The server checks the switch on every
 * request.
 */
export function useDoodleClassSwitch(classId: string) {
  return useSetting(() => fetchDoodleEnabled(classId), [classId]);
}

export const saveDoodleClassSwitch = (on: boolean, classId: string) => saveDoodleEnabled(on, classId);

export const DOODLE_ABOUT = `Doodle Drive (Years 3 to 6): draw any machine with a finger, press Go, and real physics drives it over hills to the flag (from the open-source Doodle Drive by Pratyush Shivam, plus five harder courses; each course opens once the one before is finished; ${NEW_COURSES_A_DAY} new courses a day, Unlimited today lifts it, replays are free). Reaching the flag needs a right answer to finish the course, and three more moments need a right answer to a question from the student's own maths ladder (made and marked on the server): a turbo (stronger motors for one go), the tow truck (puts a stuck machine back on its wheels, once a go) and the first go with a new magic paint. A wrong answer shows the right one and the game carries on without the reward. A set is ${VISIT_QUESTIONS} questions. Points: ${VISIT_POINTS} for a finished set and 1 for each right answer in it, inside the daily points cap. The Progress tab counts courses finished. Nobody is ranked. Off hides it from students.`;

/** The Maths column: how the class is going once anyone has played. Null while loading. */
export function useDoodleSummary(classId: string): string | null {
  const rows = useOtherGameRows(classId);
  if (!rows) return null;
  const mine = rows.filter((r) => r.game === 'doodle');
  if (!mine.length) return 'Questions from the maths focus · nobody yet';
  const finishes = mine.reduce((n, r) => n + r.value, 0);
  return `Questions from the maths focus · ${mine.length} playing · ${finishes} courses finished`;
}

/** The Progress tab's Doodle Drive column: courses finished. */
export const useDoodleCells = (classId: string) => useOtherGameCells(classId, 'doodle');
