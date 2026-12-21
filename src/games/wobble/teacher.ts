import { TIME_BONUS_SECONDS, VISIT_POINTS, VISIT_QUESTIONS, RACES_A_DAY } from '../../../shared/wobble/config';
import { fetchWobbleEnabled, saveWobbleEnabled } from '../../data/wobble';
import { useOtherGameCells, useOtherGameRows } from '../../data/otherGames';
import { useSetting } from '../../teacher/useSetting';

/**
 * Wobble Rush on the teacher's Games table (docs/WOBBLE-PLAN.md): the on/off switch for the class, a Maths column line
 * (from the Progress tab's one shared read) and the Progress tab's "sets" column. The server checks the switch on every
 * request.
 */
export function useWobbleClassSwitch(classId: string) {
  return useSetting(() => fetchWobbleEnabled(classId), [classId]);
}

export const saveWobbleClassSwitch = (on: boolean, classId: string) => saveWobbleEnabled(on, classId);

export const WOBBLE_ABOUT = `Wobble Rush (Years 3 to 6): a toy-like 3D obstacle-course race against four computer racers: run, jump and dive past spinning bars, bumpers and a narrow bridge to the finish gate, with bronze, silver and gold medal times (from the open-source Wobble Rush 3D by YeonGyu Kim; no online play). Four moments need a right answer to a question from the student's own maths focus (made and marked on the server): a Turbo start before GO, a Bounce shield in the race (once each a race), a Time bonus after the finish (${TIME_BONUS_SECONDS} seconds off) and each new wobbler colour. A wrong answer shows the right one and the game carries on without the reward. A pupil can start ${RACES_A_DAY} races a day (Unlimited today lifts it; a Double Turns Day doubles it). A maths set is ${VISIT_QUESTIONS} questions. Points: ${VISIT_POINTS} for a finished set and 1 for each right answer in it, inside the daily points cap. Nobody is ranked. Off hides it from students.`;

/** The Maths column: how the class is going once anyone has played. Null while loading. */
export function useWobbleSummary(classId: string): string | null {
  const rows = useOtherGameRows(classId);
  if (!rows) return null;
  const mine = rows.filter((r) => r.game === 'wobble');
  if (!mine.length) return 'Questions from the maths focus · nobody yet';
  const visits = mine.reduce((n, r) => n + r.value, 0);
  return `Questions from the maths focus · ${mine.length} playing · ${visits} maths sets`;
}

/** The Progress tab's Wobble Rush column: maths sets finished. */
export const useWobbleCells = (classId: string) => useOtherGameCells(classId, 'wobble');
