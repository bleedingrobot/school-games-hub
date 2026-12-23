import { NEW_RIVALS_A_DAY, RIVALS } from '../../../shared/tussle/config';
import { SET_POINTS, SET_QUESTIONS } from '../../../shared/duo/server';
import { useOtherGameCells, useOtherGameRows } from '../../data/otherGames';
import { fetchTussleEnabled, saveTussleEnabled } from '../../data/tussle';
import { useSetting } from '../../teacher/useSetting';

/**
 * Tower Tussle on the teacher's Games table (docs/TUSSLE-PLAN.md): the on/off switch for the class, a Maths column line (from the
 * Progress tab's one shared read) and the Progress tab's "matches" column. The server checks the switch on every request.
 */
export function useTussleClassSwitch(classId: string) {
  return useSetting(() => fetchTussleEnabled(classId), [classId]);
}

export const saveTussleClassSwitch = (on: boolean, classId: string) => saveTussleEnabled(on, classId);

export const TUSSLE_ABOUT = `Tower Tussle (Years 3 to 6): a quick card game. Build your tower up to the line, or knock the other one down with bumps from frogs, rams and rhinos. Two students play live, each on their own device, or one plays the computer. Both choose a card at the same moment, so nobody waits for a turn. There are ${RIVALS.length} rivals to beat in five lands: the first three are open, then ${NEW_RIVALS_A_DAY} new one a day (Unlimited today lifts it; replays are free), and each gives a new card. The Sky Climb and friends' matches are always open. Before the first round and after every fourth, both players answer two questions from their own maths ladder at the same time (made and marked on the server). Right answers win stars to spend on powers; a wrong answer shows the right one and play goes on. On the Sky Climb a right answer mends the tower. No typed messages, only set cheers. A set is ${SET_QUESTIONS} questions. Points: ${SET_POINTS} for a finished set and 1 for each right answer in it, inside the daily points cap. The Progress tab counts matches finished. Off hides it from students. (Rules after the open-source ArcoMage HD by Tom Chen; cards and pictures are our own.)`;

/** The Maths column: how the class is going once anyone has played. Null while loading. */
export function useTussleSummary(classId: string): string | null {
  const rows = useOtherGameRows(classId);
  if (!rows) return null;
  const mine = rows.filter((r) => r.game === 'tussle');
  if (!mine.length) return 'Questions from the maths focus · nobody yet';
  return `Questions from the maths focus · ${mine.length} playing · ${mine.reduce((n, r) => n + r.value, 0)} matches finished`;
}

/** The Progress tab's Tower Tussle column: matches finished. */
export const useTussleCells = (classId: string) => useOtherGameCells(classId, 'tussle');
