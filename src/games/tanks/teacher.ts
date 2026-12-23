import { NEW_STAGES_A_DAY, VISIT_POINTS, VISIT_QUESTIONS } from '../../../shared/tanks/config';
import { fetchTanksEnabled, saveTanksEnabled } from '../../data/tanks';
import { useOtherGameCells, useOtherGameRows } from '../../data/otherGames';
import { useSetting } from '../../teacher/useSetting';

/**
 * Battle Tank Arena on the teacher's Games table (docs/TANKS-PLAN.md): the on/off switch for the class, a Maths column line
 * (from the Progress tab's one shared read) and the Progress tab's "sets" column. The server checks the switch on every
 * request.
 */
export function useTanksClassSwitch(classId: string) {
  return useSetting(() => fetchTanksEnabled(classId), [classId]);
}

export const saveTanksClassSwitch = (on: boolean, classId: string) => saveTanksEnabled(on, classId);

export const TANKS_ABOUT = `Battle Tank Arena (Years 3 to 6): drive a cartoon tank around an arena, collect gems to pick new skills, finish each stage's mission and beat the boss; 10 levels of 5 stages (${NEW_STAGES_A_DAY} new stages a day; Unlimited today lifts it; replays are free), with Garage upgrades bought with coins (from the open-source Battle Tank Arena by Bot-Dot-Net, MIT). Four moments need a right answer to a question from the student's own maths focus (made and marked on the server): a Power crate once a stage (a free skill), a Second chance once a stage when the tank is knocked out, Double coins after each boss, and each new tank paint. A wrong answer shows the right one and the game carries on without the reward. Each Garage upgrade bought with coins also needs one right answer first (a wrong answer or “Not now” keeps them unspent). A maths set is ${VISIT_QUESTIONS} questions. Points: ${VISIT_POINTS} for a finished set and 1 for each right answer in it, inside the daily points cap. No daily limit, nobody is ranked. Off hides it from students.`;

/** The Maths column: how the class is going once anyone has played. Null while loading. */
export function useTanksSummary(classId: string): string | null {
  const rows = useOtherGameRows(classId);
  if (!rows) return null;
  const mine = rows.filter((r) => r.game === 'tanks');
  if (!mine.length) return 'Questions from the maths focus · nobody yet';
  const visits = mine.reduce((n, r) => n + r.value, 0);
  return `Questions from the maths focus · ${mine.length} playing · ${visits} maths sets`;
}

/** The Progress tab's Battle Tank Arena column: maths sets finished. */
export const useTanksCells = (classId: string) => useOtherGameCells(classId, 'tanks');
