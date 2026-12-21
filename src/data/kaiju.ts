/**
 * Kaiju Dokan's talking to the server (docs/KAIJU-PLAN.md). The `kaiju` function makes and marks every question. The preview
 * uses the browser-only trial instead (src/games/kaiju/trial.ts). The teacher's parts are at the foot.
 */
import { supabase } from '../lib/supabase';
import { askGameFunction } from '../lib/gameFunction';
import { fromServer, type KaijuBackend } from '../games/kaiju/backend';
import { readSettings } from './classSettings';
import { FriendlyError } from './profile';
import { forgetSettings } from './settingsMemory';

/** The real school server. */
export const liveKaiju: KaijuBackend = fromServer(async (body) => {
  return askGameFunction('kaiju', body, 'Kaiju Dokan couldn’t be reached. Check the internet and try again.');
});

// ---------------------------------------------------------------- the teacher's parts

export async function fetchKaijuEnabled(classId?: string | null): Promise<boolean> {
  const row = await readSettings(['kaiju_enabled'], classId);
  if (!row) throw new FriendlyError('We couldn’t load the Kaiju Dokan settings.');
  return (row as Record<string, unknown>).kaiju_enabled === true;
}

/** Saves the switch (teacher_set_kaiju, in the server migration). */
export async function saveKaijuEnabled(enabled: boolean, classId: string): Promise<void> {
  const { error } = await supabase.rpc('teacher_set_kaiju' as never, { enabled, target_class: classId } as never);
  forgetSettings();
  if (error) throw new FriendlyError('We couldn’t change that.');
}
