import { NEW_REQUESTS_A_DAY, VISIT_POINTS, VISIT_QUESTIONS } from '../../../shared/hivebound/config';
import { fetchHiveboundEnabled, saveHiveboundEnabled } from '../../data/hivebound';
import { useOtherGameCells, useOtherGameRows } from '../../data/otherGames';
import { useSetting } from '../../teacher/useSetting';

/**
 * Hivebound on the teacher's Games table (docs/HIVEBOUND-PLAN.md): the on/off switch for the class, a Maths column line
 * (from the Progress tab's one shared read) and the Progress tab's "pouches flown home" column. The server checks the switch on every
 * request.
 */
export function useHiveboundClassSwitch(classId: string) {
  return useSetting(() => fetchHiveboundEnabled(classId), [classId]);
}

export const saveHiveboundClassSwitch = (on: boolean, classId: string) => saveHiveboundEnabled(on, classId);

export const HIVEBOUND_ABOUT = `Hivebound (Years 3 to 6): a cozy 3D bee game. Fly hex to hex, gather nectar, befriend wild bees and build the Queen's hive (from the open-source Hivebound by zernonia). Three moments need a right answer to a question from the student's own maths ladder (made and marked on the server): a Busy Buzz (fast wings and gathering for 90 seconds), coaxing a shy wild bee back after the befriending dance, and finding 2 more golden pollen. A wrong answer shows the right one and the game carries on without the reward. A set is ${VISIT_QUESTIONS} questions. Points: ${VISIT_POINTS} for a finished set and 1 for each right answer in it, inside the daily points cap. The Progress tab counts pouches flown home. The Queen's story gives ${NEW_REQUESTS_A_DAY} new request a day (16 in all); flying, building, bees and little wishes never stop. Nobody is ranked. Off hides it from students.`;

/** The Maths column: how the class is going once anyone has played. Null while loading. */
export function useHiveboundSummary(classId: string): string | null {
  const rows = useOtherGameRows(classId);
  if (!rows) return null;
  const mine = rows.filter((r) => r.game === 'hivebound');
  if (!mine.length) return 'Questions from the maths focus · nobody yet';
  const finishes = mine.reduce((n, r) => n + r.value, 0);
  return `Questions from the maths focus · ${mine.length} playing · ${finishes} pouches flown home`;
}

/** The Progress tab's Hivebound column: pouches flown home. */
export const useHiveboundCells = (classId: string) => useOtherGameCells(classId, 'hivebound');
