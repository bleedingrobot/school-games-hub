/**
 * Skybreak Protocol's talking to the server (docs/SKYBREAK-PLAN.md). The `skybreak` function makes and marks every question. The preview
 * uses the browser-only trial instead (src/games/skybreak/trial.ts). The teacher's parts are at the foot.
 */
import { supabase } from '../lib/supabase';
import { askGameFunction } from '../lib/gameFunction';
import { fromServer, type SkybreakBackend } from '../games/skybreak/backend';
import { readSettings } from './classSettings';
import { FriendlyError } from './profile';
import { forgetSettings } from './settingsMemory';

/** The real school server. */
export const liveSkybreak: SkybreakBackend = fromServer(async (body) => {
  return askGameFunction('skybreak', body, 'Skybreak Protocol couldn’t be reached. Check the internet and try again.');
});

// ---------------------------------------------------------------- the teacher's parts

export async function fetchSkybreakEnabled(classId?: string | null): Promise<boolean> {
  const row = await readSettings(['skybreak_enabled'], classId);
  if (!row) throw new FriendlyError('We couldn’t load the Skybreak Protocol settings.');
  return (row as Record<string, unknown>).skybreak_enabled === true;
}

/** Saves the switch (teacher_set_skybreak, in the server migration). */
export async function saveSkybreakEnabled(enabled: boolean, classId: string): Promise<void> {
  const { error } = await supabase.rpc('teacher_set_skybreak' as never, { enabled, target_class: classId } as never);
  forgetSettings();
  if (error) throw new FriendlyError('We couldn’t change that.');
}
