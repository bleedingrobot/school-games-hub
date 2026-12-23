import { FIRST_ROOMS, FRIENDS_TO_WIN, LEVELS, HOP_SECONDS, NEW_LEVELS_A_DAY, VISIT_POINTS, VISIT_QUESTIONS } from '../../../shared/fold/config';
import { fetchFoldEnabled, saveFoldEnabled } from '../../data/fold';
import { useOtherGameCells, useOtherGameRows } from '../../data/otherGames';
import { useSetting } from '../../teacher/useSetting';

/**
 * Fold on the teacher's Games table (docs/FOLD-PLAN.md): the on/off switch for the class, a Maths column line
 * (from the Progress tab's one shared read) and the Progress tab's "rooms finished" column. The server checks the switch on every
 * request.
 */
export function useFoldClassSwitch(classId: string) {
  return useSetting(() => fetchFoldEnabled(classId), [classId]);
}

export const saveFoldClassSwitch = (on: boolean, classId: string) => saveFoldEnabled(on, classId);

export const FOLD_ABOUT = `Fold (best for Years 3 to 8): a puzzle game where the level is a sheet of paper. Students pull its corners over so far-away places touch, and walk an origami fox across the folds to the door, through ${LEVELS} rooms in 6 books (our own game). Gentle: a fall only goes back to the start of the room. The first ${FIRST_ROOMS} rooms open on day one, then ${NEW_LEVELS_A_DAY} new ones each day; replays are free, and Paper Chase (as many doors as you can before the ink runs out) opens after room 4. Five moments need a right answer to a question from the student's own maths focus (made and marked on the server): a hint that shows where to pull the corners, Big Hop (jump twice as high for ${HOP_SECONDS} seconds, once a room), filling up the ink again (once a run), each of ${FRIENDS_TO_WIN} new origami friends, and double paperclips at the end of a room. A wrong answer shows the right one and the game carries on without the reward. A maths set is ${VISIT_QUESTIONS} questions. Points: ${VISIT_POINTS} for a finished set and 1 for each right answer in it, inside the daily points cap. The Game boards tab shows bests such as the longest Paper Chase. Off hides it from students.`;

/** The Maths column: how the class is going once anyone has played. Null while loading. */
export function useFoldSummary(classId: string): string | null {
  const rows = useOtherGameRows(classId);
  if (!rows) return null;
  const mine = rows.filter((r) => r.game === 'fold');
  if (!mine.length) return 'Questions from the maths focus · nobody yet';
  const rooms = mine.reduce((n, r) => n + r.value, 0);
  return `Questions from the maths focus · ${mine.length} playing · ${rooms} rooms finished`;
}

/** The Progress tab's Fold column: rooms finished (of 36). */
export const useFoldCells = (classId: string) => useOtherGameCells(classId, 'fold', LEVELS);
