import { SONGS_A_DAY, VISIT_POINTS, VISIT_QUESTIONS } from '../../../shared/pulsegrid/config';
import { fetchPulseGridEnabled, savePulseGridEnabled } from '../../data/pulsegrid';
import { useOtherGameCells, useOtherGameRows } from '../../data/otherGames';
import { useSetting } from '../../teacher/useSetting';

/**
 * Pulse Grid on the teacher's Games table (docs/PULSEGRID-PLAN.md): the on/off switch for the class, a Maths column line
 * (from the Progress tab's one shared read) and the Progress tab's "maths sets" column. The server checks the switch on every
 * request.
 */
export function usePulseGridClassSwitch(classId: string) {
  return useSetting(() => fetchPulseGridEnabled(classId), [classId]);
}

export const savePulseGridClassSwitch = (on: boolean, classId: string) => savePulseGridEnabled(on, classId);

export const PULSEGRID_ABOUT = `Pulse Grid (Years 1 to 6): a bright rhythm game. Tap the lanes as the notes reach the line, to songs made in the browser, ${SONGS_A_DAY} songs a day (Unlimited today lifts it) (from the open-source PULSEGRID by CTBot000). Easy has two big lanes for Years 1 to 3. Three moments need a right answer to a question from the student's own maths ladder (made and marked on the server): keeping a song going when the life bar runs out (once a song), doubling the stars on the results card, and every Star Shop buy (new skies and note shapes). A wrong answer shows the right one and the game carries on without the reward. A set is ${VISIT_QUESTIONS} questions. Points: ${VISIT_POINTS} for a finished set and 1 for each right answer in it, inside the daily points cap. Nobody is ranked. Off hides it from students.`;

/** The Maths column: how the class is going once anyone has played. Null while loading. */
export function usePulseGridSummary(classId: string): string | null {
  const rows = useOtherGameRows(classId);
  if (!rows) return null;
  const mine = rows.filter((r) => r.game === 'pulsegrid');
  if (!mine.length) return 'Questions from the maths focus · nobody yet';
  const visits = mine.reduce((n, r) => n + r.value, 0);
  return `Questions from the maths focus · ${mine.length} playing · ${visits} maths sets`;
}

/** The Progress tab's Pulse Grid column: maths sets finished. */
export const usePulseGridCells = (classId: string) => useOtherGameCells(classId, 'pulsegrid');
