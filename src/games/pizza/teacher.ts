import { NEW_SHIFTS_A_DAY, VISIT_POINTS, VISIT_QUESTIONS } from '../../../shared/pizza/config';
import { fetchPizzaEnabled, savePizzaEnabled } from '../../data/pizza';
import { useOtherGameCells, useOtherGameRows } from '../../data/otherGames';
import { useSetting } from '../../teacher/useSetting';

/**
 * Block City Pizza Dash on the teacher's Games table (docs/PIZZA-PLAN.md): the on/off switch for the class, a Maths column line
 * (from the Progress tab's one shared read) and the Progress tab's "drives" column. The server checks the switch on every
 * request.
 */
export function usePizzaClassSwitch(classId: string) {
  return useSetting(() => fetchPizzaEnabled(classId), [classId]);
}

export const savePizzaClassSwitch = (on: boolean, classId: string) => savePizzaEnabled(on, classId);

export const PIZZA_ABOUT = `Block City Pizza Dash (Years 3 to 6): drive a kart round a 3D block city and deliver hot pizzas before time runs out. Twenty shifts in five places with a race against a rival in each, ${NEW_SHIFTS_A_DAY} new shift a day after the first three (Unlimited today lifts it; replays are free), plus Pizza Rush (endless deliveries) and My City, where students build with blocks and drive over them (from the open-source Block City Pizza Dash by Trevor Banks). Four moments need a right answer to a question from the student's own maths ladder (made and marked on the server): turbo boosts (once a drive), a second chance when time runs out (once a drive), a gold star after each finished shift, and each new kart. A wrong answer shows the right one and the game carries on without the reward. A set is ${VISIT_QUESTIONS} questions. Points: ${VISIT_POINTS} for a finished set and 1 for each right answer in it, inside the daily points cap. The Progress tab counts drives finished. Nobody is ranked. Off hides it from students.`;

/** The Maths column: how the class is going once anyone has played. Null while loading. */
export function usePizzaSummary(classId: string): string | null {
  const rows = useOtherGameRows(classId);
  if (!rows) return null;
  const mine = rows.filter((r) => r.game === 'pizza');
  if (!mine.length) return 'Questions from the maths focus · nobody yet';
  const finishes = mine.reduce((n, r) => n + r.value, 0);
  return `Questions from the maths focus · ${mine.length} playing · ${finishes} drives finished`;
}

/** The Progress tab's Block City Pizza Dash column: drives finished. */
export const usePizzaCells = (classId: string) => useOtherGameCells(classId, 'pizza');
