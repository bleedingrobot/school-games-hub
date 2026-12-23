import { NEW_MISSIONS_A_DAY, VISIT_POINTS, VISIT_QUESTIONS } from '../../../shared/stride/config';
import { fetchStrideEnabled, saveStrideEnabled } from '../../data/stride';
import { useOtherGameCells, useOtherGameRows } from '../../data/otherGames';
import { useSetting } from '../../teacher/useSetting';

/**
 * Iron Stride on the teacher's Games table (docs/STRIDE-PLAN.md): the on/off switch for the class, a Maths column line
 * (from the Progress tab's one shared read) and the Progress tab's "missions" column. The server checks the switch on every
 * request.
 */
export function useStrideClassSwitch(classId: string) {
  return useSetting(() => fetchStrideEnabled(classId), [classId]);
}

export const saveStrideClassSwitch = (on: boolean, classId: string) => saveStrideEnabled(on, classId);

export const STRIDE_ABOUT = `Iron Stride (Years 3 to 6): walk a giant mech through five places and stop runaway robots with lasers and rockets (every enemy is a robot that falls to bits; nobody is hurt). 20 missions, each place ending with a robot boss, ${NEW_MISSIONS_A_DAY} new mission a day after the first three (Unlimited today lifts it; replays are free), plus Robot Rush, a workshop and hidden golden cogs (from the open-source Iron Stride by Ron Sissons). Each upgrade, and four other moments, need a right answer to a question from the student's own maths ladder (made and marked on the server): Overdrive (once a mission), an emergency repair (once a mission), a gold star with double cogs after a mission, and each new paint, laser or hat. A wrong answer shows the right one and the game carries on without the reward. A set is ${VISIT_QUESTIONS} questions. Points: ${VISIT_POINTS} for a finished set and 1 for each right answer in it, inside the daily points cap. The Progress tab counts missions finished. Nobody is ranked by maths. Off hides it from students.`;

/** The Maths column: how the class is going once anyone has played. Null while loading. */
export function useStrideSummary(classId: string): string | null {
  const rows = useOtherGameRows(classId);
  if (!rows) return null;
  const mine = rows.filter((r) => r.game === 'stride');
  if (!mine.length) return 'Questions from the maths focus · nobody yet';
  const finishes = mine.reduce((n, r) => n + r.value, 0);
  return `Questions from the maths focus · ${mine.length} playing · ${finishes} missions finished`;
}

/** The Progress tab's Iron Stride column: missions finished. */
export const useStrideCells = (classId: string) => useOtherGameCells(classId, 'stride');
