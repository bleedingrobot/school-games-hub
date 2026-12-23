import { NEW_RIVALS_A_DAY, RIVALS } from '../../../shared/cuttle/config';
import { SET_POINTS, SET_QUESTIONS } from '../../../shared/duo/server';
import { useOtherGameCells, useOtherGameRows } from '../../data/otherGames';
import { fetchCuttleEnabled, saveCuttleEnabled } from '../../data/cuttle';
import { useSetting } from '../../teacher/useSetting';

/**
 * Cuttle Cove on the teacher's Games table (docs/CUTTLE-PLAN.md): the on/off switch for the class, a Maths column line (from the
 * Progress tab's one shared read) and the Progress tab's "matches" column. The server checks the switch on every request.
 */
export function useCuttleClassSwitch(classId: string) {
  return useSetting(() => fetchCuttleEnabled(classId), [classId]);
}

export const saveCuttleClassSwitch = (on: boolean, classId: string) => saveCuttleEnabled(on, classId);

export const CUTTLE_ABOUT = `Cuttle Cove (Years 3 to 6): the card game Cuttle, played with an ordinary pack. Number cards score points or sink the other player’s, and other cards have powers. First to 21 points wins, so there is plenty of adding, comparing and thinking ahead. Two students play live, each on their own device, or one plays the computer. There are ${RIVALS.length} rivals in six seas, and the first nine teach the cards a few at a time: the first three are open, then ${NEW_RIVALS_A_DAY} new one a day (Unlimited today lifts it; replays are free). The Deep Dive and friends’ matches are always open. Before the first turn and after every fourth, both players answer two questions from their own maths ladder at the same time (made and marked on the server). Right answers win pearls to spend on small powers; a wrong answer shows the right one and play goes on. On the Deep Dive a right answer wins back a breath of air. No typed messages, only set cheers. A set is ${SET_QUESTIONS} questions. Points: ${SET_POINTS} for a finished set and 1 for each right answer in it, inside the daily points cap. The Progress tab counts matches finished. Off hides it from students. Students can play it with real cards too. (The rules come from the open-source site cuttle.cards by Ryan Emberling; the pictures are our own.)`;

/** The Maths column: how the class is going once anyone has played. Null while loading. */
export function useCuttleSummary(classId: string): string | null {
  const rows = useOtherGameRows(classId);
  if (!rows) return null;
  const mine = rows.filter((r) => r.game === 'cuttle');
  if (!mine.length) return 'Questions from the maths focus · nobody yet';
  return `Questions from the maths focus · ${mine.length} playing · ${mine.reduce((n, r) => n + r.value, 0)} matches finished`;
}

/** The Progress tab's Cuttle Cove column: matches finished. */
export const useCuttleCells = (classId: string) => useOtherGameCells(classId, 'cuttle');
