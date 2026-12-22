import { LEVELS, NEW_LEVELS_A_DAY } from '../../../shared/mazeduel/config';
import { fetchMazeDuelEnabled, saveMazeDuelEnabled } from '../../data/mazeduel';
import { useOtherGameCells, useOtherGameRows } from '../../data/otherGames';
import { useSetting } from '../../teacher/useSetting';

/**
 * Maze Duel on the teacher's Games table (docs/MAZEDUEL-PLAN.md): the on/off switch for the class, a Maths column line (from
 * the Progress tab's one shared read) and the Progress tab's "matches" column. The server checks the switch on every request.
 */
export function useMazeDuelClassSwitch(classId: string) {
  return useSetting(() => fetchMazeDuelEnabled(classId), [classId]);
}

export const saveMazeDuelClassSwitch = (on: boolean, classId: string) => saveMazeDuelEnabled(on, classId);

export const MAZE_DUEL_ABOUT = `Maze Duel (Years 1 to 8): two pupils, each on their own device, race through the same maze for three keys and then the gate. Before every maze both answer two questions from their own maths focus at the same time; right answers give them things to use in the maze. On their own they race ${LEVELS.length} computer rivals on Maze Road, ${NEW_LEVELS_A_DAY} new ones a day after the first three (Unlimited today lifts it), a Maze of the Day and Quick Duels. No typing to each other, only set cheers. “Play a friend” follows your class’s friends’ games switch.`;

/** The Maths column: how the class is going once anyone has played. Null while loading. */
export function useMazeDuelSummary(classId: string): string | null {
  const rows = useOtherGameRows(classId);
  if (!rows) return null;
  const mine = rows.filter((r) => r.game === 'mazeduel');
  if (!mine.length) return 'Questions from the maths focus · nobody yet';
  return `Questions from the maths focus · ${mine.length} playing · ${mine.reduce((n, r) => n + r.value, 0)} matches finished`;
}

/** The Progress tab's Maze Duel column: matches finished. */
export const useMazeDuelCells = (classId: string) => useOtherGameCells(classId, 'mazeduel');
