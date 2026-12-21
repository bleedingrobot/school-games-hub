import { LUCKY_HATS, ROUNDS_A_DAY, VISIT_POINTS, VISIT_QUESTIONS } from '../../../shared/quimble/config';
import { fetchQuimbleEnabled, saveQuimbleEnabled } from '../../data/quimble';
import { useOtherGameCells, useOtherGameRows } from '../../data/otherGames';
import { useSetting } from '../../teacher/useSetting';

/**
 * Quimbleshaw on the teacher's Games table (docs/QUIMBLE-PLAN.md): the on/off switch for the class, a Maths column line
 * (from the Progress tab's one shared read) and the Progress tab's "maths sets" column. The server checks the switch on every
 * request.
 */
export function useQuimbleClassSwitch(classId: string) {
  return useSetting(() => fetchQuimbleEnabled(classId), [classId]);
}

export const saveQuimbleClassSwitch = (on: boolean, classId: string) => saveQuimbleEnabled(on, classId);

export const QUIMBLE_ABOUT = `Quimbleshaw (Years 3 to 6): a hat-stacking platformer against three computer players, clearly labelled as bots (from the open-source Quimbleshaw by Marcus Quinn). Rounds last three minutes, ${ROUNDS_A_DAY} rounds a day (Unlimited today lifts it). Four moments need a right answer to a question from the student's own maths ladder (made and marked on the server): a lucky start (${LUCKY_HATS} hats before the bell), keeping their feathers after a bad round, a bonus feather after a good one, and wearing a newly unlocked outfit the first time. A wrong answer shows the right one and the game carries on without the reward. A set is ${VISIT_QUESTIONS} questions. Points: ${VISIT_POINTS} for a finished set and 1 for each right answer in it, inside the daily points cap. Nobody is ranked against classmates. Off hides it from students.`;

/** The Maths column: how the class is going once anyone has played. Null while loading. */
export function useQuimbleSummary(classId: string): string | null {
  const rows = useOtherGameRows(classId);
  if (!rows) return null;
  const mine = rows.filter((r) => r.game === 'quimble');
  if (!mine.length) return 'Questions from the maths focus · nobody yet';
  const visits = mine.reduce((n, r) => n + r.value, 0);
  return `Questions from the maths focus · ${mine.length} playing · ${visits} maths sets`;
}

/** The Progress tab's Quimbleshaw column: maths sets finished. */
export const useQuimbleCells = (classId: string) => useOtherGameCells(classId, 'quimble');
