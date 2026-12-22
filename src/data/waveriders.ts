/**
 * Wave Riders's talking to the server (docs/WAVERIDERS-PLAN.md). The `waveriders` function makes and marks every question. The preview
 * uses the browser-only trial instead (src/games/waveriders/trial.ts). The teacher's parts are at the foot.
 */
import { supabase } from '../lib/supabase';
import { askGameFunction } from '../lib/gameFunction';
import { fromServer, type WaveRidersBackend } from '../games/waveriders/backend';
import { readSettings } from './classSettings';
import { FriendlyError } from './profile';
import { forgetSettings } from './settingsMemory';

/** The real school server. */
export const liveWaveRiders: WaveRidersBackend = fromServer(async (body) => {
  return askGameFunction('waveriders', body, 'Wave Riders couldn’t be reached. Check the internet and try again.');
});

// ---------------------------------------------------------------- the teacher's parts

export async function fetchWaveRidersEnabled(classId?: string | null): Promise<boolean> {
  const row = await readSettings(['waveriders_enabled'], classId);
  if (!row) throw new FriendlyError('We couldn’t load the Wave Riders settings.');
  return (row as Record<string, unknown>).waveriders_enabled === true;
}

/** Saves the switch (teacher_set_waveriders, in the server migration). */
export async function saveWaveRidersEnabled(enabled: boolean, classId: string): Promise<void> {
  const { error } = await supabase.rpc('teacher_set_waveriders' as never, { enabled, target_class: classId } as never);
  forgetSettings();
  if (error) throw new FriendlyError('We couldn’t change that.');
}
