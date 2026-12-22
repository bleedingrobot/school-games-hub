import { LEAGUE, NEW_TEAMS_A_DAY, OPEN_AT_START } from '../../../shared/dodge/config';
import { SET_POINTS, SET_QUESTIONS } from '../../../shared/duo/server';
import { fetchDodgeEnabled, saveDodgeEnabled } from '../../data/dodge';
import { useOtherGameCells, useOtherGameRows } from '../../data/otherGames';
import { useSetting } from '../../teacher/useSetting';

/**
 * Dodgeball Duel on the teacher's Games table (docs/DODGE-PLAN.md): the on/off switch for the class, a Maths column line and the Progress
 * tab's "matches" column. The server checks the switch on every request.
 */
export function useDodgeClassSwitch(classId: string) {
  return useSetting(() => fetchDodgeEnabled(classId), [classId]);
}

export const saveDodgeClassSwitch = (on: boolean, classId: string) => saveDodgeEnabled(on, classId);

export const DODGE_ABOUT = `Dodgeball Duel (Years 3 to 6): two teams of animals throw soft balls until one team is all out. Two students play live, each leading a team on their own device, by challenging each other in the game or the Lobby (the same rules as board game challenges; no typing, only set cheers). On their own, the League has ${LEAGUE.length} computer teams on five courts; the first ${OPEN_AT_START} are open, then ${NEW_TEAMS_A_DAY} new team a day (Unlimited today lifts it; replays are free). Before every round both players answer two questions from their own maths ladder at the same time (made and marked on the server); right answers give a shield and a super throw. A set is ${SET_QUESTIONS} questions. Points: ${SET_POINTS} for a finished set and 1 for each right answer in it, inside the daily points cap. If a student’s wifi drops, the computer plays for them until they are back. The Progress tab counts matches finished. Off hides it from students.`;

/** The Maths column: how the class is going once anyone has played. Null while loading. */
export function useDodgeSummary(classId: string): string | null {
  const rows = useOtherGameRows(classId);
  if (!rows) return null;
  const mine = rows.filter((r) => r.game === 'dodge');
  if (!mine.length) return 'Questions from the maths focus · nobody yet';
  return `Questions from the maths focus · ${mine.length} playing · ${mine.reduce((n, r) => n + r.value, 0)} matches finished`;
}

/** The Progress tab's Dodgeball Duel column: matches finished. */
export const useDodgeCells = (classId: string) => useOtherGameCells(classId, 'dodge');
