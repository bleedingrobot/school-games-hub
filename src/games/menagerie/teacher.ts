import { GLUE_EVERY, RESCUES_PER_RUN, VISIT_POINTS, VISIT_QUESTIONS, RUNS_A_DAY } from '../../../shared/menagerie/config';
import { fetchMenagerieEnabled, saveMenagerieEnabled } from '../../data/menagerie';
import { useOtherGameCells, useOtherGameRows } from '../../data/otherGames';
import { useSetting } from '../../teacher/useSetting';

/**
 * Menagerie on the teacher's Games table (docs/MENAGERIE-PLAN.md): the on/off switch for the class, a Maths column line
 * (from the Progress tab's one shared read) and the Progress tab's "zoo crates" column. The server checks the switch on
 * every request.
 */
export function useMenagerieClassSwitch(classId: string) {
  return useSetting(() => fetchMenagerieEnabled(classId), [classId]);
}

export const saveMenagerieClassSwitch = (on: boolean, classId: string) => saveMenagerieEnabled(on, classId);

export const MENAGERIE_ABOUT = `Menagerie (Years 3 to 6): turn a 3D animal in a bubble, pop it and stack it on the tower, from the open-source Menagerie by Fidget Robot. Three moments need a right answer to a question from the student's own maths focus (made and marked on the server): a rescue when the tower falls (up to ${RESCUES_PER_RUN} a run), a glue pot every ${GLUE_EVERY} animals that holds the tower still, and swapping the waiting animal. A wrong answer shows the right one. A pupil can start ${RUNS_A_DAY} runs a day (Unlimited today lifts it; a Double Turns Day doubles it). A zoo crate is ${VISIT_QUESTIONS} questions. Points: ${VISIT_POINTS} for a finished crate and 1 for each right answer in it, inside the daily points cap. Nobody is ranked. Off hides it from students.`;

/** The Maths column: how the class is going once anyone has played. Null while loading. */
export function useMenagerieSummary(classId: string): string | null {
  const rows = useOtherGameRows(classId);
  if (!rows) return null;
  const mine = rows.filter((r) => r.game === 'menagerie');
  if (!mine.length) return 'Questions from the maths focus · nobody yet';
  const visits = mine.reduce((n, r) => n + r.value, 0);
  return `Questions from the maths focus · ${mine.length} playing · ${visits} zoo crates`;
}

/** The Progress tab's Menagerie column: zoo crates finished. */
export const useMenagerieCells = (classId: string) => useOtherGameCells(classId, 'menagerie');
