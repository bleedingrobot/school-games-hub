import { NEW_RIVALS_A_DAY, OPEN_AT_START, RIVALS } from '../../../shared/doodledash/config';
import { SET_POINTS, SET_QUESTIONS } from '../../../shared/duo/server';
import { fetchDoodledashEnabled, saveDoodledashEnabled } from '../../data/doodledash';
import { useOtherGameCells, useOtherGameRows } from '../../data/otherGames';
import { useSetting } from '../../teacher/useSetting';

/**
 * Doodle Dash on the teacher's Games table (docs/DOODLEDASH-PLAN.md): the on/off switch for the class, a Maths column line and the Progress
 * tab's "matches" column. The server checks the switch on every request.
 */
export function useDoodledashClassSwitch(classId: string) {
  return useSetting(() => fetchDoodledashEnabled(classId), [classId]);
}

export const saveDoodledashClassSwitch = (on: boolean, classId: string) => saveDoodledashEnabled(on, classId);

export const DASH_ABOUT = `Doodle Dash (Years 1 to 8): two students get the same word and draw it at the same moment; the first drawing Nib the robot can guess wins. They play live, each on their own device, by challenging each other in the game or the Lobby (the same rules as board game challenges; no typing, only set cheers). On their own, Doodle Street has ${RIVALS.length} computer rivals; the first ${OPEN_AT_START} are open, then ${NEW_RIVALS_A_DAY} new rival a day (Unlimited today lifts it; replays and the Marathon are free). Before every second word both players answer two questions from their own maths ladder at the same time (made and marked on the server); right answers fill ink pots for tricks. A set is ${SET_QUESTIONS} questions. Points: ${SET_POINTS} for a finished set and 1 for each right answer in it, inside the daily points cap. Drawings are guessed on the student’s own device, shown only to the friend they are playing, and never kept. If a student’s wifi drops, the computer draws for them until they are back. The Progress tab counts matches finished. Off hides it from students.`;

/** The Maths column: how the class is going once anyone has played. Null while loading. */
export function useDoodledashSummary(classId: string): string | null {
  const rows = useOtherGameRows(classId);
  if (!rows) return null;
  const mine = rows.filter((r) => r.game === 'doodledash');
  if (!mine.length) return 'Questions from the maths focus · nobody yet';
  return `Questions from the maths focus · ${mine.length} playing · ${mine.reduce((n, r) => n + r.value, 0)} matches finished`;
}

/** The Progress tab's Doodle Dash column: matches finished. */
export const useDoodledashCells = (classId: string) => useOtherGameCells(classId, 'doodledash');
