/**
 * Tiny Town's teacher settings, read and saved through the shared class-settings plumbing: the on/off switch and the maths
 * switch. `teacher_set_tinytown` (the migration) leaves out any argument given as null.
 */
import { supabase } from '../../lib/supabase';
import { readSettings } from '../../data/classSettings';
import { FriendlyError } from '../../data/profile';
import { forgetSettings } from '../../data/settingsMemory';
import type { MathsSwitch } from '../../../shared/space/mathsSwitch';

export interface TinyTownSettings {
  enabled: boolean;
  maths: MathsSwitch;
}

export async function fetchTinyTownSettings(classId?: string | null): Promise<TinyTownSettings> {
  const row = await readSettings(['tinytown_enabled', 'tinytown_maths'], classId);
  if (!row) throw new FriendlyError('We couldn’t load the Tiny Town settings.');
  const maths = (['off', 'choose', 'on'] as const).find((m) => m === row.tinytown_maths) ?? 'on';
  return { enabled: row.tinytown_enabled === true, maths };
}

export const fetchTinyTownEnabled = async (classId?: string | null) => (await fetchTinyTownSettings(classId)).enabled;

export async function saveTinyTownSetting(change: Partial<TinyTownSettings>, classId: string): Promise<void> {
  const { error } = await supabase.rpc('teacher_set_tinytown', {
    enabled: change.enabled ?? null, maths: change.maths ?? null, target_class: classId,
  });
  forgetSettings();
  if (error) throw new FriendlyError('We couldn’t change that.');
}
