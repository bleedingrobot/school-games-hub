import { NEW_JOBS_A_DAY, VISIT_POINTS, VISIT_QUESTIONS } from '../../../shared/toybox/config';
import { fetchToyboxEnabled, saveToyboxEnabled } from '../../data/toybox';
import { useOtherGameCells, useOtherGameRows } from '../../data/otherGames';
import { useSetting } from '../../teacher/useSetting';

/**
 * Toybox Crew on the teacher's Games table (docs/TOYBOX-PLAN.md): the on/off switch for the class, a Maths column line
 * (from the Progress tab's one shared read) and the Progress tab's "goes" column. The server checks the switch on every
 * request.
 */
export function useToyboxClassSwitch(classId: string) {
  return useSetting(() => fetchToyboxEnabled(classId), [classId]);
}

export const saveToyboxClassSwitch = (on: boolean, classId: string) => saveToyboxEnabled(on, classId);

export const TOYBOX_ABOUT = `Toybox Crew (Years 3 to 6): steer a round candy about a sweet tray, eat sprinkles, toybox pieces off bigger candies and swallow small ones. Job Board has 20 trays with three stars each; the first three are open, then ${NEW_JOBS_A_DAY} new tray a day (Unlimited today lifts it; replays are free). Free Play, 3 Minutes and Candy of the Day are always open (from the open-source BITE.io by Antropos7). Five moments need a right answer to a question from the student's own maths ladder (made and marked on the server): a sugar rush (once a go), coming back after being eaten (once a go in Free Play), the gold star after clearing a tray, each new look, and double sugar at the end of a go. A wrong answer shows the right one and the game carries on without the reward. A set is ${VISIT_QUESTIONS} questions. Points: ${VISIT_POINTS} for a finished set and 1 for each right answer in it, inside the daily points cap. The Progress tab counts goes finished. Off hides it from students.`;

/** The Maths column: how the class is going once anyone has played. Null while loading. */
export function useToyboxSummary(classId: string): string | null {
  const rows = useOtherGameRows(classId);
  if (!rows) return null;
  const mine = rows.filter((r) => r.game === 'toybox');
  if (!mine.length) return 'Questions from the maths focus · nobody yet';
  const finishes = mine.reduce((n, r) => n + r.value, 0);
  return `Questions from the maths focus · ${mine.length} playing · ${finishes} goes finished`;
}

/** The Progress tab's Toybox Crew column: goes finished. */
export const useToyboxCells = (classId: string) => useOtherGameCells(classId, 'toybox');
