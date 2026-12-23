import { FUEL_SECONDS, NEW_SITES_A_DAY, RESCUE_SECONDS, VISIT_POINTS, VISIT_QUESTIONS } from '../../../shared/moon/config';
import { fetchMoonEnabled, saveMoonEnabled } from '../../data/moon';
import { useOtherGameCells, useOtherGameRows } from '../../data/otherGames';
import { useSetting } from '../../teacher/useSetting';

/**
 * Moon Touchdown on the teacher's Games table (docs/MOON-PLAN.md): the on/off switch for the class, a Maths column line
 * (from the Progress tab's one shared read) and the Progress tab's "missions" column. The server checks the switch on every
 * request.
 */
export function useMoonClassSwitch(classId: string) {
  return useSetting(() => fetchMoonEnabled(classId), [classId]);
}

export const saveMoonClassSwitch = (on: boolean, classId: string) => saveMoonEnabled(on, classId);

export const MOON_ABOUT = `Moon Touchdown (Years 3 to 6): fly a little lander down to six real Moon landing sites (real NASA height maps) and touch down gently, with a Help button that flies the engine for younger pilots (from the open-source Moon Touchdown by 499apps). Landing on all six opens Commander flights: the same places as harder missions. Three moments need a right answer to a question from the student's own maths focus (made and marked on the server): Extra fuel before take-off (${FUEL_SECONDS} s more, once a flight), emergency fuel when the tank runs dry in the air (${RESCUE_SECONDS} s), and each new lander paint. A wrong answer shows the right one and the game carries on without the reward. A mission is ${VISIT_QUESTIONS} questions. Points: ${VISIT_POINTS} for a finished mission and 1 for each right answer in it, inside the daily points cap. ${NEW_SITES_A_DAY} new landing site a day (Unlimited today lifts it; sites already landed on can be flown again as often as you like), nobody is ranked. Off hides it from students.`;

/** The Maths column: how the class is going once anyone has played. Null while loading. */
export function useMoonSummary(classId: string): string | null {
  const rows = useOtherGameRows(classId);
  if (!rows) return null;
  const mine = rows.filter((r) => r.game === 'moon');
  if (!mine.length) return 'Questions from the maths focus · nobody yet';
  const visits = mine.reduce((n, r) => n + r.value, 0);
  return `Questions from the maths focus · ${mine.length} playing · ${visits} missions`;
}

/** The Progress tab's Moon Touchdown column: missions finished. */
export const useMoonCells = (classId: string) => useOtherGameCells(classId, 'moon');
