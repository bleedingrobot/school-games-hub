/**
 * Neon Jump's talking to the server (docs/NEONJUMP-PLAN.md section 7). The `neonjump` server function makes and marks
 * every question and replays each run's inputs before it saves a time. The preview uses the browser-only trial instead
 * (src/games/neonjump/trial.ts). The teacher's parts are at the foot.
 */
import { supabase } from '../lib/supabase';
import { askGameFunction } from '../lib/gameFunction';
import { fromServer, type NeonJumpBackend } from '../games/neonjump/backend';
import type { Progress } from '../../shared/neonjump/collection';
import type { MathsSwitch } from '../../shared/space/mathsSwitch';
import { readSettings } from './classSettings';
import { FriendlyError } from './profile';
import { forgetSettings } from './settingsMemory';

/** The real school server. */
export const liveNeonJump: NeonJumpBackend = fromServer(async (body) => {
  return askGameFunction('neonjump', body, 'Neon Jump couldn’t be reached. Check the internet and try again.');
});

// ---------------------------------------------------------------- the teacher's parts

export interface NeonJumpSettings {
  enabled: boolean;
  maths: MathsSwitch;
}

export async function fetchNeonJumpSettings(classId?: string | null): Promise<NeonJumpSettings> {
  const row = await readSettings(['neonjump_enabled', 'neonjump_maths'], classId);
  if (!row) throw new FriendlyError('We couldn’t load the Neon Jump settings.');
  const maths = (['off', 'choose', 'on'] as const).find((m) => m === row.neonjump_maths) ?? 'on';
  return { enabled: row.neonjump_enabled === true, maths };
}

export const fetchNeonJumpEnabled = async (classId?: string | null) => (await fetchNeonJumpSettings(classId)).enabled;

export interface NeonJumpStudent {
  progress: Progress;
  lastPlayed: string;
  /** Finished runs in all. */
  runs: number;
}

/** One student's levels, or null if they haven't played (teacher_neonjump_student). */
export async function fetchNeonJumpStudent(student: string): Promise<NeonJumpStudent | null> {
  const { data, error } = await supabase.rpc('teacher_neonjump_student', { student });
  if (error) throw new FriendlyError('We couldn’t load Neon Jump for this student.');
  return (data ?? null) as NeonJumpStudent | null;
}

/** Saves the switch or the maths setting (teacher_set_neonjump leaves out the other). */
export async function saveNeonJumpSetting(change: Partial<NeonJumpSettings>, classId: string): Promise<void> {
  const { error } = await supabase.rpc('teacher_set_neonjump', {
    enabled: change.enabled ?? null, maths: change.maths ?? null, target_class: classId,
  });
  forgetSettings();
  if (error) throw new FriendlyError('We couldn’t change that.');
}
