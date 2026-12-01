/** Iron Thunder's teacher switch (docs/IRON-PLAN.md): on or off, read through the class settings. */
import { supabase } from '../lib/supabase';
import { readSettings } from './classSettings';
import { FriendlyError } from './profile';
import { forgetSettings } from './settingsMemory';

export async function fetchIronEnabled(classId?: string | null): Promise<boolean> {
  const row = await readSettings(['iron_enabled'], classId);
  if (!row) throw new FriendlyError('We couldn’t load the Iron Thunder setting.');
  return row.iron_enabled === true;
}

export async function saveIronEnabled(enabled: boolean, classId: string): Promise<void> {
  const { error } = await supabase.rpc('teacher_set_iron', { enabled, target_class: classId });
  forgetSettings();
  if (error) throw new FriendlyError('We couldn’t change that.');
}
