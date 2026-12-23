import { FIRST_FLOORS, HEROES, LEVELS, VISIT_POINTS, VISIT_QUESTIONS } from '../../../shared/scoundrel/config';
import { fetchScoundrelEnabled, saveScoundrelEnabled } from '../../data/scoundrel';
import { useOtherGameCells, useOtherGameRows } from '../../data/otherGames';
import { useSetting } from '../../teacher/useSetting';

/**
 * Dungeon Scoundrel on the teacher's Games table (docs/SCOUNDREL-PLAN.md): the on/off switch for the class, a Maths column line
 * (from the Progress tab's one shared read) and the Progress tab's "floors cleared" column. The server checks the switch on every
 * request.
 */
export function useScoundrelClassSwitch(classId: string) {
  return useSetting(() => fetchScoundrelEnabled(classId), [classId]);
}

export const saveScoundrelClassSwitch = (on: boolean, classId: string) => saveScoundrelEnabled(on, classId);

export const SCOUNDREL_ABOUT = `Dungeon Scoundrel (best for Years 3 to 8): a card game for one. Each room of a dungeon is four cards: monsters to bop, weapons, potions and tricks, and the plan is which to take first (based on the open-source Dungeon Scoundrel by Gabriel Lima). ${LEVELS} floors in 6 dungeons, each with a boss. Gentle: bopped monsters scamper off, and nobody is hurt. The first ${FIRST_FLOORS} floors open on day one, then a new one each day; replays are free, and so are the Deep (as many rooms as you can) and the daily deck (the same cards for the whole school). Seven moments need a right answer to a question from the student's own maths focus (made and marked on the server): a lucky charm at the start, opening a chest, a magic whetstone, a second wind when the hearts run out, double coins at the end, each of ${HEROES.length - 1} new heroes, and each thing bought for the hideout. A wrong answer shows the right one and the game carries on without the reward. A maths set is ${VISIT_QUESTIONS} questions. Points: ${VISIT_POINTS} for a finished set and 1 for each right answer in it, inside the daily points cap. The Game boards tab shows bests such as the deepest room and the best daily deck. Off hides it from students.`;

/** The Maths column: how the class is going once anyone has played. Null while loading. */
export function useScoundrelSummary(classId: string): string | null {
  const rows = useOtherGameRows(classId);
  if (!rows) return null;
  const mine = rows.filter((r) => r.game === 'scoundrel');
  if (!mine.length) return 'Questions from the maths focus · nobody yet';
  const floors = mine.reduce((n, r) => n + r.value, 0);
  return `Questions from the maths focus · ${mine.length} playing · ${floors} floors cleared`;
}

/** The Progress tab's Dungeon Scoundrel column: floors cleared (of 24). */
export const useScoundrelCells = (classId: string) => useOtherGameCells(classId, 'scoundrel', LEVELS);
