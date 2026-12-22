import { BATTLES_ON_ROAD, NEW_BATTLES_A_DAY, VISIT_POINTS, VISIT_QUESTIONS } from '../../../shared/siege/config';
import { fetchSiegeEnabled, saveSiegeEnabled } from '../../data/siege';
import { useOtherGameCells, useOtherGameRows } from '../../data/otherGames';
import { useSetting } from '../../teacher/useSetting';

/**
 * Snowball Siege on the teacher's Games table (docs/SIEGE-PLAN.md): the on/off switch for the class, a Maths column line
 * (from the Progress tab's one shared read) and the Progress tab's "goes" column. The server checks the switch on every
 * request.
 */
export function useSiegeClassSwitch(classId: string) {
  return useSetting(() => fetchSiegeEnabled(classId), [classId]);
}

export const saveSiegeClassSwitch = (on: boolean, classId: string) => saveSiegeEnabled(on, classId);

export const SIEGE_ABOUT = `Snowball Siege (Years 3 to 6): help a crew of tiny builders on a toy building site. Siege Road has ${BATTLES_ON_ROAD} jobs with three stars each: building, dominoes, knocking towers down, tidying, sorting colours, a crane, photos and cheeky gulls. The first three are open, then ${NEW_BATTLES_A_DAY} new job a day (Unlimited today lifts it; replays are free). Sky High and Free Play are always open (from the open-source Crew by Beniamin Dan). Five moments need a right answer to a question from the student's own maths ladder (made and marked on the server): super snow (once a go), another chance after a miss (once a go), the gold star after a job, each new look, and double fish at the end of a go. A wrong answer shows the right one and the game carries on without the reward. A set is ${VISIT_QUESTIONS} questions. Points: ${VISIT_POINTS} for a finished set and 1 for each right answer in it, inside the daily points cap. The Progress tab counts goes finished. Off hides it from students.`;

/** The Maths column: how the class is going once anyone has played. Null while loading. */
export function useSiegeSummary(classId: string): string | null {
  const rows = useOtherGameRows(classId);
  if (!rows) return null;
  const mine = rows.filter((r) => r.game === 'siege');
  if (!mine.length) return 'Questions from the maths focus · nobody yet';
  const finishes = mine.reduce((n, r) => n + r.value, 0);
  return `Questions from the maths focus · ${mine.length} playing · ${finishes} goes finished`;
}

/** The Progress tab's Snowball Siege column: goes finished. */
export const useSiegeCells = (classId: string) => useOtherGameCells(classId, 'siege');
