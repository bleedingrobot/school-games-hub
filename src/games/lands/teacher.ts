import { NEW_WIZARDS_A_DAY, WIZARDS } from '../../../shared/lands/config';
import { SET_POINTS, SET_QUESTIONS } from '../../../shared/duo/server';
import { fetchLandsEnabled, saveLandsEnabled } from '../../data/lands';
import { useOtherGameCells, useOtherGameRows } from '../../data/otherGames';
import { useSetting } from '../../teacher/useSetting';

/**
 * Five Lands on the teacher's Games table (docs/LANDS-PLAN.md): the on/off switch for the class, a Maths column line (from the
 * Progress tab's one shared read) and the Progress tab's "duels" column. The server checks the switch on every request.
 */
export function useLandsClassSwitch(classId: string) {
  return useSetting(() => fetchLandsEnabled(classId), [classId]);
}

export const saveLandsClassSwitch = (on: boolean, classId: string) => saveLandsEnabled(on, classId);

export const LANDS_ABOUT = `Five Lands (Years 3 to 6): a card duel. Students put down lands to grow their magic, then call up animals and cast friendly spells until the other wizard runs out of hearts. Two students play live, each on their own device, or one plays the computer. There are ${WIZARDS.length} animal wizards to beat: the first three are open, then ${NEW_WIZARDS_A_DAY} new one a day (Unlimited today lifts it; replays are free). Each wizard gives a new card for building decks. The Wizard Tower and friends' duels are always open. Before the first turn and after every third round, both players answer two questions from their own maths ladder at the same time (made and marked on the server). Right answers win sparks, which pay for cards; a wrong answer shows the right one and play goes on. In the Wizard Tower a right answer wins hearts back. In a friends' duel each turn has a 45-second clock. No typed messages, only set cheers. A set is ${SET_QUESTIONS} questions. Points: ${SET_POINTS} for a finished set and 1 for each right answer in it, inside the daily points cap. The Progress tab counts duels finished. Off hides it from students. (Grown from the open-source Monks and Mages by Jimmy Li.)`;

/** The Maths column: how the class is going once anyone has played. Null while loading. */
export function useLandsSummary(classId: string): string | null {
  const rows = useOtherGameRows(classId);
  if (!rows) return null;
  const mine = rows.filter((r) => r.game === 'lands');
  if (!mine.length) return 'Questions from the maths focus · nobody yet';
  return `Questions from the maths focus · ${mine.length} playing · ${mine.reduce((n, r) => n + r.value, 0)} duels finished`;
}

/** The Progress tab's Five Lands column: duels finished. */
export const useLandsCells = (classId: string) => useOtherGameCells(classId, 'lands');
