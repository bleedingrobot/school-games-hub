import { SET_POINTS, SET_QUESTIONS } from '../../../shared/duo/server';
import { COURSES, WORLDS } from '../../../shared/tandem/courses';
import { NEW_A_DAY, OPEN_AT_START } from '../../../shared/tandem/save';
import { useOtherGameCells, useOtherGameRows } from '../../data/otherGames';
import { fetchTandemEnabled, saveTandemEnabled } from '../../data/tandem';
import { useSetting } from '../../teacher/useSetting';

/**
 * Tandem Drift on the teacher's Games table (docs/TANDEM-PLAN.md): the on/off switch for the class, a Maths column line and the
 * Progress tab's "drives" column. The server checks the switch on every request.
 */
export function useTandemClassSwitch(classId: string) {
  return useSetting(() => fetchTandemEnabled(classId), [classId]);
}

export const saveTandemClassSwitch = (on: boolean, classId: string) => saveTandemEnabled(on, classId);

export const TANDEM_ABOUT = `Tandem Drift (Years 3 to 6): one silly car with two drivers. One student has the steering wheel and the other has the pedals, on ${COURSES.length} 3D tracks in ${WORLDS.length} worlds, plus the Long Road, an endless drive against the clock. Two students play live, each on their own device, by challenging each other in the game or the Lobby (the same rules as board game challenges; no typing, only set cheers), or one plays with the computer. The first ${OPEN_AT_START} tracks are open, then ${NEW_A_DAY} new tracks a day once the open ones are finished (Unlimited today lifts it; replays are free). At the start and halfway both drivers answer two questions from their own maths ladder at the same time (made and marked on the server); right answers give their car turbos, and on the Long Road more time. A set is ${SET_QUESTIONS} questions. Points: ${SET_POINTS} for a finished set and 1 for each right answer in it, inside the daily points cap. If a student’s wifi drops, the computer drives for them until they are back. The Progress tab counts drives finished. Off hides it from students.`;

/** The Maths column: how the class is going once anyone has played. Null while loading. */
export function useTandemSummary(classId: string): string | null {
  const rows = useOtherGameRows(classId);
  if (!rows) return null;
  const mine = rows.filter((r) => r.game === 'tandem');
  if (!mine.length) return 'Questions from the maths focus · nobody yet';
  return `Questions from the maths focus · ${mine.length} playing · ${mine.reduce((n, r) => n + r.value, 0)} drives finished`;
}

/** The Progress tab's Tandem Drift column: drives finished. */
export const useTandemCells = (classId: string) => useOtherGameCells(classId, 'tandem');
