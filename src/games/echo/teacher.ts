import { FIRST_CAVES, FRIENDS_TO_WIN, LEVELS, GLOW_SECONDS, NEW_LEVELS_A_DAY, VISIT_POINTS, VISIT_QUESTIONS } from '../../../shared/echo/config';
import { fetchEchoEnabled, saveEchoEnabled } from '../../data/echo';
import { useOtherGameCells, useOtherGameRows } from '../../data/otherGames';
import { useSetting } from '../../teacher/useSetting';

/**
 * Echo Cave on the teacher's Games table (docs/ECHO-PLAN.md): the on/off switch for the class, a Maths column line
 * (from the Progress tab's one shared read) and the Progress tab's "caves finished" column. The server checks the switch on every
 * request.
 */
export function useEchoClassSwitch(classId: string) {
  return useSetting(() => fetchEchoEnabled(classId), [classId]);
}

export const saveEchoClassSwitch = (on: boolean, classId: string) => saveEchoEnabled(on, classId);

export const ECHO_ABOUT = `Echo Cave (best for Years 3 to 8): an exploring puzzle game in the dark. Students guide a baby bat through caves by squeaking: each squeak sends out a ring of sound that lights the walls for a moment, but it also wakes the Grumps, fluffy sleepers who walk to the noise. There are ${LEVELS} caves in 6 places (our own game). Gentle, not scary: a Grump only gives a hug and sends you back to the start of the cave. The first ${FIRST_CAVES} caves open on day one, then ${NEW_LEVELS_A_DAY} new ones each day; replays are free, and Moon Run (as many caves as you can before the moon goes down) opens after cave 4. Five moments need a right answer to a question from the student's own maths focus (made and marked on the server): a firefly trail that shows the way, a Glow Berry (a bright light for ${GLOW_SECONDS} seconds, once a cave), bringing back the moon (once a run), each of ${FRIENDS_TO_WIN} new bat friends, and double fireflies at the end of a cave. A wrong answer shows the right one and the game carries on without the reward. A maths set is ${VISIT_QUESTIONS} questions. Points: ${VISIT_POINTS} for a finished set and 1 for each right answer in it, inside the daily points cap. The Game boards tab shows bests such as the longest Moon Run. Off hides it from students.`;

/** The Maths column: how the class is going once anyone has played. Null while loading. */
export function useEchoSummary(classId: string): string | null {
  const rows = useOtherGameRows(classId);
  if (!rows) return null;
  const mine = rows.filter((r) => r.game === 'echo');
  if (!mine.length) return 'Questions from the maths focus · nobody yet';
  const caves = mine.reduce((n, r) => n + r.value, 0);
  return `Questions from the maths focus · ${mine.length} playing · ${caves} caves finished`;
}

/** The Progress tab's Echo Cave column: caves finished (of 36). */
export const useEchoCells = (classId: string) => useOtherGameCells(classId, 'echo', LEVELS);
