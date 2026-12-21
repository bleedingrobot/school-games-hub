import { VISIT_POINTS, VISIT_QUESTIONS, RUNS_A_DAY } from '../../../shared/blocky/config';
import { fetchBlockyEnabled, saveBlockyEnabled } from '../../data/blocky';
import { useOtherGameCells, useOtherGameRows } from '../../data/otherGames';
import { useSetting } from '../../teacher/useSetting';

/**
 * Blocky Survivors on the teacher's Games table (docs/BLOCKY-PLAN.md): the on/off switch for the class, a Maths column line
 * (from the Progress tab's one shared read) and the Progress tab's "power sets" column. The server checks the switch on every
 * request.
 */
export function useBlockyClassSwitch(classId: string) {
  return useSetting(() => fetchBlockyEnabled(classId), [classId]);
}

export const saveBlockyClassSwitch = (on: boolean, classId: string) => saveBlockyEnabled(on, classId);

export const BLOCKY_ABOUT = `Blocky Survivors (Years 3 to 6): an arena game where a little robot holds out against waves of blocks, attacking by itself while the student moves, collecting gems and picking power-up cards (from the open-source Blocky Survivors by Eduardo Sotero). Every 3 minutes the run is saved: a fall the Second wind doesn't save goes back to the last save point, and a student can carry on from it another day. Every upgrade asks a question from the student's own maths focus (made and marked on the server), as in Goblin Storm: each level-up and each boss chest pauses for one question, and the answer sets how many cards they pick from (wrong 2, right 3, quick and right 4). When the robot falls, one more question gives a Second wind (once between save points). A wrong answer shows the right one and play carries on with fewer cards (or the run ends, for a Second wind). A power set is ${VISIT_QUESTIONS} questions. Points: ${VISIT_POINTS} for a finished set and 1 for each right answer in it, inside the daily points cap. ${RUNS_A_DAY} runs a day (carrying on counts as one, trying again from a save point is free; Unlimited today lifts it), no chat, nobody is ranked. Off hides it from students.`;

/** The Maths column: how the class is going once anyone has played. Null while loading. */
export function useBlockySummary(classId: string): string | null {
  const rows = useOtherGameRows(classId);
  if (!rows) return null;
  const mine = rows.filter((r) => r.game === 'blocky');
  if (!mine.length) return 'Questions from the maths focus · nobody yet';
  const visits = mine.reduce((n, r) => n + r.value, 0);
  return `Questions from the maths focus · ${mine.length} playing · ${visits} power sets`;
}

/** The Progress tab's Blocky Survivors column: power sets finished. */
export const useBlockyCells = (classId: string) => useOtherGameCells(classId, 'blocky');
