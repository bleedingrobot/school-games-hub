import { LANDING_BONUS_PERCENT, VISIT_POINTS, VISIT_QUESTIONS, FLIGHTS_A_DAY } from '../../../shared/hotair/config';
import { fetchHotAirEnabled, saveHotAirEnabled } from '../../data/hotair';
import { useOtherGameCells, useOtherGameRows } from '../../data/otherGames';
import { useSetting } from '../../teacher/useSetting';

/**
 * Hot Air on the teacher's Games table (docs/HOTAIR-PLAN.md): the on/off switch for the class, a Maths column line
 * (from the Progress tab's one shared read) and the Progress tab's "sets" column. The server checks the switch on every
 * request.
 */
export function useHotAirClassSwitch(classId: string) {
  return useSetting(() => fetchHotAirEnabled(classId), [classId]);
}

export const saveHotAirClassSwitch = (on: boolean, classId: string) => saveHotAirEnabled(on, classId);

export const HOTAIR_ABOUT = `Hot Air (Years 3 to 6): fly a hot-air balloon as far as the propane lasts and land softly on dry, flat ground, over the Netherlands (easy), Tuscany (medium) or Switzerland (hard). The balloon only goes up and down; every height has its own wind (from the open-source Hot Air by Jakub W. Adamczyk). Four moments need a right answer to a question from the student's own maths focus (made and marked on the server): a Weather report (the wind at every height, once a flight), a Top up of propane on the reserve (once a flight), a Landing bonus after every landing that isn't a crash (+${LANDING_BONUS_PERCENT}% on the score) and each new balloon colour. A wrong answer shows the right one and the game carries on without the reward. A maths set is ${VISIT_QUESTIONS} questions. Points: ${VISIT_POINTS} for a finished set and 1 for each right answer in it, inside the daily points cap. ${FLIGHTS_A_DAY} flights a day (Unlimited today lifts it), nobody is ranked. Off hides it from students.`;

/** The Maths column: how the class is going once anyone has played. Null while loading. */
export function useHotAirSummary(classId: string): string | null {
  const rows = useOtherGameRows(classId);
  if (!rows) return null;
  const mine = rows.filter((r) => r.game === 'hotair');
  if (!mine.length) return 'Questions from the maths focus · nobody yet';
  const visits = mine.reduce((n, r) => n + r.value, 0);
  return `Questions from the maths focus · ${mine.length} playing · ${visits} maths sets`;
}

/** The Progress tab's Hot Air column: maths sets finished. */
export const useHotAirCells = (classId: string) => useOtherGameCells(classId, 'hotair');
