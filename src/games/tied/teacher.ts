import { SET_POINTS, SET_QUESTIONS } from '../../../shared/duo/server';
import { LEVELS, WORLDS } from '../../../shared/tied/levels';
import { NEW_LEVELS_A_DAY, OPEN_AT_START } from '../../../shared/tied/save';
import { fetchTiedEnabled, saveTiedEnabled } from '../../data/tied';
import { useOtherGameCells, useOtherGameRows } from '../../data/otherGames';
import { useSetting } from '../../teacher/useSetting';

/**
 * Tied Together on the teacher's Games table (docs/TIED-PLAN.md): the on/off switch for the class, a Maths column line and the
 * Progress tab's "levels" column. The server checks the switch on every request.
 */
export function useTiedClassSwitch(classId: string) {
  return useSetting(() => fetchTiedEnabled(classId), [classId]);
}

export const saveTiedClassSwitch = (on: boolean, classId: string) => saveTiedEnabled(on, classId);

export const TIED_ABOUT = `Tied Together (Years 3 to 6): tall Noodle and small Bean, joined by a rope, help each other through ${LEVELS.length} jumping and puzzle levels in ${WORLDS.length} worlds, plus Rope Rush, an endless run against the clock. Two students play live, each on their own device, by challenging each other in the game or the Lobby (the same rules as board game challenges; no typing, only set cheers), or one plays with a computer partner. The first ${OPEN_AT_START} levels are open, then ${NEW_LEVELS_A_DAY} new levels a day once the open ones are finished (Unlimited today lifts it; replays are free). At the start and halfway both players answer two questions from their own maths ladder at the same time (made and marked on the server); right answers give the team balloons, which save a player from a fall, and in Rope Rush more time. A set is ${SET_QUESTIONS} questions. Points: ${SET_POINTS} for a finished set and 1 for each right answer in it, inside the daily points cap. If a student’s wifi drops, the computer plays for them until they are back. The Progress tab counts levels and rushes finished. Off hides it from students.`;

/** The Maths column: how the class is going once anyone has played. Null while loading. */
export function useTiedSummary(classId: string): string | null {
  const rows = useOtherGameRows(classId);
  if (!rows) return null;
  const mine = rows.filter((r) => r.game === 'tied');
  if (!mine.length) return 'Questions from the maths focus · nobody yet';
  return `Questions from the maths focus · ${mine.length} playing · ${mine.reduce((n, r) => n + r.value, 0)} levels and rushes finished`;
}

/** The Progress tab's Tied Together column: levels and rushes finished. */
export const useTiedCells = (classId: string) => useOtherGameCells(classId, 'tied');
