import { NEW_TRAYS_A_DAY, VISIT_POINTS, VISIT_QUESTIONS } from '../../../shared/bite/config';
import { fetchBiteEnabled, saveBiteEnabled } from '../../data/bite';
import { useOtherGameCells, useOtherGameRows } from '../../data/otherGames';
import { useSetting } from '../../teacher/useSetting';

/**
 * Bite on the teacher's Games table (docs/BITE-PLAN.md): the on/off switch for the class, a Maths column line
 * (from the Progress tab's one shared read) and the Progress tab's "goes" column. The server checks the switch on every
 * request.
 */
export function useBiteClassSwitch(classId: string) {
  return useSetting(() => fetchBiteEnabled(classId), [classId]);
}

export const saveBiteClassSwitch = (on: boolean, classId: string) => saveBiteEnabled(on, classId);

export const BITE_ABOUT = `Bite (Years 3 to 6): steer a round candy about a sweet tray, eat sprinkles, bite pieces off bigger candies and swallow small ones. Sweet Road has 20 trays with three stars each; the first three are open, then ${NEW_TRAYS_A_DAY} new tray a day (Unlimited today lifts it; replays are free). Free Play, 3 Minutes and Candy of the Day are always open (from the open-source BITE.io by Antropos7). Five moments need a right answer to a question from the student's own maths ladder (made and marked on the server): a sugar rush (once a go), coming back after being eaten (once a go in Free Play), the gold star after clearing a tray, each new look, and double sugar at the end of a go. A wrong answer shows the right one and the game carries on without the reward. A set is ${VISIT_QUESTIONS} questions. Points: ${VISIT_POINTS} for a finished set and 1 for each right answer in it, inside the daily points cap. The Progress tab counts goes finished. Off hides it from students.`;

/** The Maths column: how the class is going once anyone has played. Null while loading. */
export function useBiteSummary(classId: string): string | null {
  const rows = useOtherGameRows(classId);
  if (!rows) return null;
  const mine = rows.filter((r) => r.game === 'bite');
  if (!mine.length) return 'Questions from the maths focus · nobody yet';
  const finishes = mine.reduce((n, r) => n + r.value, 0);
  return `Questions from the maths focus · ${mine.length} playing · ${finishes} goes finished`;
}

/** The Progress tab's Bite column: goes finished. */
export const useBiteCells = (classId: string) => useOtherGameCells(classId, 'bite');
