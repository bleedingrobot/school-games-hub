/**
 * Penalty Shootout on the teacher's Games table (docs/PENALTY-PLAN.md): the on/off switch for the class, a Maths column line
 * (from the Progress tab's one shared read) and the Progress tab's "matches" column. The server checks the switch on every
 * request.
 */
import { KICKS_EACH, NEW_RIVALS_A_DAY, RIVALS } from '../../../shared/penalty/config';
import { fetchPenaltyEnabled, savePenaltyEnabled } from '../../data/penalty';
import { useOtherGameCells, useOtherGameRows } from '../../data/otherGames';
import { useSetting } from '../../teacher/useSetting';

export function usePenaltyClassSwitch(classId: string) {
  return useSetting(() => fetchPenaltyEnabled(classId), [classId]);
}

export const savePenaltyClassSwitch = (on: boolean, classId: string) => savePenaltyEnabled(on, classId);

export const PENALTY_ABOUT = `Penalty Shootout (Years 3 to 6): two students, each on their own device, take turns to kick and save, ${KICKS_EACH} kicks each. Both choose left, middle or right in secret at the same moment. Friends challenge each other from the Lobby or inside the game (only while friends’ games are on), or a student plays the computer: ${RIVALS.length} Cup rivals (three open, then ${NEW_RIVALS_A_DAY} new one a day; Unlimited today lifts it) or a Streak Run. Before each match and at half time both answer two questions from their own maths ladder at the same moment (made and marked on the server), and right answers win rocket shots and giant gloves. A right answer also doubles the fans after a match with the computer and wins each new animal, shirt, ball or dance. Wrong answers show the right one, and nobody sees anyone else’s maths results. There is no typing to each other, only set cheers. A maths set is five questions: 2 points and 1 for each right answer, inside the daily points cap. The Progress tab counts matches finished. Off hides it from students.`;

/** The Maths column: how the class is going once anyone has played. Null while loading. */
export function usePenaltySummary(classId: string): string | null {
  const rows = useOtherGameRows(classId);
  if (!rows) return null;
  const mine = rows.filter((r) => r.game === 'penalty');
  if (!mine.length) return 'Questions from the maths focus · nobody yet';
  return `Questions from the maths focus · ${mine.length} playing · ${mine.reduce((n, r) => n + r.value, 0)} matches finished`;
}

export const usePenaltyCells = (classId: string) => useOtherGameCells(classId, 'penalty');
