/**
 * Toybox Crew's talking to the server (docs/TOYBOX-PLAN.md). The `toybox` function makes and marks every question. The preview
 * uses the browser-only trial instead (src/games/toybox/trial.ts). The teacher's parts are at the foot.
 */
import { supabase } from '../lib/supabase';
import { askGameFunction } from '../lib/gameFunction';
import { fromServer, type ToyboxBackend } from '../games/toybox/backend';
import { readSettings } from './classSettings';
import { FriendlyError } from './profile';
import { forgetSettings } from './settingsMemory';

/** The real school server. */
export const liveToybox: ToyboxBackend = fromServer(async (body) => {
  return askGameFunction('toybox', body, 'Toybox Crew couldn’t be reached. Check the internet and try again.');
});

// ---------------------------------------------------------------- the teacher's parts

export async function fetchToyboxEnabled(classId?: string | null): Promise<boolean> {
  const row = await readSettings(['toybox_enabled'], classId);
  if (!row) throw new FriendlyError('We couldn’t load the Toybox Crew settings.');
  return (row as Record<string, unknown>).toybox_enabled === true;
}

/** Saves the switch (teacher_set_toybox, in the server migration). */
export async function saveToyboxEnabled(enabled: boolean, classId: string): Promise<void> {
  const { error } = await supabase.rpc('teacher_set_toybox' as never, { enabled, target_class: classId } as never);
  forgetSettings();
  if (error) throw new FriendlyError('We couldn’t change that.');
}
