import { APPRAISE_BONUS, DIVES_A_DAY, RECHARGE_AMOUNT, VISIT_POINTS, VISIT_QUESTIONS } from '../../../shared/salvage/config';
import { fetchSalvageEnabled, saveSalvageEnabled } from '../../data/salvage';
import { useOtherGameCells, useOtherGameRows } from '../../data/otherGames';
import { useSetting } from '../../teacher/useSetting';

/**
 * Deep Salvage on the teacher's Games table (docs/SALVAGE-PLAN.md): the on/off switch for the class, a Maths column line
 * (from the Progress tab's one shared read) and the Progress tab's "trips" column. The server checks the switch on every
 * request.
 */
export function useSalvageClassSwitch(classId: string) {
  return useSetting(() => fetchSalvageEnabled(classId), [classId]);
}

export const saveSalvageClassSwitch = (on: boolean, classId: string) => saveSalvageEnabled(on, classId);

export const SALVAGE_ABOUT = `Deep Salvage (Years 3 to 6): steer a little yellow submarine down a reef and trench, find wrecks with sonar (${DIVES_A_DAY} dives a day; Unlimited today lifts it), grab cargo with the arm, sell it at the ship and upgrade the sub to dive deeper (from the open-source Deep Salvage by Brombach Technologies). Four moments need a right answer to a question from the student's own maths focus (made and marked on the server): every upgrade in the workshop, an appraisal when docking with a haul (it pays ${Math.round(APPRAISE_BONUS * 100)}% more), the emergency winch when the power or hull gives out (the finds stay in the basket), and a recharge (${Math.round(RECHARGE_AMOUNT * 100)}% battery). A wrong answer shows the right one and the game carries on without the reward. A trip is ${VISIT_QUESTIONS} questions. Points: ${VISIT_POINTS} for a finished trip and 1 for each right answer in it, inside the daily points cap. No daily limit, nobody is ranked. Off hides it from students.`;

/** The Maths column: how the class is going once anyone has played. Null while loading. */
export function useSalvageSummary(classId: string): string | null {
  const rows = useOtherGameRows(classId);
  if (!rows) return null;
  const mine = rows.filter((r) => r.game === 'salvage');
  if (!mine.length) return 'Questions from the maths focus · nobody yet';
  const visits = mine.reduce((n, r) => n + r.value, 0);
  return `Questions from the maths focus · ${mine.length} playing · ${visits} trips`;
}

/** The Progress tab's Deep Salvage column: trips finished. */
export const useSalvageCells = (classId: string) => useOtherGameCells(classId, 'salvage');
