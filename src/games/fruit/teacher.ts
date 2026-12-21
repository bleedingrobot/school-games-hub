import { BOOST_SECONDS, EXTRA_SECONDS, NEW_LEVELS_A_DAY, VISIT_POINTS, VISIT_QUESTIONS } from '../../../shared/fruit/config';
import { fetchFruitEnabled, saveFruitEnabled } from '../../data/fruit';
import { useOtherGameCells, useOtherGameRows } from '../../data/otherGames';
import { useSetting } from '../../teacher/useSetting';

/**
 * Fruit Slice Party on the teacher's Games table (docs/FRUIT-PLAN.md): the on/off switch for the class, a Maths column line
 * (from the Progress tab's one shared read) and the Progress tab's "maths sets" column. The server checks the switch on every
 * request.
 */
export function useFruitClassSwitch(classId: string) {
  return useSetting(() => fetchFruitEnabled(classId), [classId]);
}

export const saveFruitClassSwitch = (on: boolean, classId: string) => saveFruitEnabled(on, classId);

export const FRUIT_ABOUT = `Fruit Slice Party (Years 3 to 6): swipe to slice flying fruit and dodge the bombs, 10 levels at each of three speeds, ${NEW_LEVELS_A_DAY} new levels a day (Unlimited today lifts it; replays are free) (from the open-source Fruit Slice Party by Kevin Alliswell). These need a right answer to a question from the student's own maths ladder (made and marked on the server): keeping going after slicing a bomb (once a round), ${EXTRA_SECONDS} more seconds when time runs out (once a round), a juice boost (double points for the first ${BOOST_SECONDS} seconds of the next round) and trying a newly unlocked blade the first time. A wrong answer shows the right one and the game carries on without the reward. A set is ${VISIT_QUESTIONS} questions. Points: ${VISIT_POINTS} for a finished set and 1 for each right answer in it, inside the daily points cap. Nobody is ranked. Off hides it from students.`;

/** The Maths column: how the class is going once anyone has played. Null while loading. */
export function useFruitSummary(classId: string): string | null {
  const rows = useOtherGameRows(classId);
  if (!rows) return null;
  const mine = rows.filter((r) => r.game === 'fruit');
  if (!mine.length) return 'Questions from the maths focus · nobody yet';
  const visits = mine.reduce((n, r) => n + r.value, 0);
  return `Questions from the maths focus · ${mine.length} playing · ${visits} maths sets`;
}

/** The Progress tab's Fruit Slice Party column: maths sets finished. */
export const useFruitCells = (classId: string) => useOtherGameCells(classId, 'fruit');
