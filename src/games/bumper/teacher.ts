import { DRIVERS_TO_UNLOCK, LEVELS, NEW_LEVELS_A_DAY, SUPER_SECONDS, VISIT_POINTS, VISIT_QUESTIONS } from '../../../shared/bumper/config';
import { fetchBumperEnabled, saveBumperEnabled } from '../../data/bumper';
import { useOtherGameCells, useOtherGameRows } from '../../data/otherGames';
import { useSetting } from '../../teacher/useSetting';

/**
 * Bumper Car Battle on the teacher's Games table (docs/BUMPER-PLAN.md): the on/off switch for the class, a Maths column line
 * (from the Progress tab's one shared read) and the Progress tab's "battles won" column. The server checks the switch on every
 * request.
 */
export function useBumperClassSwitch(classId: string) {
  return useSetting(() => fetchBumperEnabled(classId), [classId]);
}

export const saveBumperClassSwitch = (on: boolean, classId: string) => saveBumperEnabled(on, classId);

export const BUMPER_ABOUT = `Bumper Car Battle (best for Years 3 to 8): bumper cars on 8 rinks, bumping rivals into the water (based on the open-source Bumper Car Battle by OnceWorlds). Gentle and silly: anyone who falls in bobs about in a rubber ring. ${LEVELS} battles, ${NEW_LEVELS_A_DAY} new ones a day, replays free, and a boss at the end of each rink; the Bash-a-thon (as many splashes as you can) opens after battle 3. Five moments need a right answer to a question from the student's own maths focus (made and marked on the server): Super Bumper (giant with rockets for ${SUPER_SECONDS} seconds, once a battle), a rubber ring to get back in after losing (once a battle), a lucky start with a power-up, each of ${DRIVERS_TO_UNLOCK} new drivers, and the golden chest after a win (double coins). A wrong answer shows the right one and the game carries on without the reward. Each garage upgrade bought with coins also needs one right answer first (a wrong answer or “Not now” keeps them unspent). A maths set is ${VISIT_QUESTIONS} questions. Points: ${VISIT_POINTS} for a finished set and 1 for each right answer in it, inside the daily points cap. The Game boards tab shows bests such as the most splashes in a Bash-a-thon. Off hides it from students.`;

/** The Maths column: how the class is going once anyone has played. Null while loading. */
export function useBumperSummary(classId: string): string | null {
  const rows = useOtherGameRows(classId);
  if (!rows) return null;
  const mine = rows.filter((r) => r.game === 'bumper');
  if (!mine.length) return 'Questions from the maths focus · nobody yet';
  const battles = mine.reduce((n, r) => n + r.value, 0);
  return `Questions from the maths focus · ${mine.length} playing · ${battles} battles won`;
}

/** The Progress tab's Bumper Car Battle column: battles won (of 32). */
export const useBumperCells = (classId: string) => useOtherGameCells(classId, 'bumper', LEVELS);
