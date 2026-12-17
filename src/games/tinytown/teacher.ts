import { CART_QUESTIONS, CARTS_A_DAY, POINT_CARTS_A_DAY, POINTS, START_BRICKS, BRICKS_PER_RIGHT, NO_MATHS_CART } from '../../../shared/tinytown/config';
import { useOtherGameCells, useOtherGameRows } from '../../data/otherGames';
import { useSetting } from '../../teacher/useSetting';
import { fetchTinyTownEnabled, saveTinyTownSetting } from './teacherData';

/**
 * Tiny Town on the teacher's Games table: the on/off switch, the summary line, the Progress column (pieces built) and a
 * drawer (TeacherTinyTown.tsx) with the maths switch. The server checks the switch on every request.
 */
export function useTinyTownClassSwitch(classId: string) {
  return useSetting(() => fetchTinyTownEnabled(classId), [classId]);
}

export const saveTinyTownEnabled = (on: boolean, classId: string) => saveTinyTownSetting({ enabled: on }, classId);

export function useTinyTownSummary(classId: string): string | null {
  const rows = useOtherGameRows(classId);
  if (!rows) return null;
  const mine = rows.filter((r) => r.game === 'tinytown');
  if (!mine.length) return 'Maths in brick carts · nobody yet';
  const pieces = mine.reduce((n, r) => n + r.value, 0);
  return `Maths in brick carts · ${mine.length} building · ${pieces} pieces built`;
}

export const TINYTOWN_ABOUT = `A calm town builder (all years, based on the open-source Little City by Derek Yao): students build houses, roads, walls, bridges and parks on their own little island. Every building piece costs one brick (trees and shaping the land are free, and taking a piece away gives its brick back). Everyone starts with ${START_BRICKS} bricks. The maths is how you get more: Get bricks opens a brick cart of ${CART_QUESTIONS} questions from the student's own focus, ${BRICKS_PER_RIGHT} bricks for each right answer (with the maths switch off a cart simply gives ${NO_MATHS_CART}). Questions are never read aloud; Pip the pūkeko's tips are (Bella's voice). The server makes and marks every question and counts the bricks in every saved town, so nothing can be faked. ${CARTS_A_DAY} carts a day (Unlimited today lifts it). Points: ${POINTS.cart} for a finished cart and ${POINTS.perfect} more for a perfect one, for the first ${POINT_CARTS_A_DAY} carts a day, inside the daily points cap. Off hides it from students.`;

/** The Progress tab's Tiny Town column: pieces in the student's biggest town. */
export const useTinyTownCells = (classId: string) => useOtherGameCells(classId, 'tinytown');
