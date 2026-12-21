import { RAMPAGE_BONUS_PERCENT, VISIT_POINTS, VISIT_QUESTIONS, RAMPAGES_A_DAY } from '../../../shared/kaiju/config';
import { fetchKaijuEnabled, saveKaijuEnabled } from '../../data/kaiju';
import { useOtherGameCells, useOtherGameRows } from '../../data/otherGames';
import { useSetting } from '../../teacher/useSetting';

/**
 * Kaiju Dokan on the teacher's Games table (docs/KAIJU-PLAN.md): the on/off switch for the class, a Maths column line
 * (from the Progress tab's one shared read) and the Progress tab's "sets" column. The server checks the switch on every
 * request.
 */
export function useKaijuClassSwitch(classId: string) {
  return useSetting(() => fetchKaijuEnabled(classId), [classId]);
}

export const saveKaijuClassSwitch = (on: boolean, classId: string) => saveKaijuEnabled(on, classId);

export const KAIJU_ABOUT = `Kaiju Dokan (Years 3 to 6): play a giant cartoon monster and stomp a sunset city made of blocks, floor by floor (punch, tail spin, stomp, magma breath, roar), smashing 40% of it in 4 minutes; cartoon tanks and helicopters fight back. Buildings and vehicles only, no people (from the open-source Kaiju Dokan by tanuu5). Four moments need a right answer to a question from the student's own maths focus (made and marked on the server): a Power up (fills the magma breath, once a rampage), a Second wind when HP is low (half the HP back, once a rampage), a Rampage bonus when a rampage ends with a score (+${RAMPAGE_BONUS_PERCENT}% on the score) and each new kaiju colour. A wrong answer shows the right one and the game carries on without the reward. A maths set is ${VISIT_QUESTIONS} questions. Points: ${VISIT_POINTS} for a finished set and 1 for each right answer in it, inside the daily points cap. ${RAMPAGES_A_DAY} rampages a day (Unlimited today lifts it), nobody is ranked. Off hides it from students.`;

/** The Maths column: how the class is going once anyone has played. Null while loading. */
export function useKaijuSummary(classId: string): string | null {
  const rows = useOtherGameRows(classId);
  if (!rows) return null;
  const mine = rows.filter((r) => r.game === 'kaiju');
  if (!mine.length) return 'Questions from the maths focus · nobody yet';
  const visits = mine.reduce((n, r) => n + r.value, 0);
  return `Questions from the maths focus · ${mine.length} playing · ${visits} maths sets`;
}

/** The Progress tab's Kaiju Dokan column: maths sets finished. */
export const useKaijuCells = (classId: string) => useOtherGameCells(classId, 'kaiju');
