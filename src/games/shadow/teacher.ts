import { FIRST_ROOMS, FRIENDS_TO_WIN, LEVELS, MOON_SECONDS, NEW_LEVELS_A_DAY, VISIT_POINTS, VISIT_QUESTIONS } from '../../../shared/shadow/config';
import { fetchShadowEnabled, saveShadowEnabled } from '../../data/shadow';
import { useOtherGameCells, useOtherGameRows } from '../../data/otherGames';
import { useSetting } from '../../teacher/useSetting';

/**
 * Shadow Shift on the teacher's Games table (docs/SHADOW-PLAN.md): the on/off switch for the class, a Maths column line
 * (from the Progress tab's one shared read) and the Progress tab's "rooms finished" column. The server checks the switch on every
 * request.
 */
export function useShadowClassSwitch(classId: string) {
  return useSetting(() => fetchShadowEnabled(classId), [classId]);
}

export const saveShadowClassSwitch = (on: boolean, classId: string) => saveShadowEnabled(on, classId);

export const SHADOW_ABOUT = `Shadow Shift (best for Years 3 to 8): a puzzle game where only shadows are solid. Students move a lamp around the floor so the shadows of toys stretch and swing on the wall, and walk a paper person across them to the door, through ${LEVELS} rooms over 6 nights (our own game). Gentle: a fall only goes back to the start of the room. The first ${FIRST_ROOMS} rooms open on day one, then ${NEW_LEVELS_A_DAY} new ones each day; replays are free, and Candle Run (as many doors as you can before the candle burns out) opens after room 4. Five moments need a right answer to a question from the student's own maths focus (made and marked on the server): a hint that shows where the lamp should go, Moon Jump (jump twice as high for ${MOON_SECONDS} seconds, once a room), lighting the candle again (once a run), each of ${FRIENDS_TO_WIN} new paper friends, and double moonbeams at the end of a room. A wrong answer shows the right one and the game carries on without the reward. A maths set is ${VISIT_QUESTIONS} questions. Points: ${VISIT_POINTS} for a finished set and 1 for each right answer in it, inside the daily points cap. The Game boards tab shows bests such as the longest Candle Run. Off hides it from students.`;

/** The Maths column: how the class is going once anyone has played. Null while loading. */
export function useShadowSummary(classId: string): string | null {
  const rows = useOtherGameRows(classId);
  if (!rows) return null;
  const mine = rows.filter((r) => r.game === 'shadow');
  if (!mine.length) return 'Questions from the maths focus · nobody yet';
  const rooms = mine.reduce((n, r) => n + r.value, 0);
  return `Questions from the maths focus · ${mine.length} playing · ${rooms} rooms finished`;
}

/** The Progress tab's Shadow Shift column: rooms finished (of 36). */
export const useShadowCells = (classId: string) => useOtherGameCells(classId, 'shadow', LEVELS);
