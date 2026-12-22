import { SET_POINTS, SET_QUESTIONS } from '../../../shared/duo/server';
import { LEVELS, WORLDS } from '../../../shared/kitchen/levels';
import { NEW_LEVELS_A_DAY, OPEN_AT_START } from '../../../shared/kitchen/save';
import { fetchKitchenEnabled, saveKitchenEnabled } from '../../data/kitchen';
import { useOtherGameCells, useOtherGameRows } from '../../data/otherGames';
import { useSetting } from '../../teacher/useSetting';

/**
 * Kitchen Sync on the teacher's Games table (docs/KITCHEN-PLAN.md): the on/off switch for the class, a Maths column line and the
 * Progress tab's "kitchens" column. The server checks the switch on every request.
 */
export function useKitchenClassSwitch(classId: string) {
  return useSetting(() => fetchKitchenEnabled(classId), [classId]);
}

export const saveKitchenClassSwitch = (on: boolean, classId: string) => saveKitchenEnabled(on, classId);

export const KITCHEN_ABOUT = `Kitchen Sync (Years 3 to 6): two chefs share a kitchen and cook orders before they run out, in ${LEVELS.length} kitchens in ${WORLDS.length} places, plus Dinner Rush, an endless kitchen against the clock. Two students play live, each on their own device, by challenging each other in the game or the Lobby (the same rules as board game challenges; no typing, only set cheers), or one plays with a computer chef. The first ${OPEN_AT_START} kitchens are open, then ${NEW_LEVELS_A_DAY} new ones a day once the open ones have a star (Unlimited today lifts it; replays are free). At the start and halfway both players answer two questions from their own maths ladder at the same time (made and marked on the server); right answers give zest, a burst of speed, and in Dinner Rush more time. A set is ${SET_QUESTIONS} questions. Points: ${SET_POINTS} for a finished set and 1 for each right answer in it, inside the daily points cap. If a student’s wifi drops, the computer chef cooks for them until they are back. The Progress tab counts kitchens and rushes finished. Off hides it from students.`;

/** The Maths column: how the class is going once anyone has played. Null while loading. */
export function useKitchenSummary(classId: string): string | null {
  const rows = useOtherGameRows(classId);
  if (!rows) return null;
  const mine = rows.filter((r) => r.game === 'kitchen');
  if (!mine.length) return 'Questions from the maths focus · nobody yet';
  return `Questions from the maths focus · ${mine.length} playing · ${mine.reduce((n, r) => n + r.value, 0)} kitchens and rushes finished`;
}

/** The Progress tab's Kitchen Sync column: kitchens and rushes finished. */
export const useKitchenCells = (classId: string) => useOtherGameCells(classId, 'kitchen');
