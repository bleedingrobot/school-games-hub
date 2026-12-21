import { MEGA_TURBO_SECONDS, STAR_BONUS, VISIT_POINTS, VISIT_QUESTIONS } from '../../../shared/skyway/config';
import { fetchSkywayEnabled, saveSkywayEnabled } from '../../data/skyway';
import { useOtherGameCells, useOtherGameRows } from '../../data/otherGames';
import { useSetting } from '../../teacher/useSetting';

/**
 * Monster Skyway on the teacher's Games table (docs/SKYWAY-PLAN.md): the on/off switch for the class, a Maths column line
 * (from the Progress tab's one shared read) and the Progress tab's "sets" column. The server checks the switch on every
 * request.
 */
export function useSkywayClassSwitch(classId: string) {
  return useSetting(() => fetchSkywayEnabled(classId), [classId]);
}

export const saveSkywayClassSwitch = (on: boolean, classId: string) => saveSkywayEnabled(on, classId);

export const SKYWAY_ABOUT = `Monster Skyway (best for Years 1 to 4, fine for all): drive a cartoon monster truck along a raised track through woods, a sky loop and a bay, squash toy cars, fire the turbo, turn into a flying robot and jump canyons, in a gentle Cruise or a Rival Race against four friendly trucks. No people, no crashes or lives lost (from the open-source Monster Skyway, MIT). Three moments need a right answer to a question from the student's own maths focus (made and marked on the server): a Mega turbo button once a race (a ${MEGA_TURBO_SECONDS}-second turbo), a Star bonus before each race's results (+${STAR_BONUS} stars) and each new monster truck in the garage (after its stars are in). A wrong answer shows the right one and the game carries on without the reward. A maths set is ${VISIT_QUESTIONS} questions. Points: ${VISIT_POINTS} for a finished set and 1 for each right answer in it, inside the daily points cap. Play is never limited, but only the first 6 races a day earn garage stars, so the 8 trucks open over about 3 to 4 weeks. Nobody is ranked. Off hides it from students.`;

/** The Maths column: how the class is going once anyone has played. Null while loading. */
export function useSkywaySummary(classId: string): string | null {
  const rows = useOtherGameRows(classId);
  if (!rows) return null;
  const mine = rows.filter((r) => r.game === 'skyway');
  if (!mine.length) return 'Questions from the maths focus · nobody yet';
  const visits = mine.reduce((n, r) => n + r.value, 0);
  return `Questions from the maths focus · ${mine.length} playing · ${visits} maths sets`;
}

/** The Progress tab's Monster Skyway column: maths sets finished. */
export const useSkywayCells = (classId: string) => useOtherGameCells(classId, 'skyway');
