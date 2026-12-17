import { CUPS, MATCHES_A_DAY, POINTS, POINT_MATCHES_A_DAY, TURBO_SECONDS } from '../../../shared/boostball/config';
import { supabase } from '../../lib/supabase';
import { readSettings } from '../../data/classSettings';
import { FriendlyError } from '../../data/profile';
import { forgetSettings } from '../../data/settingsMemory';
import { useOtherGameCells, useOtherGameRows } from '../../data/otherGames';
import { useSetting } from '../../teacher/useSetting';

/**
 * Boost Ball on the teacher's Games table, for the header's class: the on/off switch, the summary line and the Progress tab's
 * column (cups won). The server checks the switch on every request.
 */
async function fetchBoostballEnabled(classId: string): Promise<boolean> {
  const row = await readSettings(['boostball_enabled'], classId);
  if (!row) throw new FriendlyError('We couldn’t load the Boost Ball settings.');
  return row.boostball_enabled === true;
}

export function useBoostballClassSwitch(classId: string) {
  return useSetting(() => fetchBoostballEnabled(classId), [classId]);
}

export async function saveBoostballEnabled(on: boolean, classId: string): Promise<void> {
  const { error } = await supabase.rpc('teacher_set_boostball', { enabled: on, target_class: classId });
  forgetSettings();
  if (error) throw new FriendlyError('We couldn’t change that.');
}

/** The class summary line. Null while loading. */
export function useBoostballSummary(classId: string): string | null {
  const rows = useOtherGameRows(classId);
  if (!rows) return null;
  const mine = rows.filter((r) => r.game === 'boostball');
  if (!mine.length) return 'Maths before every kickoff and on glowing pads · nobody yet';
  const cups = mine.reduce((n, r) => n + r.value, 0);
  return `Maths before every kickoff and on glowing pads · ${mine.length} playing · ${cups} cups won`;
}

export const BOOSTBALL_ABOUT = `Rocket-car football against computer teams (Years 3 to 6), built on the open-source game KICKOFF: drive, boost and jump to hit a giant ball into the goal. The maths is the boost: before every kickoff there is one question from the student’s own focus (right: a full boost tank, wrong: the answer and a normal start), and glowing maths pads appear during each match (drive through one, the match pauses, right: Turbo for ${TURBO_SECONDS} seconds). Every Garage purchase (cars, paint, boost colours) asks one question first. Questions are never read aloud; the guide is (Bella’s voice). The server makes and marks every question and checks each match’s time and score. ${CUPS.length} cups (1 v 1 up to 3 v 3), 3 rounds each. ${MATCHES_A_DAY} matches a day (Unlimited today lifts it); free play is always open and earns nothing. Points: ${POINTS.finish} for a finished match, ${POINTS.win} more for a win and ${POINTS.cup} for a cup, for the first ${POINT_MATCHES_A_DAY} matches a day, inside the daily points cap. Off hides it from students.`;

/** The Progress tab's Boost Ball column: cups won, of all of them. */
export const useBoostballCells = (classId: string) => useOtherGameCells(classId, 'boostball', CUPS.length);
