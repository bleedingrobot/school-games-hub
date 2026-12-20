import { BONUS_PERCENT, COMBO_ASKS, KEEP_GOING_MOVES, NEW_LEVELS_A_DAY, VISIT_POINTS, VISIT_QUESTIONS } from '../../../shared/match/config';
import { fetchMatchEnabled, saveMatchEnabled } from '../../data/match';
import { useOtherGameCells, useOtherGameRows } from '../../data/otherGames';
import { useSetting } from '../../teacher/useSetting';

/**
 * Musical Match Saga on the teacher's Games table (docs/MATCH-PLAN.md): the on/off switch for the class, a Maths column line
 * (from the Progress tab's one shared read) and the Progress tab's "maths sets" column. The server checks the switch on every
 * request.
 */
export function useMatchClassSwitch(classId: string) {
  return useSetting(() => fetchMatchEnabled(classId), [classId]);
}

export const saveMatchClassSwitch = (on: boolean, classId: string) => saveMatchEnabled(on, classId);

export const MATCH_ABOUT = `Musical Match Saga (Years 1 to 6): a match-3 game, swap instruments into rows of three to reach each level's goals (from the open-source Musical Match Saga by Hannah Olbrich). Four moments need a right answer to a question from the student's own maths ladder (made and marked on the server): ${KEEP_GOING_MOVES} more moves when the moves run out (once a level), more time when the clock runs out (once a level), a power note on the board (once a level), a combo bonus when a combo pops (combo points doubled and one more move, up to ${COMBO_ASKS} a level) and the encore bonus after a level (+${BONUS_PERCENT}% score). A wrong answer shows the right one and the game carries on without the reward. The clock starts on Extra time and can be turned off. ${NEW_LEVELS_A_DAY} new levels a day (replays free; Unlimited today lifts it). A set is ${VISIT_QUESTIONS} questions. Points: ${VISIT_POINTS} for a finished set and 1 for each right answer in it, inside the daily points cap. Nobody is ranked. Off hides it from students.`;

/** The Maths column: how the class is going once anyone has played. Null while loading. */
export function useMatchSummary(classId: string): string | null {
  const rows = useOtherGameRows(classId);
  if (!rows) return null;
  const mine = rows.filter((r) => r.game === 'match');
  if (!mine.length) return 'Questions from the maths focus · nobody yet';
  const visits = mine.reduce((n, r) => n + r.value, 0);
  return `Questions from the maths focus · ${mine.length} playing · ${visits} maths sets`;
}

/** The Progress tab's Musical Match Saga column: maths sets finished. */
export const useMatchCells = (classId: string) => useOtherGameCells(classId, 'match');
