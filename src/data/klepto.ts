/**
 * KleptoKitty's talking to the server (docs/KLEPTO-PLAN.md). The `klepto` function makes and marks every question. The preview
 * uses the browser-only trial instead (src/games/klepto/trial.ts). The teacher's parts are at the foot.
 */
import { supabase } from '../lib/supabase';
import { askGameFunction } from '../lib/gameFunction';
import { fromServer, type KleptoBackend } from '../games/klepto/backend';
import { readSettings } from './classSettings';
import { FriendlyError } from './profile';
import { forgetSettings } from './settingsMemory';

/** The real school server. */
export const liveKlepto: KleptoBackend = fromServer(async (body) => {
  return askGameFunction('klepto', body, 'KleptoKitty couldn’t be reached. Check the internet and try again.');
});

// ---------------------------------------------------------------- the teacher's parts

export async function fetchKleptoEnabled(classId?: string | null): Promise<boolean> {
  const row = await readSettings(['klepto_enabled'], classId);
  if (!row) throw new FriendlyError('We couldn’t load the KleptoKitty settings.');
  return (row as Record<string, unknown>).klepto_enabled === true;
}

/** Saves the switch (teacher_set_klepto, in the server migration). */
export async function saveKleptoEnabled(enabled: boolean, classId: string): Promise<void> {
  const { error } = await supabase.rpc('teacher_set_klepto' as never, { enabled, target_class: classId } as never);
  forgetSettings();
  if (error) throw new FriendlyError('We couldn’t change that.');
}
