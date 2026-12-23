import { CARDS } from '../../../shared/rumble/cards';
import { NEW_RIVALS_A_DAY, RIVALS, RIVALS_OPEN } from '../../../shared/rumble/config';
import { SET_POINTS, SET_QUESTIONS } from '../../../shared/duo/server';
import { useOtherGameCells, useOtherGameRows } from '../../data/otherGames';
import { fetchRumbleEnabled, saveRumbleEnabled } from '../../data/rumble';
import { useSetting } from '../../teacher/useSetting';

/**
 * Rumblewild on the teacher's Games table (docs/RUMBLE-PLAN.md): the on/off switch for the class, a Maths column line (from the
 * Progress tab's one shared read) and the Progress tab's "battles" column. The server checks the switch on every request.
 */
export function useRumbleClassSwitch(classId: string) {
  return useSetting(() => fetchRumbleEnabled(classId), [classId]);
}

export const saveRumbleClassSwitch = (on: boolean, classId: string) => saveRumbleEnabled(on, classId);

export const RUMBLE_ABOUT = `Rumblewild (Years 3 to 6): a card and board game. Cards turn into animal critters that move and bonk on a small board, until one champion runs out of hearts. Students battle live, each on their own device, or one plays the computer. There are ${RIVALS.length} rivals to beat: the first ${RIVALS_OPEN} are open, then ${NEW_RIVALS_A_DAY} new one a day (Unlimited today lifts it; replays are free). Each one wins a new card or a new crew, with ${CARDS.filter((c) => !c.token).length} cards to build decks from. The Wild Run and friends' battles are always open. While a friend takes their turn, the other answers a question from their own maths ladder (made and marked on the server), so nobody sits waiting; against the computer there is one after every second turn. A right answer is an extra spark to play cards with; a wrong one shows the right answer and play goes on. No typed messages, only set cheers. A set is ${SET_QUESTIONS} questions. Points: ${SET_POINTS} for a finished set and 1 for each right answer in it, inside the daily points cap. The Progress tab counts battles finished. Off hides it from students. (Inspired by the open-source game Duelyst.)`;

/** The Maths column: how the class is going once anyone has played. Null while loading. */
export function useRumbleSummary(classId: string): string | null {
  const rows = useOtherGameRows(classId);
  if (!rows) return null;
  const mine = rows.filter((r) => r.game === 'rumble');
  if (!mine.length) return 'Questions from the maths focus · nobody yet';
  return `Questions from the maths focus · ${mine.length} playing · ${mine.reduce((n, r) => n + r.value, 0)} battles finished`;
}

/** The Progress tab's Rumblewild column: battles finished. */
export const useRumbleCells = (classId: string) => useOtherGameCells(classId, 'rumble');
