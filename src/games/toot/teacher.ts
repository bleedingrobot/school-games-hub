import { SET_POINTS, SET_QUESTIONS } from '../../../shared/duo/server';
import { LEVELS } from '../../../shared/toot/levels';
import { NEW_LEVELS_A_DAY, OPEN_AT_START } from '../../../shared/toot/save';
import { fetchTootEnabled, saveTootEnabled } from '../../data/toot';
import { useOtherGameCells, useOtherGameRows } from '../../data/otherGames';
import { useSetting } from '../../teacher/useSetting';

/**
 * Toot Together on the teacher's Games table (docs/TOOT-PLAN.md): the on/off switch for the class, a Maths column line and the
 * Progress tab's "levels" column. The server checks the switch on every request.
 */
export function useTootClassSwitch(classId: string) {
  return useSetting(() => fetchTootEnabled(classId), [classId]);
}

export const saveTootClassSwitch = (on: boolean, classId: string) => saveTootEnabled(on, classId);

export const TOOT_ABOUT = `Toot Together (Years 3 to 6): two hippos share one raft that only moves when they toot. The blue hippo pushes right, the orange one pushes left, so they must work together through ${LEVELS.length} 3D river levels, plus Wild River, an endless ride against the clock. Two students play live, each on their own device, by challenging each other in the game or the Lobby (the same rules as board game challenges; no typing, only set cheers), or one plays with a computer hippo. The first ${OPEN_AT_START} levels are open, then ${NEW_LEVELS_A_DAY} new levels a day once the open ones are finished (Unlimited today lifts it; replays are free). At the start and halfway both players answer two questions from their own maths ladder at the same time (made and marked on the server); right answers give bubbles, which save the raft from a pop, and in Wild River more time. A set is ${SET_QUESTIONS} questions. Points: ${SET_POINTS} for a finished set and 1 for each right answer in it, inside the daily points cap. If a student’s wifi drops, the computer plays for them until they are back. The Progress tab counts rivers finished. Off hides it from students.`;

/** The Maths column: how the class is going once anyone has played. Null while loading. */
export function useTootSummary(classId: string): string | null {
  const rows = useOtherGameRows(classId);
  if (!rows) return null;
  const mine = rows.filter((r) => r.game === 'toot');
  if (!mine.length) return 'Questions from the maths focus · nobody yet';
  return `Questions from the maths focus · ${mine.length} playing · ${mine.reduce((n, r) => n + r.value, 0)} rivers finished`;
}

/** The Progress tab's Toot Together column: rivers finished. */
export const useTootCells = (classId: string) => useOtherGameCells(classId, 'toot');
