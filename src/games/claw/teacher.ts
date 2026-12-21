import { COINS_RIGHT, CRATE_POINTS, CRATE_QUESTIONS, DAILY_COINS } from '../../../shared/claw/config';
import { fetchClawEnabled, saveClawEnabled } from '../../data/claw';
import { useOtherGameCells, useOtherGameRows } from '../../data/otherGames';
import { useSetting } from '../../teacher/useSetting';

/**
 * The Claw Machine on the teacher's Games table (docs/CLAW-PLAN.md): the on/off switch for the class, a Maths column line
 * (from the Progress tab's one shared read) and the Progress tab's "coin crates" column. The server checks the switch on
 * every request.
 */
export function useClawClassSwitch(classId: string) {
  return useSetting(() => fetchClawEnabled(classId), [classId]);
}

export const saveClawClassSwitch = (on: boolean, classId: string) => saveClawEnabled(on, classId);

export const CLAW_ABOUT = `Claw Machine (Years 3 to 6): steer a 3D claw, drop it and win plush toys for an album, from the open-source claw3d by Necis. Each go costs a play coin (${DAILY_COINS} free each day). Three moments need a right answer to a question from the student's own maths focus (made and marked on the server): a coin top-up (${COINS_RIGHT} coins), a Super grip so the toy can't slip, and doubling the stars of a toy just won. A wrong answer shows the right one. A coin crate is ${CRATE_QUESTIONS} questions. Points: ${CRATE_POINTS} for a finished crate and 1 for each right answer in it, inside the daily points cap. No daily limit, nobody is ranked. Off hides it from students.`;

/** The Maths column: how the class is going once anyone has played. Null while loading. */
export function useClawSummary(classId: string): string | null {
  const rows = useOtherGameRows(classId);
  if (!rows) return null;
  const mine = rows.filter((r) => r.game === 'claw');
  if (!mine.length) return 'Questions from the maths focus · nobody yet';
  const crates = mine.reduce((n, r) => n + r.value, 0);
  return `Questions from the maths focus · ${mine.length} playing · ${crates} coin crates`;
}

/** The Progress tab's Claw Machine column: coin crates finished. */
export const useClawCells = (classId: string) => useOtherGameCells(classId, 'claw');
