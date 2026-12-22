import { CAPTAINS, NEW_CAPTAINS_A_DAY } from '../../../shared/seabattle/config';
import { SET_POINTS, SET_QUESTIONS } from '../../../shared/duo/server';
import { useOtherGameCells, useOtherGameRows } from '../../data/otherGames';
import { fetchSeaBattleEnabled, saveSeaBattleEnabled } from '../../data/seabattle';
import { useSetting } from '../../teacher/useSetting';

/**
 * Sea Battle on the teacher's Games table (docs/SEABATTLE-PLAN.md): the on/off switch for the class, a Maths column line (from the
 * Progress tab's one shared read) and the Progress tab's "battles" column. The server checks the switch on every request.
 */
export function useSeaBattleClassSwitch(classId: string) {
  return useSetting(() => fetchSeaBattleEnabled(classId), [classId]);
}

export const saveSeaBattleClassSwitch = (on: boolean, classId: string) => saveSeaBattleEnabled(on, classId);

export const SEABATTLE_ABOUT = `Sea Battle (Years 3 to 6): hide toy boats, then find and sink the other fleet with splash balls. Two students play live, each on their own device, or one plays the computer. Both throw at the same moment, so nobody waits for a turn. There are ${CAPTAINS.length} captains to beat in five seas: the first three are open, then ${NEW_CAPTAINS_A_DAY} new one a day (Unlimited today lifts it; replays are free). The Long Voyage and friends' battles are always open. Before the first throw and after every third, both players answer two questions from their own maths ladder at the same time (made and marked on the server). Right answers win pearls for extra balls and helpers; a wrong answer shows the right one and play goes on. On the Long Voyage a right answer brings back a sunk boat. No typed messages, only set cheers. A set is ${SET_QUESTIONS} questions. Points: ${SET_POINTS} for a finished set and 1 for each right answer in it, inside the daily points cap. The Progress tab counts battles finished. Off hides it from students. (From the open-source NavalGame by Ismael Leon.)`;

/** The Maths column: how the class is going once anyone has played. Null while loading. */
export function useSeaBattleSummary(classId: string): string | null {
  const rows = useOtherGameRows(classId);
  if (!rows) return null;
  const mine = rows.filter((r) => r.game === 'seabattle');
  if (!mine.length) return 'Questions from the maths focus · nobody yet';
  return `Questions from the maths focus · ${mine.length} playing · ${mine.reduce((n, r) => n + r.value, 0)} battles finished`;
}

/** The Progress tab's Sea Battle column: battles finished. */
export const useSeaBattleCells = (classId: string) => useOtherGameCells(classId, 'seabattle');
