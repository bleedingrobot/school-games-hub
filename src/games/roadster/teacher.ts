import { LANDING_BONUS_PERCENT, SUPER_TANK_PERCENT, VISIT_POINTS, VISIT_QUESTIONS, RUNS_A_DAY } from '../../../shared/roadster/config';
import { fetchRoadsterEnabled, saveRoadsterEnabled } from '../../data/roadster';
import { useOtherGameCells, useOtherGameRows } from '../../data/otherGames';
import { useSetting } from '../../teacher/useSetting';

/**
 * Roadster Flip on the teacher's Games table (docs/ROADSTER-PLAN.md): the on/off switch for the class, a Maths column line
 * (from the Progress tab's one shared read) and the Progress tab's "sets" column. The server checks the switch on every
 * request.
 */
export function useRoadsterClassSwitch(classId: string) {
  return useSetting(() => fetchRoadsterEnabled(classId), [classId]);
}

export const saveRoadsterClassSwitch = (on: boolean, classId: string) => saveRoadsterEnabled(on, classId);

export const ROADSTER_ABOUT = `Roadster Flip (Years 3 to 6): car stunts. Drive up a J-shaped ramp on suction, let go upside down, flip and land on the thrusters, or hit a kicker at the right speed and jump a row of parked cars (from the open-source Roadster Flip by thefhiter). Five moments need a right answer to a question from the student's own maths focus (made and marked on the server): a Super tank (+${SUPER_TANK_PERCENT}% thruster gas for one run), a Landing bonus after a good landing (+${LANDING_BONUS_PERCENT}% on the score), and unlocking each new challenge, world (Moon, Mars, Arcade) and car paint. A wrong answer shows the right one and the game carries on without the reward. A maths set is ${VISIT_QUESTIONS} questions. Points: ${VISIT_POINTS} for a finished set and 1 for each right answer in it, inside the daily points cap. ${RUNS_A_DAY} runs a day (Unlimited today lifts it), nobody is ranked. Off hides it from students.`;

/** The Maths column: how the class is going once anyone has played. Null while loading. */
export function useRoadsterSummary(classId: string): string | null {
  const rows = useOtherGameRows(classId);
  if (!rows) return null;
  const mine = rows.filter((r) => r.game === 'roadster');
  if (!mine.length) return 'Questions from the maths focus · nobody yet';
  const visits = mine.reduce((n, r) => n + r.value, 0);
  return `Questions from the maths focus · ${mine.length} playing · ${visits} maths sets`;
}

/** The Progress tab's Roadster Flip column: maths sets finished. */
export const useRoadsterCells = (classId: string) => useOtherGameCells(classId, 'roadster');
