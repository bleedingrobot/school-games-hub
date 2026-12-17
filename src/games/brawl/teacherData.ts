/**
 * Bolt Brawlers' teacher settings, read and saved through the shared class-settings plumbing: the on/off switch, the maths
 * switch and "gentle for all". `teacher_set_brawl` (the migration) leaves out any argument given as null.
 */
import { supabase } from '../../lib/supabase';
import { readSettings } from '../../data/classSettings';
import { FriendlyError } from '../../data/profile';
import { forgetSettings } from '../../data/settingsMemory';
import type { MathsSwitch } from '../../../shared/space/mathsSwitch';

export interface BrawlSettings {
  enabled: boolean;
  maths: MathsSwitch;
  /** "Gentle for all": every fight in the class is Gentle. */
  gentle: boolean;
}

export async function fetchBrawlSettings(classId?: string | null): Promise<BrawlSettings> {
  const row = await readSettings(['brawl_enabled', 'brawl_maths', 'brawl_gentle'], classId);
  if (!row) throw new FriendlyError('We couldn’t load the Bolt Brawlers settings.');
  const maths = (['off', 'choose', 'on'] as const).find((m) => m === row.brawl_maths) ?? 'on';
  return { enabled: row.brawl_enabled === true, maths, gentle: row.brawl_gentle === true };
}

export const fetchBrawlEnabled = async (classId?: string | null) => (await fetchBrawlSettings(classId)).enabled;

/** Saves one setting (teacher_set_brawl leaves out the others). */
export async function saveBrawlSetting(change: Partial<BrawlSettings>, classId: string): Promise<void> {
  const { error } = await supabase.rpc('teacher_set_brawl', {
    enabled: change.enabled ?? null, maths: change.maths ?? null, gentle: change.gentle ?? null, target_class: classId,
  });
  forgetSettings();
  if (error) throw new FriendlyError('We couldn’t change that.');
}
