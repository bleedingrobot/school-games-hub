import { BONUS_PERCENT, LUCKY_SECONDS, VISIT_POINTS, VISIT_QUESTIONS } from '../../../shared/catduck/config';
import { fetchCatDuckEnabled, saveCatDuckEnabled } from '../../data/catduck';
import { useOtherGameCells, useOtherGameRows } from '../../data/otherGames';
import { useSetting } from '../../teacher/useSetting';

/**
 * CatDuck Pinball on the teacher's Games table (docs/CATDUCK-PLAN.md): the on/off switch for the class, a Maths column line
 * (from the Progress tab's one shared read) and the Progress tab's "maths sets" column. The server checks the switch on every
 * request.
 */
export function useCatDuckClassSwitch(classId: string) {
  return useSetting(() => fetchCatDuckEnabled(classId), [classId]);
}

export const saveCatDuckClassSwitch = (on: boolean, classId: string) => saveCatDuckEnabled(on, classId);

export const CATDUCK_ABOUT = `CatDuck Pinball (Years 3 to 6): pond pinball with touch flippers (from the open-source CatDuck Pinball by bindy). Four moments need a right answer to a question from the student's own maths ladder (made and marked on the server): a rescue ball when the last ball drains (once a game), a lucky start (double score for ${LUCKY_SECONDS} seconds), the pond bonus after a game (+${BONUS_PERCENT}% score) and playing with a newly unlocked ball the first time. A wrong answer shows the right one and the game carries on without the reward. A set is ${VISIT_QUESTIONS} questions. Points: ${VISIT_POINTS} for a finished set and 1 for each right answer in it, inside the daily points cap. Nobody is ranked. Off hides it from students.`;

/** The Maths column: how the class is going once anyone has played. Null while loading. */
export function useCatDuckSummary(classId: string): string | null {
  const rows = useOtherGameRows(classId);
  if (!rows) return null;
  const mine = rows.filter((r) => r.game === 'catduck');
  if (!mine.length) return 'Questions from the maths focus · nobody yet';
  const visits = mine.reduce((n, r) => n + r.value, 0);
  return `Questions from the maths focus · ${mine.length} playing · ${visits} maths sets`;
}

/** The Progress tab's CatDuck Pinball column: maths sets finished. */
export const useCatDuckCells = (classId: string) => useOtherGameCells(classId, 'catduck');
