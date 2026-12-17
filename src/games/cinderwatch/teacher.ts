import { LANDS, POINT_BATTLES_A_DAY } from '../../../shared/cinderwatch/config';
import { readSettings } from '../../data/classSettings';
import { FriendlyError } from '../../data/profile';
import { forgetSettings } from '../../data/settingsMemory';
import { useOtherGameCells, useOtherGameRows } from '../../data/otherGames';
import { supabase } from '../../lib/supabase';
import { useSetting } from '../../teacher/useSetting';

/**
 * Cinderwatch on the teacher's Games table: the on/off switch, the class summary line and the Progress tab column (lands won).
 * The server checks the switch on every request.
 */
async function fetchCinderwatchEnabled(classId?: string | null): Promise<boolean> {
  const row = await readSettings(['cinderwatch_enabled'], classId);
  if (!row) throw new FriendlyError('We couldn’t load the Cinderwatch settings.');
  return row.cinderwatch_enabled === true;
}

export function useCinderwatchClassSwitch(classId: string) {
  return useSetting(() => fetchCinderwatchEnabled(classId), [classId]);
}

export async function saveCinderwatchEnabled(on: boolean, classId: string): Promise<void> {
  const { error } = await supabase.rpc('teacher_set_cinderwatch', { enabled: on, target_class: classId });
  forgetSettings();
  if (error) throw new FriendlyError('We couldn’t change that.');
}

export function useCinderwatchSummary(classId: string): string | null {
  const rows = useOtherGameRows(classId);
  if (!rows) return null;
  const mine = rows.filter((r) => r.game === 'cinderwatch');
  if (!mine.length) return 'A question for every tower built · nobody yet';
  const lands = mine.reduce((n, r) => n + r.value, 0);
  return `A question for every tower built · ${mine.length} playing · ${lands} lands won`;
}

export const CINDERWATCH_ABOUT = `A 3D tower defence game (Years 3 to 6), from the open-source game Cinderwatch: monsters walk a road to a beacon and students build towers to stop them, over ${LANDS.length} lands that each end with a boss. The maths is the move: every tower built or upgraded needs one right answer to a question from the student's own focus (the battle pauses; a wrong answer shows the right one and keeps the gold). No towers, no win. The server makes and marks every question. Points come from waves survived and bosses beaten (the first ${POINT_BATTLES_A_DAY} battles a day), never from maths results. Off hides it from students.`;

export const useCinderwatchCells = (classId: string) => useOtherGameCells(classId, 'cinderwatch', LANDS.length);
