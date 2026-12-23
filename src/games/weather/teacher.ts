import { DRINK_SECONDS, FIRST_FORECASTS, FRIENDS_TO_WIN, LEVELS, NEW_LEVELS_A_DAY, RAINBOW_SECONDS, VISIT_POINTS, VISIT_QUESTIONS } from '../../../shared/weather/config';
import { fetchWeatherEnabled, saveWeatherEnabled } from '../../data/weather';
import { useOtherGameCells, useOtherGameRows } from '../../data/otherGames';
import { useSetting } from '../../teacher/useSetting';

/**
 * Tiny Weather on the teacher's Games table (docs/WEATHER-PLAN.md): the on/off switch for the class, a Maths column line
 * (from the Progress tab's one shared read) and the Progress tab's "forecasts finished" column. The server checks the switch on every
 * request.
 */
export function useWeatherClassSwitch(classId: string) {
  return useSetting(() => fetchWeatherEnabled(classId), [classId]);
}

export const saveWeatherClassSwitch = (on: boolean, classId: string) => saveWeatherEnabled(on, classId);

export const WEATHER_ABOUT = `Tiny Weather (best for Years 1 to 6, fun for all): the student is a small cloud looking after a village. They rain on gardens, blow washing dry, freeze ponds, give shade and zap machines awake, and try to keep everybody happy at once, through ${LEVELS} forecasts in 6 places (our own game). Gentle: nobody gets hurt, and a grumpy village only goes inside. The first ${FIRST_FORECASTS} forecasts open on day one, then ${NEW_LEVELS_A_DAY} new ones each day; replays are free, and Forever Day (as many wishes as you can grant) opens after forecast 4. Five moments need a right answer to a question from the student's own maths focus (made and marked on the server): a big drink (full of water for ${DRINK_SECONDS} seconds, once a go), a rainbow (everybody waits patiently for ${RAINBOW_SECONDS} seconds, once a go), one more chance when everybody goes inside (once a go), each of ${FRIENDS_TO_WIN} new cloud friends, and double sunbeams at the end. A wrong answer shows the right one and the game carries on without the reward. A maths set is ${VISIT_QUESTIONS} questions. Points: ${VISIT_POINTS} for a finished set and 1 for each right answer in it, inside the daily points cap. The Game boards tab shows bests such as the longest Forever Day. Off hides it from students.`;

/** The Maths column: how the class is going once anyone has played. Null while loading. */
export function useWeatherSummary(classId: string): string | null {
  const rows = useOtherGameRows(classId);
  if (!rows) return null;
  const mine = rows.filter((r) => r.game === 'weather');
  if (!mine.length) return 'Questions from the maths focus · nobody yet';
  const forecasts = mine.reduce((n, r) => n + r.value, 0);
  return `Questions from the maths focus · ${mine.length} playing · ${forecasts} forecasts finished`;
}

/** The Progress tab's Tiny Weather column: forecasts finished (of 36). */
export const useWeatherCells = (classId: string) => useOtherGameCells(classId, 'weather', LEVELS);
