import { FREE_BOSSES, NEW_BOSSES_A_DAY, BOSSES, VISIT_POINTS, VISIT_QUESTIONS } from '../../../shared/valor/config';
import { fetchValorEnabled, saveValorEnabled } from '../../data/valor';
import { useOtherGameCells, useOtherGameRows } from '../../data/otherGames';
import { useSetting } from '../../teacher/useSetting';

/**
 * Valor Party on the teacher's Games table (docs/VALOR-PLAN.md): the on/off switch for the class, a Maths column line
 * (from the Progress tab's one shared read) and the Progress tab's "battles" column. The server checks the switch on every
 * request.
 */
export function useValorClassSwitch(classId: string) {
  return useSetting(() => fetchValorEnabled(classId), [classId]);
}

export const saveValorClassSwitch = (on: boolean, classId: string) => saveValorEnabled(on, classId);

export const VALOR_ABOUT = `Valor Party (Years 3 to 6): lead five 3D heroes against ${BOSSES} giant bosses in seven lands, pressing skills at the right moment to shield, stop and heal. ${NEW_BOSSES_A_DAY} new boss a day after the first ${FREE_BOSSES} (Unlimited today lifts it; replays are free), with Hard battles and an endless Boss Rush as extras (from the open-source Valor Party: Boss Rush by Kenny Tu). Six moments need a right answer to a question from the student's own maths ladder (made and marked on the server): full power, a team heal, getting everybody back up, a new hero, a golden chest and each skill upgrade (bought with skill points). A wrong answer shows the right one and the game carries on without the reward. A set is ${VISIT_QUESTIONS} questions. Points: ${VISIT_POINTS} for a finished set and 1 for each right answer in it, inside the daily points cap. The Progress tab counts battles finished. Nobody is ranked. Off hides it from students.`;

/** The Maths column: how the class is going once anyone has played. Null while loading. */
export function useValorSummary(classId: string): string | null {
  const rows = useOtherGameRows(classId);
  if (!rows) return null;
  const mine = rows.filter((r) => r.game === 'valor');
  if (!mine.length) return 'Questions from the maths focus · nobody yet';
  const finishes = mine.reduce((n, r) => n + r.value, 0);
  return `Questions from the maths focus · ${mine.length} playing · ${finishes} battles finished`;
}

/** The Progress tab's Valor Party column: battles finished. */
export const useValorCells = (classId: string) => useOtherGameCells(classId, 'valor');
