import { NEW_RACES_A_DAY, VISIT_POINTS, VISIT_QUESTIONS } from '../../../shared/hyperforge/config';
import { fetchHyperforgeEnabled, saveHyperforgeEnabled } from '../../data/hyperforge';
import { useOtherGameCells, useOtherGameRows } from '../../data/otherGames';
import { useSetting } from '../../teacher/useSetting';

/**
 * Hyperforge on the teacher's Games table (docs/HYPERFORGE-PLAN.md): the on/off switch for the class, a Maths column line
 * (from the Progress tab's one shared read) and the Progress tab's "races" column. The server checks the switch on every
 * request.
 */
export function useHyperforgeClassSwitch(classId: string) {
  return useSetting(() => fetchHyperforgeEnabled(classId), [classId]);
}

export const saveHyperforgeClassSwitch = (on: boolean, classId: string) => saveHyperforgeEnabled(on, classId);

export const HYPERFORGE_ABOUT = `Hyperforge (Years 3 to 6): 3D combat racing with toy-like cars on alien planets (nobody is hurt: a knocked-out car is back in two seconds). A league of 20 races in five cups with a boss in each, ${NEW_RACES_A_DAY} new race a day after the first three (Unlimited today lifts it; replays are free), plus Quick race, Time trial and a garage (from the open-source Hyperforge by 0xInsiderhq). Four moments need a right answer to a question from the student's own maths ladder (made and marked on the server): Hyperforge (once a race), a Quick fix after a knock-out (once a race), a gold star with double prize money after a race, and each new car or paint. A wrong answer shows the right one and the game carries on without the reward. A set is ${VISIT_QUESTIONS} questions. Points: ${VISIT_POINTS} for a finished set and 1 for each right answer in it, inside the daily points cap. The Progress tab counts races finished. Nobody is ranked. Off hides it from students.`;

/** The Maths column: how the class is going once anyone has played. Null while loading. */
export function useHyperforgeSummary(classId: string): string | null {
  const rows = useOtherGameRows(classId);
  if (!rows) return null;
  const mine = rows.filter((r) => r.game === 'hyperforge');
  if (!mine.length) return 'Questions from the maths focus · nobody yet';
  const finishes = mine.reduce((n, r) => n + r.value, 0);
  return `Questions from the maths focus · ${mine.length} playing · ${finishes} races finished`;
}

/** The Progress tab's Hyperforge column: races finished. */
export const useHyperforgeCells = (classId: string) => useOtherGameCells(classId, 'hyperforge');
