/**
 * Monster Skyway's talking to the server (docs/SKYWAY-PLAN.md). The `skyway` function makes and marks every question. The preview
 * uses the browser-only trial instead (src/games/skyway/trial.ts). The teacher's parts are at the foot.
 */
import { supabase } from '../lib/supabase';
import { askGameFunction } from '../lib/gameFunction';
import { fromServer, type SkywayBackend } from '../games/skyway/backend';
import { readSettings } from './classSettings';
import { FriendlyError } from './profile';
import { forgetSettings } from './settingsMemory';

/** The real school server. */
export const liveSkyway: SkywayBackend = fromServer(async (body) => {
  return askGameFunction('skyway', body, 'Monster Skyway couldn’t be reached. Check the internet and try again.');
});

// ---------------------------------------------------------------- the teacher's parts

export async function fetchSkywayEnabled(classId?: string | null): Promise<boolean> {
  const row = await readSettings(['skyway_enabled'], classId);
  if (!row) throw new FriendlyError('We couldn’t load the Monster Skyway settings.');
  return (row as Record<string, unknown>).skyway_enabled === true;
}

/** Saves the switch (teacher_set_skyway, in the server migration). */
export async function saveSkywayEnabled(enabled: boolean, classId: string): Promise<void> {
  const { error } = await supabase.rpc('teacher_set_skyway' as never, { enabled, target_class: classId } as never);
  forgetSettings();
  if (error) throw new FriendlyError('We couldn’t change that.');
}
