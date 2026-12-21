import { BONUS_PERCENT, VISIT_POINTS, VISIT_QUESTIONS } from '../../../shared/skybreak/config';
import { fetchSkybreakEnabled, saveSkybreakEnabled } from '../../data/skybreak';
import { useOtherGameCells, useOtherGameRows } from '../../data/otherGames';
import { useSetting } from '../../teacher/useSetting';

/**
 * Skybreak Protocol on the teacher's Games table (docs/SKYBREAK-PLAN.md): the on/off switch for the class, a Maths column line
 * (from the Progress tab's one shared read) and the Progress tab's "sets" column. The server checks the switch on every
 * request.
 */
export function useSkybreakClassSwitch(classId: string) {
  return useSetting(() => fetchSkybreakEnabled(classId), [classId]);
}

export const saveSkybreakClassSwitch = (on: boolean, classId: string) => saveSkybreakEnabled(on, classId);

export const SKYBREAK_ABOUT = `Skybreak Protocol (Years 3 to 6): build a plane from blocks in a hangar (wings, engines, guns, missile racks), then fly it against endless waves of robot drones and planes, with a boss every fifth wave (from the open-source Skybreak Protocol by Larryzpl123). Machines only, no people; the online play, leaderboard and music player of the original are left out. Four moments need a right answer to a question from the student's own maths focus (made and marked on the server): a Power up (a random power-up, once a run), a Patch up when the hull is low (half the hull back, once a run), a Mission bonus when a run ends with a score (+${BONUS_PERCENT}% on the score) and each of six ace sample planes. A wrong answer shows the right one and the game carries on without the reward. A maths set is ${VISIT_QUESTIONS} questions. Points: ${VISIT_POINTS} for a finished set and 1 for each right answer in it, inside the daily points cap. No daily limit, nobody is ranked. Off hides it from students.`;

/** The Maths column: how the class is going once anyone has played. Null while loading. */
export function useSkybreakSummary(classId: string): string | null {
  const rows = useOtherGameRows(classId);
  if (!rows) return null;
  const mine = rows.filter((r) => r.game === 'skybreak');
  if (!mine.length) return 'Questions from the maths focus · nobody yet';
  const visits = mine.reduce((n, r) => n + r.value, 0);
  return `Questions from the maths focus · ${mine.length} playing · ${visits} maths sets`;
}

/** The Progress tab's Skybreak Protocol column: maths sets finished. */
export const useSkybreakCells = (classId: string) => useOtherGameCells(classId, 'skybreak');
