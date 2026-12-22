import { FREE_LEVELS, NEW_LEVELS_A_DAY, VISIT_POINTS, VISIT_QUESTIONS } from '../../../shared/domino/config';
import { fetchDominoEnabled, saveDominoEnabled } from '../../data/domino';
import { useOtherGameCells, useOtherGameRows } from '../../data/otherGames';
import { useSetting } from '../../teacher/useSetting';

/**
 * Domino Topple on the teacher's Games table (docs/DOMINO-PLAN.md): the on/off switch for the class, a Maths column line
 * (from the Progress tab's one shared read) and the Progress tab's "goes" column. The server checks the switch on every
 * request.
 */
export function useDominoClassSwitch(classId: string) {
  return useSetting(() => fetchDominoEnabled(classId), [classId]);
}

export const saveDominoClassSwitch = (on: boolean, classId: string) => saveDominoEnabled(on, classId);

export const DOMINO_ABOUT = `Domino Topple (Years 3 to 6): build a chain of dominoes, press GO and watch it fall. 40 levels in five rooms, with stairs, bridges, seesaws, springs and cannons; ${NEW_LEVELS_A_DAY} new levels a day after the first ${FREE_LEVELS} (Unlimited today lifts it; playing again is free), plus the Topple Party, a free table to build anything on (from the open-source Domino Topple by Ron Picard). Four moments need a right answer to a question from the student's own maths ladder (made and marked on the server): the Magic hand that shows where to build, more dominoes, a gold star after each level, and each new set of dominoes. A wrong answer shows the right one and the game carries on without the reward. A set is ${VISIT_QUESTIONS} questions. Points: ${VISIT_POINTS} for a finished set and 1 for each right answer in it, inside the daily points cap. The Progress tab counts goes finished. Off hides it from students.`;

/** The Maths column: how the class is going once anyone has played. Null while loading. */
export function useDominoSummary(classId: string): string | null {
  const rows = useOtherGameRows(classId);
  if (!rows) return null;
  const mine = rows.filter((r) => r.game === 'domino');
  if (!mine.length) return 'Questions from the maths focus · nobody yet';
  const finishes = mine.reduce((n, r) => n + r.value, 0);
  return `Questions from the maths focus · ${mine.length} playing · ${finishes} goes finished`;
}

/** The Progress tab's Domino Topple column: goes finished. */
export const useDominoCells = (classId: string) => useOtherGameCells(classId, 'domino');
