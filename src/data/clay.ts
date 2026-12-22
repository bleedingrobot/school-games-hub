/**
 * Clay Brigade's talking to the server (docs/CLAY-PLAN.md). The `clay` function makes and marks every question. The preview
 * uses the browser-only trial instead (src/games/clay/trial.ts). The teacher's parts are at the foot.
 */
import { supabase } from '../lib/supabase';
import { askGameFunction } from '../lib/gameFunction';
import { fromServer, type ClayBackend } from '../games/clay/backend';
import { readSettings } from './classSettings';
import { FriendlyError } from './profile';
import { forgetSettings } from './settingsMemory';

/** The real school server. */
export const liveClay: ClayBackend = fromServer(async (body) => {
  return askGameFunction('clay', body, 'Clay Brigade couldn’t be reached. Check the internet and try again.');
});

// ---------------------------------------------------------------- the teacher's parts

export async function fetchClayEnabled(classId?: string | null): Promise<boolean> {
  const row = await readSettings(['clay_enabled'], classId);
  if (!row) throw new FriendlyError('We couldn’t load the Clay Brigade settings.');
  return (row as Record<string, unknown>).clay_enabled === true;
}

/** Saves the switch (teacher_set_clay, in the server migration). */
export async function saveClayEnabled(enabled: boolean, classId: string): Promise<void> {
  const { error } = await supabase.rpc('teacher_set_clay' as never, { enabled, target_class: classId } as never);
  forgetSettings();
  if (error) throw new FriendlyError('We couldn’t change that.');
}
