import { CLOCK_SECONDS, VISIT_POINTS, VISIT_QUESTIONS } from '../../../shared/klepto/config';
import { fetchKleptoEnabled, saveKleptoEnabled } from '../../data/klepto';
import { useOtherGameCells, useOtherGameRows } from '../../data/otherGames';
import { useSetting } from '../../teacher/useSetting';

/**
 * KleptoKitty on the teacher's Games table (docs/KLEPTO-PLAN.md): the on/off switch for the class, a Maths column line
 * (from the Progress tab's one shared read) and the Progress tab's "heists" column. The server checks the switch on every
 * request.
 */
export function useKleptoClassSwitch(classId: string) {
  return useSetting(() => fetchKleptoEnabled(classId), [classId]);
}

export const saveKleptoClassSwitch = (on: boolean, classId: string) => saveKleptoEnabled(on, classId);

export const KLEPTO_ABOUT = `KleptoKitty (Years 3 to 6): a sliding cat burglar grabs the key and the loot and escapes from twenty mansions past guard dogs, lasers and spikes (the first seven from the open-source KleptoKitty by Eoin McGrath, thirteen more made for the hub), then night heists. One new mansion opens a day. Four moments need a right answer to a question from the student's own maths focus (made and marked on the server): a second chance when caught, ${CLOCK_SECONDS} seconds of extra time, cracking the safe after a mansion (double diamonds) and every hat bought in the Wardrobe. A wrong answer shows the right one and the game carries on without the reward. A heist is ${VISIT_QUESTIONS} questions. Points: ${VISIT_POINTS} for a finished heist and 1 for each right answer in it, inside the daily points cap. No daily limit, nobody is ranked. Off hides it from students.`;

/** The Maths column: how the class is going once anyone has played. Null while loading. */
export function useKleptoSummary(classId: string): string | null {
  const rows = useOtherGameRows(classId);
  if (!rows) return null;
  const mine = rows.filter((r) => r.game === 'klepto');
  if (!mine.length) return 'Questions from the maths focus · nobody yet';
  const visits = mine.reduce((n, r) => n + r.value, 0);
  return `Questions from the maths focus · ${mine.length} playing · ${visits} heists`;
}

/** The Progress tab's KleptoKitty column: heists finished. */
export const useKleptoCells = (classId: string) => useOtherGameCells(classId, 'klepto');
