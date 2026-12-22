import { NEW_STAGES_A_DAY, VISIT_POINTS, VISIT_QUESTIONS } from '../../../shared/pelico/config';
import { fetchPelicoEnabled, savePelicoEnabled } from '../../data/pelico';
import { useOtherGameCells, useOtherGameRows } from '../../data/otherGames';
import { useSetting } from '../../teacher/useSetting';

/**
 * Pelico Mania on the teacher's Games table (docs/PELICO-PLAN.md): the on/off switch for the class, a Maths column line
 * (from the Progress tab's one shared read) and the Progress tab's "goes" column. The server checks the switch on every
 * request.
 */
export function usePelicoClassSwitch(classId: string) {
  return useSetting(() => fetchPelicoEnabled(classId), [classId]);
}

export const savePelicoClassSwitch = (on: boolean, classId: string) => savePelicoEnabled(on, classId);

export const PELICO_ABOUT = `Pelico Mania (Years 3 to 6): a pelican on a springy trials bike. 56 stages in six worlds, each with seven golden fish to catch before riding to the nest; ${NEW_STAGES_A_DAY} new stages a day after the first four (Unlimited today lifts it; riding again is free), plus Fish Rush, a ride against the clock (from the open-source Pelico Mania by Bukati). Four moments need a right answer to a question from the student's own maths ladder (made and marked on the server): super wings (once a go), two more helmets (once a go), a gold star after each stage, and each new bike. A wrong answer shows the right one and the game carries on without the reward. A set is ${VISIT_QUESTIONS} questions. Points: ${VISIT_POINTS} for a finished set and 1 for each right answer in it, inside the daily points cap. The Progress tab counts goes finished. Off hides it from students.`;

/** The Maths column: how the class is going once anyone has played. Null while loading. */
export function usePelicoSummary(classId: string): string | null {
  const rows = useOtherGameRows(classId);
  if (!rows) return null;
  const mine = rows.filter((r) => r.game === 'pelico');
  if (!mine.length) return 'Questions from the maths focus · nobody yet';
  const finishes = mine.reduce((n, r) => n + r.value, 0);
  return `Questions from the maths focus · ${mine.length} playing · ${finishes} goes finished`;
}

/** The Progress tab's Pelico Mania column: goes finished. */
export const usePelicoCells = (classId: string) => useOtherGameCells(classId, 'pelico');
