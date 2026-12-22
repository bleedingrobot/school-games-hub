import { NEW_RIVALS_A_DAY, OPEN_AT_START, RIVALS } from '../../../shared/dash/config';
import { SET_POINTS, SET_QUESTIONS } from '../../../shared/duo/server';
import { fetchDashEnabled, saveDashEnabled } from '../../data/dash';
import { useOtherGameCells, useOtherGameRows } from '../../data/otherGames';
import { useSetting } from '../../teacher/useSetting';

/**
 * Delivery Dash on the teacher's Games table (docs/DASH-PLAN.md): the on/off switch for the class, a Maths column line and the Progress
 * tab's "matches" column. The server checks the switch on every request.
 */
export function useDashClassSwitch(classId: string) {
  return useSetting(() => fetchDashEnabled(classId), [classId]);
}

export const saveDashClassSwitch = (on: boolean, classId: string) => saveDashEnabled(on, classId);

export const DASH_ABOUT = `Delivery Dash (Years 3 to 6): two drivers race through a 3D city in gate races, parcel deliveries and stunt shows. Two students play live, each on their own device, by challenging each other in the game or the Lobby (the same rules as board game challenges; no typing, only set cheers). On their own, Bay Road has ${RIVALS.length} computer drivers; the first ${OPEN_AT_START} are open, then ${NEW_RIVALS_A_DAY} new driver a day (Unlimited today lifts it; replays are free). Before every race both players answer two questions from their own maths ladder at the same time (made and marked on the server); right answers fill turbo cells. A set is ${SET_QUESTIONS} questions. Points: ${SET_POINTS} for a finished set and 1 for each right answer in it, inside the daily points cap. If a student’s wifi drops, the computer drives for them until they are back. People in the city always jump clear, and nothing in the game is hurt. The Progress tab counts matches finished. Off hides it from students.`;

/** The Maths column: how the class is going once anyone has played. Null while loading. */
export function useDashSummary(classId: string): string | null {
  const rows = useOtherGameRows(classId);
  if (!rows) return null;
  const mine = rows.filter((r) => r.game === 'dash');
  if (!mine.length) return 'Questions from the maths focus · nobody yet';
  return `Questions from the maths focus · ${mine.length} playing · ${mine.reduce((n, r) => n + r.value, 0)} matches finished`;
}

/** The Progress tab's Delivery Dash column: matches finished. */
export const useDashCells = (classId: string) => useOtherGameCells(classId, 'dash');
