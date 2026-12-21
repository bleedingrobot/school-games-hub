import { HEROES_TO_UNLOCK, VISIT_POINTS, VISIT_QUESTIONS, WORLDS } from '../../../shared/bashers/config';
import { fetchBashersEnabled, saveBashersEnabled } from '../../data/bashers';
import { useOtherGameCells, useOtherGameRows } from '../../data/otherGames';
import { useSetting } from '../../teacher/useSetting';

/**
 * Sky Bashers on the teacher's Games table (docs/BASHERS-PLAN.md): the on/off switch for the class, a Maths column line
 * (from the Progress tab's one shared read) and the Progress tab's "sets" column. The server checks the switch on every
 * request.
 */
export function useBashersClassSwitch(classId: string) {
  return useSetting(() => fetchBashersEnabled(classId), [classId]);
}

export const saveBashersClassSwitch = (on: boolean, classId: string) => saveBashersEnabled(on, classId);

export const BASHERS_ABOUT = `Sky Bashers (Years 1 to 8): a bright 3D battle game. Pick an animal superhero and bounce your rivals off floating islands across ${WORLDS} worlds of four fights each, the last a giant boss, or set up a quick battle (two can share a computer). It is cartoon knock-about: nobody is hurt, heroes just fly off and float back. Four moments need a right answer to a question from the student's own maths focus (made and marked on the server): Super power (big, strong and speedy for a few seconds, once a fight), a Comeback after the last life is lost (once a fight), Double coins after a win, and each of ${HEROES_TO_UNLOCK} new heroes. A wrong answer shows the right one and the game carries on without the reward. New worlds and heroes open as the student does maths on more days, so the adventure lasts 3 to 4 weeks. A maths set is ${VISIT_QUESTIONS} questions. Points: ${VISIT_POINTS} for a finished set and 1 for each right answer in it, inside the daily points cap. No daily limit, nobody is ranked. Off hides it from students.`;

/** The Maths column: how the class is going once anyone has played. Null while loading. */
export function useBashersSummary(classId: string): string | null {
  const rows = useOtherGameRows(classId);
  if (!rows) return null;
  const mine = rows.filter((r) => r.game === 'bashers');
  if (!mine.length) return 'Questions from the maths focus · nobody yet';
  const visits = mine.reduce((n, r) => n + r.value, 0);
  return `Questions from the maths focus · ${mine.length} playing · ${visits} maths sets`;
}

/** The Progress tab's Sky Bashers column: maths sets finished. */
export const useBashersCells = (classId: string) => useOtherGameCells(classId, 'bashers');
