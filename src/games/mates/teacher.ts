import { SET_POINTS, SET_QUESTIONS } from '../../../shared/duo/server';
import { LEVELS, WORLDS } from '../../../shared/mates/levels';
import { NEW_LEVELS_A_DAY, OPEN_AT_START } from '../../../shared/mates/save';
import { fetchMatesEnabled, saveMatesEnabled } from '../../data/mates';
import { useOtherGameCells, useOtherGameRows } from '../../data/otherGames';
import { useSetting } from '../../teacher/useSetting';

/**
 * Magnet Mates on the teacher's Games table (docs/MATES-PLAN.md): the on/off switch for the class, a Maths column line and the
 * Progress tab's "levels" column. The server checks the switch on every request.
 */
export function useMatesClassSwitch(classId: string) {
  return useSetting(() => fetchMatesEnabled(classId), [classId]);
}

export const saveMatesClassSwitch = (on: boolean, classId: string) => saveMatesEnabled(on, classId);

export const MATES_ABOUT = `Magnet Mates (Years 3 to 6): two robots with magnets get through ${LEVELS.length} 3D teamwork levels in ${WORLDS.length} worlds by helping each other, plus Mate Rush, an endless run against the clock. Two students play live, each on their own device, by challenging each other in the game or the Lobby (the same rules as board game challenges; no typing, only set cheers), or one plays with a robot helper. The first ${OPEN_AT_START} levels are open, then ${NEW_LEVELS_A_DAY} new levels a day once the open ones are finished (Unlimited today lifts it; replays are free). At the start and halfway both players answer two questions from their own maths ladder at the same time (made and marked on the server); right answers give bubbles, which save a robot from a fall, and in Mate Rush more time. A set is ${SET_QUESTIONS} questions. Points: ${SET_POINTS} for a finished set and 1 for each right answer in it, inside the daily points cap. If a student’s wifi drops, the computer plays for them until they are back. The Progress tab counts levels and rushes finished. Off hides it from students.`;

/** The Maths column: how the class is going once anyone has played. Null while loading. */
export function useMatesSummary(classId: string): string | null {
  const rows = useOtherGameRows(classId);
  if (!rows) return null;
  const mine = rows.filter((r) => r.game === 'mates');
  if (!mine.length) return 'Questions from the maths focus · nobody yet';
  return `Questions from the maths focus · ${mine.length} playing · ${mine.reduce((n, r) => n + r.value, 0)} levels and rushes finished`;
}

/** The Progress tab's Magnet Mates column: levels and rushes finished. */
export const useMatesCells = (classId: string) => useOtherGameCells(classId, 'mates');
