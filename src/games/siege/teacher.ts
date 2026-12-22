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

export const SIEGE_ABOUT = `Snowball Siege (Years 3 to 6): penguins lob snowballs over snow forts. No one is hurt: a splatted penguin just sits down in the snow. Siege Road has ${BATTLES_ON_ROAD} battles with three stars each: one on one, teams, waves, snowmen targets, catching fish, king of the hill and silly bosses. The first three are open, then ${NEW_BATTLES_A_DAY} new battle a day (Unlimited today lifts it; replays are free). The Blizzard (how many waves can you last?) and Snow Party (one or two players on one screen) are always open (from the open-source Snowball Siege by grummpy). Five moments need a right answer to a question from the student's own maths ladder (made and marked on the server): super snow (once a go), another chance after a loss (once a go), the gold star after a battle, each new look, and double fish at the end of a go. A wrong answer shows the right one and the game carries on without the reward. A set is ${VISIT_QUESTIONS} questions. Points: ${VISIT_POINTS} for a finished set and 1 for each right answer in it, inside the daily points cap. The Progress tab counts goes finished. Off hides it from students.`;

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
