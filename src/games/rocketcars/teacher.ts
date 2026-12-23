import { NEW_RACES_A_DAY, VISIT_POINTS, VISIT_QUESTIONS } from '../../../shared/rocketcars/config';
import { fetchRocketCarsEnabled, saveRocketCarsEnabled } from '../../data/rocketcars';
import { useOtherGameCells, useOtherGameRows } from '../../data/otherGames';
import { useSetting } from '../../teacher/useSetting';

/**
 * Rocket Cars on the teacher's Games table (docs/ROCKETCARS-PLAN.md): the on/off switch for the class, a Maths column line
 * (from the Progress tab's one shared read) and the Progress tab's "races" column. The server checks the switch on every
 * request.
 */
export function useRocketCarsClassSwitch(classId: string) {
  return useSetting(() => fetchRocketCarsEnabled(classId), [classId]);
}

export const saveRocketCarsClassSwitch = (on: boolean, classId: string) => saveRocketCarsEnabled(on, classId);

export const ROCKETCARS_ABOUT = `Rocket Cars (Years 3 to 6): fly a little rocket car round floating islands, caves and volcanoes against four rivals (cartoon crashes, back in a moment). The Rocket Cup is 20 races in five cups, each ending with a boss, ${NEW_RACES_A_DAY} new race a day after the first three (Unlimited today lifts it; replays are free), plus Quick race, Pilot School, a garage and new looks (from the open-source Tryskoauta by Jiří Rajský). Four moments need a right answer to a question from the student's own maths ladder (made and marked on the server): Rocket Boost (once a race), a tow back to the others when far behind (once a race), a gold star with double coins after a race, and each new car, flame or smoke. A wrong answer shows the right one and the race carries on without the reward. Each garage upgrade bought with coins also needs one right answer first (a wrong answer or “Not now” keeps them unspent). A set is ${VISIT_QUESTIONS} questions. Points: ${VISIT_POINTS} for a finished set and 1 for each right answer in it, inside the daily points cap. The Progress tab counts races finished. The board shows best laps and races won, never maths. Off hides it from students.`;

/** The Maths column: how the class is going once anyone has played. Null while loading. */
export function useRocketCarsSummary(classId: string): string | null {
  const rows = useOtherGameRows(classId);
  if (!rows) return null;
  const mine = rows.filter((r) => r.game === 'rocketcars');
  if (!mine.length) return 'Questions from the maths focus · nobody yet';
  const finishes = mine.reduce((n, r) => n + r.value, 0);
  return `Questions from the maths focus · ${mine.length} playing · ${finishes} races finished`;
}

/** The Progress tab's Rocket Cars column: races finished. */
export const useRocketCarsCells = (classId: string) => useOtherGameCells(classId, 'rocketcars');
