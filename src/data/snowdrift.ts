/**
 * Snowdrift Valley’s talking to the server (docs/SNOWDRIFT-PLAN.md). The `snowdrift` function makes and marks every question. The preview
 * uses the browser-only trial instead (src/games/snowdrift/trial.ts). The teacher's parts are at the foot.
 */
import { supabase } from '../lib/supabase';
import { askGameFunction } from '../lib/gameFunction';
import { fromServer, type SnowdriftBackend } from '../games/snowdrift/backend';
import { readSettings } from './classSettings';
import { FriendlyError } from './profile';
import { forgetSettings } from './settingsMemory';

/** The real school server. */
export const liveSnowdrift: SnowdriftBackend = fromServer(async (body) => {
  return askGameFunction('snowdrift', body, 'Snowdrift Valley couldn’t be reached. Check the internet and try again.');
});

// ---------------------------------------------------------------- the teacher's parts

export async function fetchSnowdriftEnabled(classId?: string | null): Promise<boolean> {
  const row = await readSettings(['snowdrift_enabled'], classId);
  if (!row) throw new FriendlyError('We couldn’t load the Snowdrift Valley settings.');
  return (row as Record<string, unknown>).snowdrift_enabled === true;
}

/** Saves the switch (teacher_set_snowdrift, in the server migration). */
export async function saveSnowdriftEnabled(enabled: boolean, classId: string): Promise<void> {
  const { error } = await supabase.rpc('teacher_set_snowdrift' as never, { enabled, target_class: classId } as never);
  forgetSettings();
  if (error) throw new FriendlyError('We couldn’t change that.');
}
