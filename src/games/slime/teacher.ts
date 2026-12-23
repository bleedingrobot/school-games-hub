import { GATES, LEVELS, NEW_LEVELS_A_DAY, SLIMES, VISIT_POINTS, VISIT_QUESTIONS } from '../../../shared/slime/config';
import { fetchSlimeEnabled, saveSlimeEnabled } from '../../data/slime';
import { useOtherGameCells, useOtherGameRows } from '../../data/otherGames';
import { useSetting } from '../../teacher/useSetting';

/**
 * Slime Tamer on the teacher's Games table (docs/SLIME-PLAN.md): the on/off switch for the class, a Maths column line
 * (from the Progress tab's one shared read) and the Progress tab's "gate floors" column. The server checks the switch on every
 * request.
 */
export function useSlimeClassSwitch(classId: string) {
  return useSetting(() => fetchSlimeEnabled(classId), [classId]);
}

export const saveSlimeClassSwitch = (on: boolean, classId: string) => saveSlimeEnabled(on, classId);

export const SLIME_ABOUT = `Slime Tamer (best for Years 3 to 8): explore ${GATES} gates with ${LEVELS} floors, make friends with ${SLIMES} wobbly slimes, raise a team and fuse new ones (based on the open-source Slime Tamer by ywchen0711). Gentle: slimes get dizzy and wander off, nobody is hurt. ${NEW_LEVELS_A_DAY} new floors a day, old floors free. Six moments need a right answer to a question from the student's own maths focus (made and marked on the server): Wobble Power (a much stronger team for 3 rounds), a Friend Treat (slimes more likely to join), a Rescue when the team is worn out, a Perfect Fusion (2 extra strength stars) a Golden Chest (double treasure) and each Star Jelly upgrade (bought with coins). A wrong answer shows the right one and the game carries on without the reward. A maths set is ${VISIT_QUESTIONS} questions. Points: ${VISIT_POINTS} for a finished set and 1 for each right answer in it, inside the daily points cap. The Game boards tab shows the most kinds of slime found, the strongest slime, battles won and fusions. Off hides it from students.`;

/** The Maths column: how the class is going once anyone has played. Null while loading. */
export function useSlimeSummary(classId: string): string | null {
  const rows = useOtherGameRows(classId);
  if (!rows) return null;
  const mine = rows.filter((r) => r.game === 'slime');
  if (!mine.length) return 'Questions from the maths focus · nobody yet';
  const floors = mine.reduce((n, r) => n + r.value, 0);
  return `Questions from the maths focus · ${mine.length} playing · ${floors} gate floors`;
}

/** The Progress tab's Slime Tamer column: gate floors finished (of 33). */
export const useSlimeCells = (classId: string) => useOtherGameCells(classId, 'slime', LEVELS);
