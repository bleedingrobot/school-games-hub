import { BONUS_PERCENT, NEW_LEVELS_A_DAY, VISIT_POINTS, VISIT_QUESTIONS } from '../../../shared/cranky/config';
import { fetchCrankyEnabled, saveCrankyEnabled } from '../../data/cranky';
import { useOtherGameCells, useOtherGameRows } from '../../data/otherGames';
import { useSetting } from '../../teacher/useSetting';

/**
 * Cranky Coop on the teacher's Games table (docs/CRANKY-PLAN.md): the on/off switch for the class, a Maths column line
 * (from the Progress tab's one shared read) and the Progress tab's "maths sets" column. The server checks the switch on every
 * request.
 */
export function useCrankyClassSwitch(classId: string) {
  return useSetting(() => fetchCrankyEnabled(classId), [classId]);
}

export const saveCrankyClassSwitch = (on: boolean, classId: string) => saveCrankyEnabled(on, classId);

export const CRANKY_ABOUT = `Cranky Coop (Years 3 to 6): a farmyard slingshot game, fling cranky hens at raccoons hiding in barn forts (from the open-source Cranky Coop by John Houser). Four moments need a right answer to a question from the student's own maths ladder (made and marked on the server): a spare hen when the last hen is used (once a level), a bonus power hen (once a level), the egg bonus after clearing a level (+${BONUS_PERCENT}% score) and trying a newly unlocked hat the first time. A wrong answer shows the right one and the game carries on without the reward. A set is ${VISIT_QUESTIONS} questions. Points: ${VISIT_POINTS} for a finished set and 1 for each right answer in it, inside the daily points cap. ${NEW_LEVELS_A_DAY} new levels a day (Unlimited today lifts it; replays of levels already cleared are free). Nobody is ranked. Off hides it from students.`;

/** The Maths column: how the class is going once anyone has played. Null while loading. */
export function useCrankySummary(classId: string): string | null {
  const rows = useOtherGameRows(classId);
  if (!rows) return null;
  const mine = rows.filter((r) => r.game === 'cranky');
  if (!mine.length) return 'Questions from the maths focus · nobody yet';
  const visits = mine.reduce((n, r) => n + r.value, 0);
  return `Questions from the maths focus · ${mine.length} playing · ${visits} maths sets`;
}

/** The Progress tab's Cranky Coop column: maths sets finished. */
export const useCrankyCells = (classId: string) => useOtherGameCells(classId, 'cranky');
