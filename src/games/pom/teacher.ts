import { NEW_PATROLS_A_DAY, VISIT_POINTS, VISIT_QUESTIONS } from '../../../shared/pom/config';
import { fetchPomEnabled, savePomEnabled } from '../../data/pom';
import { useOtherGameCells, useOtherGameRows } from '../../data/otherGames';
import { useSetting } from '../../teacher/useSetting';

/**
 * Pom Patrol on the teacher's Games table (docs/POM-PLAN.md): the on/off switch for the class, a Maths column line
 * (from the Progress tab's one shared read) and the Progress tab's "patrols" column. The server checks the switch on every
 * request.
 */
export function usePomClassSwitch(classId: string) {
  return useSetting(() => fetchPomEnabled(classId), [classId]);
}

export const savePomClassSwitch = (on: boolean, classId: string) => savePomEnabled(on, classId);

export const POM_ABOUT = `Pom Patrol (Years 3 to 6): place fluffy dogs beside the road to bump cheeky cats before they reach the biscuits (nobody is hurt: every cat runs home for its tea). 20 patrols in five places, each place ending with a boss cat, ${NEW_PATROLS_A_DAY} new patrol a day after the first three (Unlimited today lifts it; replays are free), plus the Long Patrol, training, outfits and a Cat Book to fill (from the open-source Pom Patrol: Jungle Defense by Mangodude1). Six moments need a right answer to a question from the student's own maths ladder (made and marked on the server): the Big Howl, bonus bones halfway through, saving the den (once a patrol), a gold star with double treats after a win, each new hat or scarf, and each training upgrade (bought with treats). A wrong answer shows the right one and the game carries on without the reward. A set is ${VISIT_QUESTIONS} questions. Points: ${VISIT_POINTS} for a finished set and 1 for each right answer in it, inside the daily points cap. The Progress tab counts patrols finished. Nobody is ranked by maths. Off hides it from students.`;

/** The Maths column: how the class is going once anyone has played. Null while loading. */
export function usePomSummary(classId: string): string | null {
  const rows = useOtherGameRows(classId);
  if (!rows) return null;
  const mine = rows.filter((r) => r.game === 'pom');
  if (!mine.length) return 'Questions from the maths focus · nobody yet';
  const finishes = mine.reduce((n, r) => n + r.value, 0);
  return `Questions from the maths focus · ${mine.length} playing · ${finishes} patrols finished`;
}

/** The Progress tab's Pom Patrol column: patrols finished. */
export const usePomCells = (classId: string) => useOtherGameCells(classId, 'pom');
