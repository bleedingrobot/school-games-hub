import { CASH_PER_RIGHT, GRANT_QUESTIONS, GRANTS_A_DAY, NO_MATHS_GRANT, POINT_GRANTS_A_DAY, POINTS } from '../../../shared/thrill/config';
import { useOtherGameCells, useOtherGameRows } from '../../data/otherGames';
import { useSetting } from '../../teacher/useSetting';
import { fetchThrillEnabled, saveThrillSetting } from './teacherData';
import { dollars } from './words';

/**
 * Thrill Park on the teacher's Games table: the on/off switch, the summary line, the Progress column (park grants) and a
 * drawer (TeacherThrill.tsx) with the maths switch. The server checks the switch on every request.
 */
export function useThrillClassSwitch(classId: string) {
  return useSetting(() => fetchThrillEnabled(classId), [classId]);
}

export const saveThrillEnabled = (on: boolean, classId: string) => saveThrillSetting({ enabled: on }, classId);

export function useThrillSummary(classId: string): string | null {
  const rows = useOtherGameRows(classId);
  if (!rows) return null;
  const mine = rows.filter((r) => r.game === 'thrill');
  if (!mine.length) return 'Maths in park grants · nobody yet';
  const grants = mine.reduce((n, r) => n + r.value, 0);
  return `Maths in park grants · ${mine.length} building · ${grants} grants`;
}

export const THRILL_ABOUT = `A theme park builder (all years, based on the open-source OpenCoaster by Tilework Tech): students pick a park with a goal (guests, rating or ride income by a deadline) and build roller coasters, rides, food stalls, paths and scenery, hire staff and keep their guests happy. Building costs park money; guests pay to get in and to ride. The maths is how you get more: Park grant opens ${GRANT_QUESTIONS} questions from the student's own focus, ${dollars(CASH_PER_RIGHT)} of park money for each right answer (with the maths switch off a grant simply gives ${dollars(NO_MATHS_GRANT)}). Questions are never read aloud; Kiri the kea's tips are (Bella's voice). The server makes and marks every question and keeps each student's park. ${GRANTS_A_DAY} grants a day (Unlimited today lifts it). Points: ${POINTS.grant} for a finished grant and ${POINTS.perfect} more for a perfect one, for the first ${POINT_GRANTS_A_DAY} grants a day, inside the daily points cap. Off hides it from students.`;

/** The Progress tab's Thrill Park column: park grants finished. */
export const useThrillCells = (classId: string) => useOtherGameCells(classId, 'thrill');
