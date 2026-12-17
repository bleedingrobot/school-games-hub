/**
 * Reel Bay's teacher settings, read and saved through the shared class-settings plumbing: the on/off switch, the maths
 * switch and "gentle for all". The pupils' server is in ./backend.ts. `teacher_set_reel` (the migration) leaves out any argument
 * given as null.
 */
import { supabase } from '../../lib/supabase';
import { readSettings } from '../../data/classSettings';
import { FriendlyError } from '../../data/profile';
import { forgetSettings } from '../../data/settingsMemory';
import type { MathsSwitch } from '../../../shared/space/mathsSwitch';

export interface ReelSettings {
  enabled: boolean;
  maths: MathsSwitch;
  /** "Gentle for all": every trip in the class is Gentle. */
  gentle: boolean;
}

export async function fetchReelSettings(classId?: string | null): Promise<ReelSettings> {
  const row = await readSettings(['reel_enabled', 'reel_maths', 'reel_gentle'], classId);
  if (!row) throw new FriendlyError('We couldn’t load the Reel Bay settings.');
  const maths = (['off', 'choose', 'on'] as const).find((m) => m === row.reel_maths) ?? 'on';
  return { enabled: row.reel_enabled === true, maths, gentle: row.reel_gentle === true };
}

export const fetchReelEnabled = async (classId?: string | null) => (await fetchReelSettings(classId)).enabled;

/** Saves one setting (teacher_set_reel leaves out the others). */
export async function saveReelSetting(change: Partial<ReelSettings>, classId: string): Promise<void> {
  const { error } = await supabase.rpc('teacher_set_reel', {
    enabled: change.enabled ?? null, maths: change.maths ?? null, gentle: change.gentle ?? null, target_class: classId,
  });
  forgetSettings();
  if (error) throw new FriendlyError('We couldn’t change that.');
}
