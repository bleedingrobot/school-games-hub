/**
 * Deepglow's teacher settings, read and saved through the shared class-settings plumbing: the on/off switch, the maths
 * switch and "gentle for all". The pupils' server is in ./backend.ts. `teacher_set_deepglow` (the migration) leaves out any argument
 * given as null.
 */
import { supabase } from '../../lib/supabase';
import { readSettings } from '../../data/classSettings';
import { FriendlyError } from '../../data/profile';
import { forgetSettings } from '../../data/settingsMemory';
import type { MathsSwitch } from '../../../shared/space/mathsSwitch';

export interface DeepglowSettings {
  enabled: boolean;
  maths: MathsSwitch;
  /** "Gentle for all": every run in the class is Gentle. */
  gentle: boolean;
}

export async function fetchDeepglowSettings(classId?: string | null): Promise<DeepglowSettings> {
  const row = await readSettings(['deepglow_enabled', 'deepglow_maths', 'deepglow_gentle'], classId);
  if (!row) throw new FriendlyError('We couldn’t load the Deepglow settings.');
  const maths = (['off', 'choose', 'on'] as const).find((m) => m === row.deepglow_maths) ?? 'on';
  return { enabled: row.deepglow_enabled === true, maths, gentle: row.deepglow_gentle === true };
}

export const fetchDeepglowEnabled = async (classId?: string | null) => (await fetchDeepglowSettings(classId)).enabled;

/** Saves one setting (teacher_set_deepglow leaves out the others). */
export async function saveDeepglowSetting(change: Partial<DeepglowSettings>, classId: string): Promise<void> {
  const { error } = await supabase.rpc('teacher_set_deepglow', {
    enabled: change.enabled ?? null, maths: change.maths ?? null, gentle: change.gentle ?? null, target_class: classId,
  });
  forgetSettings();
  if (error) throw new FriendlyError('We couldn’t change that.');
}
