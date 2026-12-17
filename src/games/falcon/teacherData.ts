/**
 * Falcon Flight's teacher settings, read and saved through the shared class-settings plumbing: the on/off switch, the maths
 * switch and "gentle for all". The pupils' server is in ./live.ts. `teacher_set_falcon` (the migration) leaves out any argument
 * given as null.
 */
import { supabase } from '../../lib/supabase';
import { readSettings } from '../../data/classSettings';
import { FriendlyError } from '../../data/profile';
import { forgetSettings } from '../../data/settingsMemory';
import type { MathsSwitch } from '../../../shared/space/mathsSwitch';

export interface FalconSettings {
  enabled: boolean;
  maths: MathsSwitch;
  /** "Gentle for all": every flight in the class is Gentle. */
  gentle: boolean;
}

export async function fetchFalconSettings(classId?: string | null): Promise<FalconSettings> {
  const row = await readSettings(['falcon_enabled', 'falcon_maths', 'falcon_gentle'], classId);
  if (!row) throw new FriendlyError('We couldn’t load the Falcon Flight settings.');
  const maths = (['off', 'choose', 'on'] as const).find((m) => m === row.falcon_maths) ?? 'on';
  return { enabled: row.falcon_enabled === true, maths, gentle: row.falcon_gentle === true };
}

export const fetchFalconEnabled = async (classId?: string | null) => (await fetchFalconSettings(classId)).enabled;

/** Saves one setting (teacher_set_falcon leaves out the others). */
export async function saveFalconSetting(change: Partial<FalconSettings>, classId: string): Promise<void> {
  const { error } = await supabase.rpc('teacher_set_falcon', {
    enabled: change.enabled ?? null, maths: change.maths ?? null, gentle: change.gentle ?? null, target_class: classId,
  });
  forgetSettings();
  if (error) throw new FriendlyError('We couldn’t change that.');
}
