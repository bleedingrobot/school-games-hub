import { TIN_SECONDS, VISIT_POINTS, VISIT_QUESTIONS } from '../../../shared/merry/config';
import { fetchMerryEnabled, saveMerryEnabled } from '../../data/merry';
import { useOtherGameCells, useOtherGameRows } from '../../data/otherGames';
import { useSetting } from '../../teacher/useSetting';

/**
 * Merry’s Big Escape on the teacher's Games table (docs/MERRY-PLAN.md): the on/off switch for the class, a Maths column line
 * (from the Progress tab's one shared read) and the Progress tab's "walks" column. The server checks the switch on every
 * request.
 */
export function useMerryClassSwitch(classId: string) {
  return useSetting(() => fetchMerryEnabled(classId), [classId]);
}

export const saveMerryClassSwitch = (on: boolean, classId: string) => saveMerryEnabled(on, classId);

export const MERRY_ABOUT = `Merry’s Big Escape (Years 3 to 6): a 3D watercolour adventure as a dog who has escaped the garden: sniff out the neighbourhood, do jobs for the neighbours, make dog pals, play games and go on days out (from the open-source Merry’s Big Escape by Chris--A). Three moments need a right answer to a question from the student's own maths focus (made and marked on the server): Double stars! after a big win, talking Doug the dog warden round when he catches you (a wrong answer means the rescue centre, which is a game of its own), and the Treat tin that fills every ${Math.round(TIN_SECONDS / 60)} minutes of play (bonus stars). A wrong answer shows the right one and play carries on. A walk is ${VISIT_QUESTIONS} questions. Points: ${VISIT_POINTS} for a finished walk and 1 for each right answer in it, inside the daily points cap. No daily limit, nobody is ranked. Off hides it from students.`;

/** The Maths column: how the class is going once anyone has played. Null while loading. */
export function useMerrySummary(classId: string): string | null {
  const rows = useOtherGameRows(classId);
  if (!rows) return null;
  const mine = rows.filter((r) => r.game === 'merry');
  if (!mine.length) return 'Questions from the maths focus · nobody yet';
  const visits = mine.reduce((n, r) => n + r.value, 0);
  return `Questions from the maths focus · ${mine.length} playing · ${visits} walks`;
}

/** The Progress tab's Merry’s Big Escape column: walks finished. */
export const useMerryCells = (classId: string) => useOtherGameCells(classId, 'merry');
