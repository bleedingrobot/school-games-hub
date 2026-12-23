import { NEW_MISSIONS_A_DAY, VISIT_POINTS, VISIT_QUESTIONS } from '../../../shared/saucer/config';
import { fetchSaucerEnabled, saveSaucerEnabled } from '../../data/saucer';
import { useOtherGameCells, useOtherGameRows } from '../../data/otherGames';
import { useSetting } from '../../teacher/useSetting';

/**
 * Saucer Snatch on the teacher's Games table (docs/SAUCER-PLAN.md): the on/off switch for the class, a Maths column line
 * (from the Progress tab's one shared read) and the Progress tab's "flights" column. The server checks the switch on every
 * request.
 */
export function useSaucerClassSwitch(classId: string) {
  return useSetting(() => fetchSaucerEnabled(classId), [classId]);
}

export const saveSaucerClassSwitch = (on: boolean, classId: string) => saveSaucerEnabled(on, classId);

export const SAUCER_ABOUT = `Saucer Snatch (Years 3 to 6): fly a little saucer, stop over cows, cars and barns, and beam them up (nobody is hurt: everything visits the Space Zoo for tea and is beamed home). 20 missions in five places, each ending with a rival captain, ${NEW_MISSIONS_A_DAY} new mission a day after the first three (Unlimited today lifts it; replays are free), plus Sky Rush, a workshop and a zoo to fill (from the open-source Hover to Abduct by IsaacSuo). Each upgrade, and four other moments, need a right answer to a question from the student's own maths ladder (made and marked on the server): the Mega Beam (once a flight), extra time (once a flight), a gold star with double coins after a mission, and each new saucer, beam or hat. A wrong answer shows the right one and the game carries on without the reward. A set is ${VISIT_QUESTIONS} questions. Points: ${VISIT_POINTS} for a finished set and 1 for each right answer in it, inside the daily points cap. The Progress tab counts flights finished. Nobody is ranked. Off hides it from students.`;

/** The Maths column: how the class is going once anyone has played. Null while loading. */
export function useSaucerSummary(classId: string): string | null {
  const rows = useOtherGameRows(classId);
  if (!rows) return null;
  const mine = rows.filter((r) => r.game === 'saucer');
  if (!mine.length) return 'Questions from the maths focus · nobody yet';
  const finishes = mine.reduce((n, r) => n + r.value, 0);
  return `Questions from the maths focus · ${mine.length} playing · ${finishes} flights finished`;
}

/** The Progress tab's Saucer Snatch column: flights finished. */
export const useSaucerCells = (classId: string) => useOtherGameCells(classId, 'saucer');
