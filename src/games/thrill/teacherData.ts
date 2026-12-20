/**
 * Thrill Park's teacher settings, read and saved through the shared class-settings plumbing: the on/off switch and the maths
 * switch. `teacher_set_thrill` (the migration) leaves out any argument given as null.
 */
import { supabase } from '../../lib/supabase';
import { readSettings } from '../../data/classSettings';
import { FriendlyError } from '../../data/profile';
import { forgetSettings } from '../../data/settingsMemory';
import type { MathsSwitch } from '../../../shared/space/mathsSwitch';

export interface ThrillSettings {
  enabled: boolean;
  maths: MathsSwitch;
}

export async function fetchThrillSettings(classId?: string | null): Promise<ThrillSettings> {
  const row = await readSettings(['thrill_enabled', 'thrill_maths'], classId);
  if (!row) throw new FriendlyError('We couldn’t load the Thrill Park settings.');
  const maths = (['off', 'choose', 'on'] as const).find((m) => m === row.thrill_maths) ?? 'on';
  return { enabled: row.thrill_enabled === true, maths };
}

export const fetchThrillEnabled = async (classId?: string | null) => (await fetchThrillSettings(classId)).enabled;

export async function saveThrillSetting(change: Partial<ThrillSettings>, classId: string): Promise<void> {
  const { error } = await supabase.rpc('teacher_set_thrill', {
    enabled: change.enabled ?? null, maths: change.maths ?? null, target_class: classId,
  });
  forgetSettings();
  if (error) throw new FriendlyError('We couldn’t change that.');
}
