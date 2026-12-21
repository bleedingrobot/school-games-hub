import { MATCHES_A_DAY, VISIT_POINTS, VISIT_QUESTIONS } from '../../../shared/discdogs/config';
import { fetchDiscDogsEnabled, saveDiscDogsEnabled } from '../../data/discdogs';
import { useOtherGameCells, useOtherGameRows } from '../../data/otherGames';
import { useSetting } from '../../teacher/useSetting';

/**
 * Disc Dogs on the teacher's Games table (docs/DISCDOGS-PLAN.md): the on/off switch for the class, a Maths column line
 * (from the Progress tab's one shared read) and the Progress tab's "sets" column. The server checks the switch on every
 * request.
 */
export function useDiscDogsClassSwitch(classId: string) {
  return useSetting(() => fetchDiscDogsEnabled(classId), [classId]);
}

export const saveDiscDogsClassSwitch = (on: boolean, classId: string) => saveDiscDogsEnabled(on, classId);

export const DISCDOGS_ABOUT = `Disc Dogs (Years 3 to 6): dogs v cats ultimate frisbee. Tap a dog to throw the disc and you become the dog who catches it; read the wind, fill the Zoomies meter and win the Park Cup and then the City Cup against cat teams (from the open-source Disc Dogs by BillBaggs). Four moments need a right answer to a question from the student's own maths focus (made and marked on the server): a Point bonus after each point the dogs score (speed bones at the next kickoff), a Pre-match treat (the match starts with Zoomies ready), a Rematch after a lost cup match (once a round) and each new disc design. A wrong answer shows the right one and the game carries on without the reward. A maths set is ${VISIT_QUESTIONS} questions. Points: ${VISIT_POINTS} for a finished set and 1 for each right answer in it, inside the daily points cap. ${MATCHES_A_DAY} matches a day (Unlimited today lifts it); nobody is ranked. Off hides it from students.`;

/** The Maths column: how the class is going once anyone has played. Null while loading. */
export function useDiscDogsSummary(classId: string): string | null {
  const rows = useOtherGameRows(classId);
  if (!rows) return null;
  const mine = rows.filter((r) => r.game === 'discdogs');
  if (!mine.length) return 'Questions from the maths focus · nobody yet';
  const visits = mine.reduce((n, r) => n + r.value, 0);
  return `Questions from the maths focus · ${mine.length} playing · ${visits} maths sets`;
}

/** The Progress tab's Disc Dogs column: maths sets finished. */
export const useDiscDogsCells = (classId: string) => useOtherGameCells(classId, 'discdogs');
