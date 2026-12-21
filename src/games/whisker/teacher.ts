import { BONUS_POINTS, NAP_SECONDS, NEW_LEVELS_A_DAY, VISIT_POINTS, VISIT_QUESTIONS } from '../../../shared/whisker/config';
import { fetchWhiskerEnabled, saveWhiskerEnabled } from '../../data/whisker';
import { useOtherGameCells, useOtherGameRows } from '../../data/otherGames';
import { useSetting } from '../../teacher/useSetting';

/**
 * Whisker Trap on the teacher's Games table (docs/WHISKER-PLAN.md): the on/off switch for the class, a Maths column line
 * (from the Progress tab's one shared read) and the Progress tab's "maths sets" column. The server checks the switch on every
 * request.
 */
export function useWhiskerClassSwitch(classId: string) {
  return useSetting(() => fetchWhiskerEnabled(classId), [classId]);
}

export const saveWhiskerClassSwitch = (on: boolean, classId: string) => saveWhiskerEnabled(on, classId);

export const WHISKER_ABOUT = `Whisker Trap (Years 3 to 6): a mouse pushes crates to box in the cats, which turn to cheese (from the open-source Whisker Trap by jcackowski). Five moments need a right answer to a question from the student's own maths ladder (made and marked on the server): an extra life when the last one is lost (once a level), the cheese spell that turns trapped cats into cheese (each time a cat is trapped; it is how cats become cheese), a sleepy start (the cats move slowly for ${NAP_SECONDS} seconds), the cheese bonus after a level (+${BONUS_POINTS} points) and trying a new mouse colour the first time. A wrong answer shows the right one and the game carries on without the reward. A set is ${VISIT_QUESTIONS} questions. Points: ${VISIT_POINTS} for a finished set and 1 for each right answer in it, inside the daily points cap. ${NEW_LEVELS_A_DAY} new level${NEW_LEVELS_A_DAY === 1 ? '' : 's'} a day (Unlimited today lifts it; replays of levels already cleared are free). Nobody is ranked. Off hides it from students.`;

/** The Maths column: how the class is going once anyone has played. Null while loading. */
export function useWhiskerSummary(classId: string): string | null {
  const rows = useOtherGameRows(classId);
  if (!rows) return null;
  const mine = rows.filter((r) => r.game === 'whisker');
  if (!mine.length) return 'Questions from the maths focus · nobody yet';
  const visits = mine.reduce((n, r) => n + r.value, 0);
  return `Questions from the maths focus · ${mine.length} playing · ${visits} maths sets`;
}

/** The Progress tab's Whisker Trap column: maths sets finished. */
export const useWhiskerCells = (classId: string) => useOtherGameCells(classId, 'whisker');
