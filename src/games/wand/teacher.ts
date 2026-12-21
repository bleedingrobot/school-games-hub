import { NEW_FLOORS_A_DAY, VISIT_POINTS, VISIT_QUESTIONS } from '../../../shared/wand/config';
import { fetchWandEnabled, saveWandEnabled } from '../../data/wand';
import { useOtherGameCells, useOtherGameRows } from '../../data/otherGames';
import { useSetting } from '../../teacher/useSetting';

/**
 * Wand Duel on the teacher's Games table (docs/WAND-PLAN.md): the on/off switch for the class, a Maths column line
 * (from the Progress tab's one shared read) and the Progress tab's "sets" column. The server checks the switch on every
 * request.
 */
export function useWandClassSwitch(classId: string) {
  return useSetting(() => fetchWandEnabled(classId), [classId]);
}

export const saveWandClassSwitch = (on: boolean, classId: string) => saveWandEnabled(on, classId);

export const WAND_ABOUT = `Wand Duel (Years 3 to 6): pick a wizard and duel a bot (three levels) or a friend on the same device: step, cast spark bolts, shield on time and fire a super spell; first to the point target wins. A Wizard Tower of 12 floors gives stars to collect, ${NEW_FLOORS_A_DAY} new floor a day (Unlimited today lifts it; floors already won and duels against the bot are free) (from the open-source Wand Duel by Matdata, MIT; the Duelmaster calls in plain English). Three moments need a right answer to a question from the student's own maths focus (made and marked on the server): a Star boost once a duel against the bot (the super spell made ready), a Lucky shield once a duel when the bot is one point from winning (a gold shield stops the next hit), and each of 4 locked wizards. A wrong answer shows the right one and the duel carries on without the reward. A maths set is ${VISIT_QUESTIONS} questions. Points: ${VISIT_POINTS} for a finished set and 1 for each right answer in it, inside the daily points cap. No daily limit, nobody is ranked. Off hides it from students.`;

/** The Maths column: how the class is going once anyone has played. Null while loading. */
export function useWandSummary(classId: string): string | null {
  const rows = useOtherGameRows(classId);
  if (!rows) return null;
  const mine = rows.filter((r) => r.game === 'wand');
  if (!mine.length) return 'Questions from the maths focus · nobody yet';
  const visits = mine.reduce((n, r) => n + r.value, 0);
  return `Questions from the maths focus · ${mine.length} playing · ${visits} maths sets`;
}

/** The Progress tab's Wand Duel column: maths sets finished. */
export const useWandCells = (classId: string) => useOtherGameCells(classId, 'wand');
