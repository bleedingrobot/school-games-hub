import { ASK_EVERY, VISIT_POINTS, VISIT_QUESTIONS } from '../../../shared/blocky/config';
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

export const BLOCKY_ABOUT = `Blocky Survivors (Years 3 to 6): an arena game where a little robot holds out against waves of blocks, attacking by itself while the student moves, collecting gems and picking power-up cards (from the open-source Blocky Survivors by Eduardo Sotero). Three moments need a right answer to a question from the student's own maths focus (made and marked on the server): every ${ASK_EVERY === 3 ? 'third' : `${ASK_EVERY}th`} level-up, as in Goblin Storm (wrong: pick from 2 cards, right: 3, quick and right: 4), a Second wind when the robot falls (once a run), and Double chest! after a boss chest. A wrong answer shows the right one and play carries on (fewer cards, or the run ends for a Second wind). A power set is ${VISIT_QUESTIONS} questions. Points: ${VISIT_POINTS} for a finished set and 1 for each right answer in it, inside the daily points cap. No daily limit, no chat, nobody is ranked. Off hides it from students.`;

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
