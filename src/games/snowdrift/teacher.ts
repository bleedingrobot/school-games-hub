import { FLAKE_COINS, GIFT_BONUS, VISIT_POINTS, VISIT_QUESTIONS } from '../../../shared/snowdrift/config';
import { fetchSnowdriftEnabled, saveSnowdriftEnabled } from '../../data/snowdrift';
import { useOtherGameCells, useOtherGameRows } from '../../data/otherGames';
import { useSetting } from '../../teacher/useSetting';

/**
 * Snowdrift Valley on the teacher's Games table (docs/SNOWDRIFT-PLAN.md): the on/off switch for the class, a Maths column line
 * (from the Progress tab's one shared read) and the Progress tab's "maths sets" column. The server checks the switch on every
 * request.
 */
export function useSnowdriftClassSwitch(classId: string) {
  return useSetting(() => fetchSnowdriftEnabled(classId), [classId]);
}

export const saveSnowdriftClassSwitch = (on: boolean, classId: string) => saveSnowdriftEnabled(on, classId);

export const SNOWDRIFT_ABOUT = `Snowdrift Valley (Years 3 to 6): a cozy 3D Christmas penguin valley, waddle, belly-slide, ice fish, brew cocoa and find hidden gifts (from the open-source Snowdrift Valley by zaydm2, MIT). Four moments need a right answer to a question from the student's own maths ladder (made and marked on the server): the gift bonus when a hidden gift is found (+${GIFT_BONUS} coins), doubling the coins for a fish, the lucky snowflake (+${FLAKE_COINS} coins, every so often) and the Outfitter deal (half price). A wrong answer shows the right one and the game carries on without the reward. A set is ${VISIT_QUESTIONS} questions. Points: ${VISIT_POINTS} for a finished set and 1 for each right answer in it, inside the daily points cap. No chat and no typed names. Nobody is ranked. Off hides it from students.`;

/** The Maths column: how the class is going once anyone has played. Null while loading. */
export function useSnowdriftSummary(classId: string): string | null {
  const rows = useOtherGameRows(classId);
  if (!rows) return null;
  const mine = rows.filter((r) => r.game === 'snowdrift');
  if (!mine.length) return 'Questions from the maths focus · nobody yet';
  const visits = mine.reduce((n, r) => n + r.value, 0);
  return `Questions from the maths focus · ${mine.length} playing · ${visits} maths sets`;
}

/** The Progress tab's Snowdrift Valley column: maths sets finished. */
export const useSnowdriftCells = (classId: string) => useOtherGameCells(classId, 'snowdrift');
