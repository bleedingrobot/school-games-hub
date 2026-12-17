import { RUNS_A_DAY, POINT_RUNS_A_DAY, POINTS, GEMS_A_DAY, GENTLE_DAMAGE, GENTLE_SPEED, CHEST_CONSOLATION, DOOR_TRIES } from '../../../shared/deepglow/config';
import { ALL_FLOORS, CAVES, FLOORS } from '../../../shared/deepglow/floors';
import { useOtherGameCells, useOtherGameRows } from '../../data/otherGames';
import { useSetting } from '../../teacher/useSetting';
import { fetchDeepglowEnabled, saveDeepglowSetting } from './teacherData';

/**
 * Deepglow on the teacher's Games table, for the header's class: the on/off switch in the On column, the maths
 * summary line, how the class is going (from the Progress tab's one shared read), and a drawer (TeacherDeepglow.tsx)
 * with "gentle for all". The server checks the switch on every request.
 */
export function useDeepglowClassSwitch(classId: string) {
  return useSetting(() => fetchDeepglowEnabled(classId), [classId]);
}

export const saveDeepglowEnabled = (on: boolean, classId: string) => saveDeepglowSetting({ enabled: on }, classId);

/** The class summary line. Null while loading. */
export function useDeepglowSummary(classId: string): string | null {
  const rows = useOtherGameRows(classId);
  if (!rows) return null;
  const mine = rows.filter((r) => r.game === 'deepglow');
  if (!mine.length) return 'Maths in chests, doors, boss weak spots and the Smith · nobody yet';
  const floors = mine.reduce((n, r) => n + r.value, 0);
  return `Maths in chests, doors, boss weak spots and the Smith · ${mine.length} playing · ${floors} floors cleared`;
}

export const DEEPGLOW_ABOUT = `A dungeon crawler seen from an angle over ${FLOORS.length} floors in ${CAVES.length} caves (Years 3 to 6): tap to walk, tap a Gloomling to fight it, and reach the glowing stairs; floors 4, 8 and 12 end with a boss. After floor 12, ${FLOORS.length} Deeper floors (the same caves, tougher) open one a day. Three heroes (Knight, Frost Mage, Guardian) with two skills each; health, not lives, so a hero who faints keeps the gems. The maths is the move: a treasure chest pauses the game for one question from the student's own focus (right: loot, wrong: the answer and ${CHEST_CONSOLATION} gems), a rune door opens with a right answer (after ${DOOR_TRIES} wrong tries it opens anyway), a boss's weak spot takes a huge hit when answered right, and every Smith purchase asks one question first. Questions are never read aloud; the guide, Pip, is (Bella's voice). The server makes and marks every question and replays every run, so nothing can be faked. One new floor opens each day and each student has ${RUNS_A_DAY} runs a day (Unlimited today lifts both). Gems from replays are capped at ${GEMS_A_DAY} a day. Gentle mode (per student, or for the whole class) halves enemy damage (${Math.round(GENTLE_DAMAGE * 100)}%) and slows enemies to ${Math.round(GENTLE_SPEED * 100)}% speed. Points: ${POINTS.finish} for a cleared floor, ${POINTS.firstClear} for a first clear and ${POINTS.newGold} for a new gold, for the first ${POINT_RUNS_A_DAY} cleared floors a day, inside the daily points cap. Nobody is ranked by maths. Off hides it from students.`;

/** The Progress tab's Deepglow column: floors cleared, of all of them. */
export const useDeepglowCells = (classId: string) => useOtherGameCells(classId, 'deepglow', ALL_FLOORS.length);
