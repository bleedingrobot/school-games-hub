import { BOOTS_SECONDS, NEW_LEVELS_A_DAY, TIME_BONUS_PERCENT, VISIT_POINTS, VISIT_QUESTIONS } from '../../../shared/parkour/config';
import { fetchParkourEnabled, saveParkourEnabled } from '../../data/parkour';
import { useOtherGameCells, useOtherGameRows } from '../../data/otherGames';
import { useSetting } from '../../teacher/useSetting';

/**
 * Parkour Universe on the teacher's Games table (docs/PARKOUR-PLAN.md): the on/off switch for the class, a Maths column line
 * (from the Progress tab's one shared read) and the Progress tab's "sets" column. The server checks the switch on every
 * request.
 */
export function useParkourClassSwitch(classId: string) {
  return useSetting(() => fetchParkourEnabled(classId), [classId]);
}

export const saveParkourClassSwitch = (on: boolean, classId: string) => saveParkourEnabled(on, classId);

export const PARKOUR_ABOUT = `Parkour Universe (Years 3 to 6): a 3D parkour game. Run, jump, sprint and turbo bounce across floating platforms to the gold beacon: 100 campaign levels, with ${NEW_LEVELS_A_DAY} new levels a day counting campaign levels and codes not cleared before (Unlimited today lifts it; replays, Turbo and worlds are free) (ladders, spirals, mazes, upside-down gravity, Moon pillars, Jupiter storms), level codes, Turbo Mode and space worlds to explore and build in (from the open-source Parkour Universe by Isaac Olmstead). Four moments need a right answer to a question from the student's own maths focus (made and marked on the server): Rocket boots (${BOOTS_SECONDS} seconds of super jumps, once a level), a Time bonus after each level (${TIME_BONUS_PERCENT}% off the time, offered, not forced), each new world and each new runner. A wrong answer shows the right one and the game carries on without the reward. A maths set is ${VISIT_QUESTIONS} questions. Points: ${VISIT_POINTS} for a finished set and 1 for each right answer in it, inside the daily points cap. No daily limit, nobody is ranked. Off hides it from students.`;

/** The Maths column: how the class is going once anyone has played. Null while loading. */
export function useParkourSummary(classId: string): string | null {
  const rows = useOtherGameRows(classId);
  if (!rows) return null;
  const mine = rows.filter((r) => r.game === 'parkour');
  if (!mine.length) return 'Questions from the maths focus · nobody yet';
  const visits = mine.reduce((n, r) => n + r.value, 0);
  return `Questions from the maths focus · ${mine.length} playing · ${visits} maths sets`;
}

/** The Progress tab's Parkour Universe column: maths sets finished. */
export const useParkourCells = (classId: string) => useOtherGameCells(classId, 'parkour');
