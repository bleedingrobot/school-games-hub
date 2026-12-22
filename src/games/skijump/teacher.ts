import { NEW_HILLS_A_DAY, VISIT_POINTS, VISIT_QUESTIONS } from '../../../shared/skijump/config';
import { fetchSkiJumpEnabled, saveSkiJumpEnabled } from '../../data/skijump';
import { useOtherGameCells, useOtherGameRows } from '../../data/otherGames';
import { useSetting } from '../../teacher/useSetting';

/**
 * Extreme Ski Jumping on the teacher's Games table (docs/SKIJUMP-PLAN.md): the on/off switch for the class, a Maths column line
 * (from the Progress tab's one shared read) and the Progress tab's "goes" column. The server checks the switch on every
 * request.
 */
export function useSkiJumpClassSwitch(classId: string) {
  return useSetting(() => fetchSkiJumpEnabled(classId), [classId]);
}

export const saveSkiJumpClassSwitch = (on: boolean, classId: string) => saveSkiJumpEnabled(on, classId);

export const SKIJUMP_ABOUT = `Extreme Ski Jumping (Years 3 to 6): 3D ski jumping. A tour of 20 hills in five places, from a 20 metre bump to a 5 kilometre leap in space, with a cup against five animal rivals at the end of each place; ${NEW_HILLS_A_DAY} new hill a day after the first three (Unlimited today lifts it; jumping again is free), plus Endless Hills (from the open-source Extreme Ski Jumping by djancz). Four moments need a right answer to a question from the student's own maths ladder (made and marked on the server): rocket wax (once a go), saving a fall (once a go), a gold star after each hill, and each new pair of skis. A wrong answer shows the right one and the game carries on without the reward. A set is ${VISIT_QUESTIONS} questions. Points: ${VISIT_POINTS} for a finished set and 1 for each right answer in it, inside the daily points cap. The Progress tab counts goes finished. Off hides it from students.`;

/** The Maths column: how the class is going once anyone has played. Null while loading. */
export function useSkiJumpSummary(classId: string): string | null {
  const rows = useOtherGameRows(classId);
  if (!rows) return null;
  const mine = rows.filter((r) => r.game === 'skijump');
  if (!mine.length) return 'Questions from the maths focus · nobody yet';
  const finishes = mine.reduce((n, r) => n + r.value, 0);
  return `Questions from the maths focus · ${mine.length} playing · ${finishes} goes finished`;
}

/** The Progress tab's Extreme Ski Jumping column: goes finished. */
export const useSkiJumpCells = (classId: string) => useOtherGameCells(classId, 'skijump');
