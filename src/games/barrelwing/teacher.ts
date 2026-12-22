import { NEW_STAGES_A_DAY, VISIT_POINTS, VISIT_QUESTIONS } from '../../../shared/barrelwing/config';
import { fetchBarrelwingEnabled, saveBarrelwingEnabled } from '../../data/barrelwing';
import { useOtherGameCells, useOtherGameRows } from '../../data/otherGames';
import { useSetting } from '../../teacher/useSetting';

/**
 * Barrelwing on the teacher's Games table (docs/BARRELWING-PLAN.md): the on/off switch for the class, a Maths column line
 * (from the Progress tab's one shared read) and the Progress tab's "runs" column. The server checks the switch on every
 * request.
 */
export function useBarrelwingClassSwitch(classId: string) {
  return useSetting(() => fetchBarrelwingEnabled(classId), [classId]);
}

export const saveBarrelwingClassSwitch = (on: boolean, classId: string) => saveBarrelwingEnabled(on, classId);

export const BARRELWING_ABOUT = `Barrelwing (Years 3 to 8): a pixel platform game. A squirrel courier runs, flaps and smashes barrels to get the Sky Seeds back from the Storm Baron, a grumpy dragon (cartoon bumps only; baddies go off in a puff and the Baron ends up driving the post ship). 12 stages, then nine Sky Trials, ${NEW_STAGES_A_DAY} new stage a day after the first three (Unlimited today lifts it; replays are free), plus Sky Sprint, a flying run, and Barrel Brawl, bumping a computer player off platforms (from the open-source Barrelwing: The Great Sky Heist by lukifer23). Four moments need a right answer to a question from the student's own maths ladder (made and marked on the server): Super courier (once a stage), a second wind when lives run out (once a go), a double of the sky shards after a run, and each new friend, trail or upgrade. A wrong answer shows the right one and the game carries on without the reward. A set is ${VISIT_QUESTIONS} questions. Points: ${VISIT_POINTS} for a finished set and 1 for each right answer in it, inside the daily points cap. The Progress tab counts runs finished (won or not). Nobody is ranked by maths. Off hides it from students.`;

/** The Maths column: how the class is going once anyone has played. Null while loading. */
export function useBarrelwingSummary(classId: string): string | null {
  const rows = useOtherGameRows(classId);
  if (!rows) return null;
  const mine = rows.filter((r) => r.game === 'barrelwing');
  if (!mine.length) return 'Questions from the maths focus · nobody yet';
  const finishes = mine.reduce((n, r) => n + r.value, 0);
  return `Questions from the maths focus · ${mine.length} playing · ${finishes} runs finished`;
}

/** The Progress tab's Barrelwing column: runs finished. */
export const useBarrelwingCells = (classId: string) => useOtherGameCells(classId, 'barrelwing');
