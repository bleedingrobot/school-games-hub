import { NEW_STORMS_A_DAY, VISIT_POINTS, VISIT_QUESTIONS } from '../../../shared/tornado/config';
import { fetchTornadoEnabled, saveTornadoEnabled } from '../../data/tornado';
import { useOtherGameCells, useOtherGameRows } from '../../data/otherGames';
import { useSetting } from '../../teacher/useSetting';

/**
 * Tornado Simulator on the teacher's Games table: the on/off switch for the class, a Maths column line
 * (from the Progress tab's one shared read) and the Progress tab's "storms" column. The server checks the switch on every
 * request.
 */
export function useTornadoClassSwitch(classId: string) {
  return useSetting(() => fetchTornadoEnabled(classId), [classId]);
}

export const saveTornadoClassSwitch = (on: boolean, classId: string) => saveTornadoEnabled(on, classId);

export const TORNADO_ABOUT = `Tornado Simulator (Years 1 to 8): students are a twister in a toy model county where nobody lives, and every piece flies back into place after each storm. A Storm Season of 24 storms in six places, ${NEW_STORMS_A_DAY} new storm a day after the first three (Unlimited today lifts it; replays are free), plus a 3 minute Big Storm, a Sandbox and a Storm Lab (from the open-source Tornado Simulator: Storm County by oryn-dev). Each upgrade, and four other moments, need a right answer to a question from the student's own maths ladder (made and marked on the server): Mega Twister (once a storm), a Second wind when time runs out (once a storm), a gold star with double coins after a storm, and each new twister look. A wrong answer shows the right one and the game carries on without the reward. A set is ${VISIT_QUESTIONS} questions. Points: ${VISIT_POINTS} for a finished set and 1 for each right answer in it, inside the daily points cap. The Progress tab counts storms finished. The game's leaderboard shows the best Big Storm score, fastest to EF5, things brought down and coins earned. Off hides it from students.`;

/** The Maths column: how the class is going once anyone has played. Null while loading. */
export function useTornadoSummary(classId: string): string | null {
  const rows = useOtherGameRows(classId);
  if (!rows) return null;
  const mine = rows.filter((r) => r.game === 'tornado');
  if (!mine.length) return 'Questions from the maths focus · nobody yet';
  const finishes = mine.reduce((n, r) => n + r.value, 0);
  return `Questions from the maths focus · ${mine.length} playing · ${finishes} storms finished`;
}

/** The Progress tab's Tornado Simulator column: storms finished. */
export const useTornadoCells = (classId: string) => useOtherGameCells(classId, 'tornado');
