import { HEROES_TO_UNLOCK, LEVEL_BONUS_PERCENT, VISIT_POINTS, VISIT_QUESTIONS, WORLDS } from '../../../shared/magicstar/config';
import { fetchMagicStarEnabled, saveMagicStarEnabled } from '../../data/magicstar';
import { useOtherGameCells, useOtherGameRows } from '../../data/otherGames';
import { useSetting } from '../../teacher/useSetting';

/**
 * Magic Star Adventure on the teacher's Games table (docs/MAGICSTAR-PLAN.md): the on/off switch for the class, a Maths column line
 * (from the Progress tab's one shared read) and the Progress tab's "sets" column. The server checks the switch on every
 * request.
 */
export function useMagicStarClassSwitch(classId: string) {
  return useSetting(() => fetchMagicStarEnabled(classId), [classId]);
}

export const saveMagicStarClassSwitch = (on: boolean, classId: string) => saveMagicStarEnabled(on, classId);

export const MAGICSTAR_ABOUT = `Magic Star Adventure (Years 1 to 6, best for younger pupils): a bright 3D platformer, pick a hero, hop floating islands and collect stars, coins and gems across ${WORLDS} worlds to the giant star (from the open-source Magic Star Adventure by Ambuj Sharma). Gentle: three hearts, soft bumps, checkpoint flags. Four moments need a right answer to a question from the student's own maths focus (made and marked on the server): Star power (every power-up for a few seconds, once a world), an Extra heart after losing one (once a world), a Level bonus when a world is finished (+${LEVEL_BONUS_PERCENT}% on the score) and each of ${HEROES_TO_UNLOCK} new heroes. A wrong answer shows the right one and the game carries on without the reward. A maths set is ${VISIT_QUESTIONS} questions. Points: ${VISIT_POINTS} for a finished set and 1 for each right answer in it, inside the daily points cap. No daily limit, nobody is ranked. Off hides it from students.`;

/** The Maths column: how the class is going once anyone has played. Null while loading. */
export function useMagicStarSummary(classId: string): string | null {
  const rows = useOtherGameRows(classId);
  if (!rows) return null;
  const mine = rows.filter((r) => r.game === 'magicstar');
  if (!mine.length) return 'Questions from the maths focus · nobody yet';
  const visits = mine.reduce((n, r) => n + r.value, 0);
  return `Questions from the maths focus · ${mine.length} playing · ${visits} maths sets`;
}

/** The Progress tab's Magic Star Adventure column: maths sets finished. */
export const useMagicStarCells = (classId: string) => useOtherGameCells(classId, 'magicstar');
