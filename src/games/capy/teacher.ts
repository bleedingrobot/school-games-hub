import { NEW_RIVALS_A_DAY, OPEN_AT_START, RIVALS } from '../../../shared/capy/config';
import { SET_POINTS, SET_QUESTIONS } from '../../../shared/duo/server';
import { fetchCapyEnabled, saveCapyEnabled } from '../../data/capy';
import { useOtherGameCells, useOtherGameRows } from '../../data/otherGames';
import { useSetting } from '../../teacher/useSetting';

/**
 * Capy Duel on the teacher's Games table (docs/CAPY-PLAN.md): the on/off switch for the class, a Maths column line and the Progress
 * tab's "matches" column. The server checks the switch on every request.
 */
export function useCapyClassSwitch(classId: string) {
  return useSetting(() => fetchCapyEnabled(classId), [classId]);
}

export const saveCapyClassSwitch = (on: boolean, classId: string) => saveCapyEnabled(on, classId);

export const CAPY_ABOUT = `Capy Duel (Years 3 to 6): two capybaras bonk each other with a pool noodle or a pillow until one runs out of puff or splashes into the water. Two students play live, each on their own device, by challenging each other in the game or the Lobby (the same rules as board game challenges; no typing, only set cheers). On their own, Hot Spring Road has ${RIVALS.length} computer rivals; the first ${OPEN_AT_START} are open, then ${NEW_RIVALS_A_DAY} new rival a day (Unlimited today lifts it; replays are free). Before every round both players answer two questions from their own maths ladder at the same time (made and marked on the server); right answers put oranges on their capybara’s head, which soak up whacks. A set is ${SET_QUESTIONS} questions. Points: ${SET_POINTS} for a finished set and 1 for each right answer in it, inside the daily points cap. If a student’s wifi drops, the computer plays for them until they are back. The Progress tab counts matches finished. Off hides it from students.`;

/** The Maths column: how the class is going once anyone has played. Null while loading. */
export function useCapySummary(classId: string): string | null {
  const rows = useOtherGameRows(classId);
  if (!rows) return null;
  const mine = rows.filter((r) => r.game === 'capy');
  if (!mine.length) return 'Questions from the maths focus · nobody yet';
  return `Questions from the maths focus · ${mine.length} playing · ${mine.reduce((n, r) => n + r.value, 0)} matches finished`;
}

/** The Progress tab's Capy Duel column: matches finished. */
export const useCapyCells = (classId: string) => useOtherGameCells(classId, 'capy');
