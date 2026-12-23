import { HEROES_TO_UNLOCK, LEVELS, MEGA_SECONDS, NEW_LEVELS_A_DAY, VISIT_POINTS, VISIT_QUESTIONS } from '../../../shared/blob/config';
import { fetchBlobEnabled, saveBlobEnabled } from '../../data/blob';
import { useOtherGameCells, useOtherGameRows } from '../../data/otherGames';
import { useSetting } from '../../teacher/useSetting';

/**
 * Blob Knight on the teacher's Games table (docs/BLOB-PLAN.md): the on/off switch for the class, a Maths column line
 * (from the Progress tab's one shared read) and the Progress tab's "floors finished" column. The server checks the switch on every
 * request.
 */
export function useBlobClassSwitch(classId: string) {
  return useSetting(() => fetchBlobEnabled(classId), [classId]);
}

export const saveBlobClassSwitch = (on: boolean, classId: string) => saveBlobEnabled(on, classId);

export const BLOB_ABOUT = `Blob Knight (best for Years 3 to 8): a top-down action game with ${LEVELS} floors in 16 worlds, each with its own boss (based on the open-source Blob Knight by zixygit). Gentle: a brave blob bops a sticky gloom out of grumpy creatures, and they float home happy in a bubble. ${NEW_LEVELS_A_DAY} new floors a day, replays free; Deep Dive (as deep as you can get, picking powers on the way) opens after floor 6. Five moments need a right answer to a question from the student's own maths focus (made and marked on the server): Mega Blob (giant and twice as strong for ${MEGA_SECONDS} seconds, once a floor), Bubble up (hearts back, once a floor), Pop back after bursting (once a floor), each of ${HEROES_TO_UNLOCK} new heroes, and the golden chest at the end of every floor (double coins). A wrong answer shows the right one and the game carries on without the reward. Each thing bought with coins at the campfire that makes the blob stronger also needs one right answer first (a wrong answer or “Not now” keeps them unspent). A maths set is ${VISIT_QUESTIONS} questions. Points: ${VISIT_POINTS} for a finished set and 1 for each right answer in it, inside the daily points cap. The Game boards tab shows bests such as the deepest dive. Off hides it from students.`;

/** The Maths column: how the class is going once anyone has played. Null while loading. */
export function useBlobSummary(classId: string): string | null {
  const rows = useOtherGameRows(classId);
  if (!rows) return null;
  const mine = rows.filter((r) => r.game === 'blob');
  if (!mine.length) return 'Questions from the maths focus · nobody yet';
  const floors = mine.reduce((n, r) => n + r.value, 0);
  return `Questions from the maths focus · ${mine.length} playing · ${floors} floors finished`;
}

/** The Progress tab's Blob Knight column: floors finished (of 32). */
export const useBlobCells = (classId: string) => useOtherGameCells(classId, 'blob', LEVELS);
