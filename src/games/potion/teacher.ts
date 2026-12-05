import { MAKERS, MAGIC_PER_RIGHT, POINTS, SLOW_CAP, SLOW_SPEED } from '../../../shared/potion/config';
import { fetchPotionClass, fetchPotionEnabled, savePotionEnabled } from '../../data/potion';
import { useOtherGameCells } from '../../data/otherGames';
import { useSetting } from '../../teacher/useSetting';

/**
 * Potion Shop on the teacher's Games table (docs/POTION-PLAN.md section 5): the on/off switch for the class, a Maths column
 * line and the Progress tab's "kinds grown" column. The server checks the switch on every request.
 */
export function usePotionClassSwitch(classId: string) {
  return useSetting(() => fetchPotionEnabled(classId), [classId]);
}

export const savePotionClassSwitch = (on: boolean, classId: string) => savePotionEnabled(on, classId);

export const POTION_ABOUT = `Potion Shop (Years 3 to 6): an idle game where maths answers run a potion shop. Questions come from each student's maths focus, made and marked on the server. Each right answer brings a burst of coins and ${MAGIC_PER_RIGHT} seconds of full speed; without answers (and while the game is closed) the shop sells at ${Math.round(SLOW_SPEED * 100)}% speed for at most ${SLOW_CAP / 3600} hours, so answering is what grows it. Students buy ${MAKERS.length} kinds of potion-makers (the first a little cauldron, the last a galaxy cauldron) and can open a new shop with moonstones to grow faster. No clock, no tapping (apart from a 30-second Fast fingers bubble, paid only with a right answer), no leaderboard of coins. Points: 1 for every ${POINTS.rightPerPoint} right answers (up to ${POINTS.answerPointsPerDay} a day), ${POINTS.newKind} for each new kind, ${POINTS.newShop} for a new shop, inside the daily points cap. The shop is kept for good. Off hides it from students.`;

/** The Maths column: how the class is going once anyone has played. Null while loading. */
export function usePotionSummary(classId: string): string | null {
  const { value, failed } = useSetting(() => fetchPotionClass(classId), [classId]);
  if (failed) return 'Questions from the maths focus';
  if (!value) return null;
  if (!value.players) return 'Questions from the maths focus · nobody yet';
  return `Questions from the maths focus · ${value.players} playing · ${value.rightToday} right today`;
}

/** The Progress tab's column: kinds of potion-maker grown, of MAKERS.length (10). */
export const usePotionCells = (classId: string) => useOtherGameCells(classId, 'potion', MAKERS.length);
