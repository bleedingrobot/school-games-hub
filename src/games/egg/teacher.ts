import { SET_POINTS, SET_QUESTIONS } from '../../../shared/duo/server';
import { NESTS, OPEN_AT_START, REXES } from '../../../shared/egg/config';
import { fetchEggEnabled, saveEggEnabled } from '../../data/egg';
import { useOtherGameCells, useOtherGameRows } from '../../data/otherGames';
import { useSetting } from '../../teacher/useSetting';

/**
 * Egg Attack on the teacher's Games table (docs/EGG-PLAN.md): the on/off switch for the class, a Maths column line and the
 * Progress tab's "nests" column. The server checks the switch on every request.
 */
export function useEggClassSwitch(classId: string) {
  return useSetting(() => fetchEggEnabled(classId), [classId]);
}

export const saveEggClassSwitch = (on: boolean, classId: string) => saveEggEnabled(on, classId);

export const EGG_ABOUT = `Egg Attack (Years 3 to 6): two T-rexes look after one egg together. In ${NESTS.length} nests across eight lands they guard the egg or bring the baby food, shoo away dinosaurs and beat a boss (nobody is hurt: chomped dinosaurs run home), plus the Egg Watch, waves that never stop. Two students play live, each on their own device, by challenging each other in the game or the Lobby (the same rules as board game challenges; no typing, only set cheers), or one plays with a computer partner. The first ${OPEN_AT_START} nests are open, then a new one each day once the open ones are saved (Unlimited today lifts it; replays are free), and a nest gets a little gentler after each loss. Before play and before each boss both players answer two questions from their own maths ladder at the same time (made and marked on the server); right answers give a bubble that soaks up bites and a Mega Roar, and cheer up the baby. Stars win hats, and each land’s last nest adds a T-rex to the family of ${REXES.length}. A set is ${SET_QUESTIONS} questions. Points: ${SET_POINTS} for a finished set and 1 for each right answer in it, inside the daily points cap. If a student’s wifi drops, the computer plays for them until they are back. The Progress tab counts nests and Egg Watches finished. Off hides it from students.`;

/** The Maths column: how the class is going once anyone has played. Null while loading. */
export function useEggSummary(classId: string): string | null {
  const rows = useOtherGameRows(classId);
  if (!rows) return null;
  const mine = rows.filter((r) => r.game === 'egg');
  if (!mine.length) return 'Questions from the maths focus · nobody yet';
  return `Questions from the maths focus · ${mine.length} playing · ${mine.reduce((n, r) => n + r.value, 0)} nests and Egg Watches finished`;
}

/** The Progress tab's Egg Attack column: nests and Egg Watches finished. */
export const useEggCells = (classId: string) => useOtherGameCells(classId, 'egg');
