import { MAX_LEVEL, POINTS, RAIN_PER_RIGHT, SLOW_CAP, SLOW_SPEED } from '../../../shared/hollow/config';
import { fetchHollowClass, fetchHollowEnabled, saveHollowEnabled } from '../../data/hollow';
import { useOtherGameCells } from '../../data/otherGames';
import { useSetting } from '../../teacher/useSetting';

/**
 * Harvest Hollow on the teacher's Games table (docs/HOLLOW-PLAN.md section 5): the on/off switch for the class, a Maths
 * column line and the Progress tab's "farm level" column. The server checks the switch on every request.
 */
export function useHollowClassSwitch(classId: string) {
  return useSetting(() => fetchHollowEnabled(classId), [classId]);
}

export const saveHollowClassSwitch = (on: boolean, classId: string) => saveHollowEnabled(on, classId);

export const HOLLOW_ABOUT = `Harvest Hollow (Years 3 to 6): a 3D farm where maths answers bring the rain. Questions come from each student's maths focus, made and marked on the server. Each right answer brings ${RAIN_PER_RIGHT} seconds of rain, and crops only grow at full speed in the rain; without it (and while the game is closed) the farm grows at ${Math.round(SLOW_SPEED * 100)}% speed for at most ${SLOW_CAP / 3600} hours. Students plant, harvest, sell and fill townsfolk orders to level up their farm (up to level ${MAX_LEVEL}) and unlock crops, animals and workshops, and hand over crops and coins to rebuild eight run-down places in the valley. No clock and no leaderboard. Points: 1 for every ${POINTS.rightPerPoint} right answers (up to ${POINTS.answerPointsPerDay} a day), ${POINTS.levelUp} for each new farm level, ${POINTS.place} for each valley place rebuilt, inside the daily points cap. The farm is kept for good. Off hides it from students.`;

/** The Maths column: how the class is going once anyone has played. Null while loading. */
export function useHollowSummary(classId: string): string | null {
  const { value, failed } = useSetting(() => fetchHollowClass(classId), [classId]);
  if (failed) return 'Questions from the maths focus';
  if (!value) return null;
  if (!value.players) return 'Questions from the maths focus · nobody yet';
  return `Questions from the maths focus · ${value.players} farming · ${value.rightToday} right today`;
}

/** The Progress tab's column: farm level reached, of MAX_LEVEL. */
export const useHollowCells = (classId: string) => useOtherGameCells(classId, 'hollow', MAX_LEVEL);
