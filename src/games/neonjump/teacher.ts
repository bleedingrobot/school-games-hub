import { BUMP_PENALTY_STEPS, DOOR_BONUS_STEPS, POINT_RUNS_A_DAY, POINTS, RUNS_A_DAY, STATION_BONUS_STEPS, STEPS_PER_SECOND } from '../../../shared/neonjump/config';
import { LEVELS } from '../../../shared/neonjump/levels';
import { fetchNeonJumpEnabled, saveNeonJumpSetting } from '../../data/neonjump';
import { useOtherGameCells, useOtherGameRows } from '../../data/otherGames';
import { useSetting } from '../../teacher/useSetting';

/**
 * Neon Jump on the teacher's Games table, for the header's class: the on/off switch in the On column, how the class is
 * going in the Maths column (from the Progress tab's one shared read), and a drawer (src/pages/TeacherNeonJump.tsx) with the
 * maths setting. The server checks the switch on every request.
 */
export function useNeonJumpClassSwitch(classId: string) {
  return useSetting(() => fetchNeonJumpEnabled(classId), [classId]);
}

export const saveNeonJumpEnabled = (on: boolean, classId: string) => saveNeonJumpSetting({ enabled: on }, classId);

/** The Maths column: maths at the stations, and how the class is going once anyone has played. Null while loading. */
export function useNeonJumpSummary(classId: string): string | null {
  const rows = useOtherGameRows(classId);
  if (!rows) return null;
  const mine = rows.filter((r) => r.game === 'neonjump');
  if (!mine.length) return 'Maths at charging stations and answer doors · nobody yet';
  const levels = mine.reduce((n, r) => n + r.value, 0);
  return `Maths at charging stations and answer doors · ${mine.length} playing · ${levels} levels finished`;
}

const s = (steps: number) => steps / STEPS_PER_SECOND;

export const NEONJUMP_ABOUT = `A neon side-scrolling platformer through ${LEVELS.length} circuit worlds (Years 3 to 6): run and jump Bit Bot the robot to the portal, racing a medal time and collecting energy bits, hidden data chips and golden gears. Falling or bumping never ends a run; it adds ${s(BUMP_PENALTY_STEPS)} seconds. At charging stations the clock stops for a maths question from the student's own focus: right takes ${s(STATION_BONUS_STEPS)} seconds off. From level 3, answer doors give a ${s(DOOR_BONUS_STEPS)}-second shortcut, and the two bosses' shields drop only on a right answer. Questions are never read aloud; the guide is (Bella's voice). The server makes and marks every question and replays every run, so times can't be faked. One new level opens each day and each student has ${RUNS_A_DAY} goes a day (Unlimited today lifts both). Bits buy looks for the robot only. Points: ${POINTS.finish} for a finish, ${POINTS.firstFinish} for a first finish and ${POINTS.newGold} for a new gold, for the first ${POINT_RUNS_A_DAY} finished levels a day, inside the daily points cap. Nobody is ranked by maths. Off hides it from students.`;

/** The Progress tab's Neon Jump column: levels finished, of all of them. */
export const useNeonJumpCells = (classId: string) => useOtherGameCells(classId, 'neonjump', LEVELS.length);
